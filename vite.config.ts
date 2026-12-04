import { defineConfig, loadEnv, type Plugin, type PreviewServer, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { handleAU, type AuEnv } from './server/au'
import { handleEnquiry, type EnquiryEnv } from './server/enquiry'
import { createCmsHandler } from './server/cms.mjs'
import { createTextScanner } from './server/cmsScan.mjs'
import { makeCmsPlugin } from './server/cmsText.mjs'

/**
 * Serves AU's endpoint (/api/au) from the dev and preview servers, reading ANTHROPIC_API_KEY from web/.env.local
 * (or the shell). The key stays on the server: nothing without the VITE_ prefix reaches the browser. Replies stream
 * through as they are written.
 *
 * AU's knowledge: in dev, built fresh from the site's content and public/cms/published.json on each message, so a
 * publish in the admin reaches AU at once; in preview (like production), the generated file from the last build.
 */
function auEndpoint(): Plugin {
  let env: AuEnv = {}
  const mount = (server: ViteDevServer | PreviewServer) => {
    const knowledge = async () => {
      if ('ssrLoadModule' in server) {
        const { buildKnowledge } = (await server.ssrLoadModule('/server/auKnowledge.ts')) as typeof import('./server/auKnowledge')
        // The published document as the site itself serves it (nothing published: the built-in content).
        const base = server.resolvedUrls?.local[0] ?? `http://localhost:${server.config.server.port}/`
        const published = await fetch(new URL('cms/published.json', base), { cache: 'no-store' })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
        return buildKnowledge(published)
      }
      return (await import('./server/auKnowledge.generated')).AU_KNOWLEDGE
    }
    server.middlewares.use('/api/au', async (raw, res) => {
      // Only the parts of Node's request this needs (the project has no Node type definitions).
      const req = raw as unknown as AsyncIterable<Uint8Array> & { method?: string; headers: Record<string, string | undefined>; socket?: { remoteAddress?: string } }
      const chunks: Uint8Array[] = []
      for await (const c of req) chunks.push(c)
      const body = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0))
      chunks.reduce((at, c) => (body.set(c, at), at + c.length), 0)
      // The visitor closing the panel (or the page) stops the reply.
      const gone = new AbortController()
      res.on('close', () => gone.abort())
      const request = new Request('http://localhost/api/au', {
        method: req.method,
        headers: { 'Content-Type': 'application/json', Accept: req.headers.accept ?? '' },
        body: req.method === 'POST' ? body : undefined,
        signal: gone.signal,
      })
      let response: Response
      try {
        response = await handleAU(request, env, req.socket?.remoteAddress ?? 'local', await knowledge())
      } catch (err) {
        console.error('[AU] could not answer', err)
        response = new Response(JSON.stringify({ error: 'upstream' }), { status: 502, headers: { 'Content-Type': 'application/json' } })
      }
      res.statusCode = response.status
      response.headers.forEach((v, k) => res.setHeader(k, v))
      if (!response.body) return void res.end()
      try {
        for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) res.write(chunk)
      } finally {
        res.end()
      }
    })
  }
  return {
    name: 'au-endpoint',
    configResolved(config) {
      const all = loadEnv(config.mode, config.root, '')
      env = { ANTHROPIC_API_KEY: all.ANTHROPIC_API_KEY, AU_MODEL: all.AU_MODEL, AU_EFFORT: all.AU_EFFORT, VITE_AU_BOOKING_URL: all.VITE_AU_BOOKING_URL }
    },
    configureServer: mount,
    configurePreviewServer: mount,
  }
}

/**
 * Project enquiries (/api/enquiry), from /start and AU: delivered by email and/or webhook, set in web/.env.local
 * (RESEND_API_KEY, ENQUIRY_TO, ENQUIRY_FROM, ENQUIRY_WEBHOOK_URL). See server/enquiry.ts.
 */
function enquiryEndpoint(): Plugin {
  let env: EnquiryEnv = {}
  const mount = (server: ViteDevServer | PreviewServer) => {
    server.middlewares.use('/api/enquiry', async (raw, res) => {
      const req = raw as unknown as AsyncIterable<Uint8Array> & { method?: string; socket?: { remoteAddress?: string } }
      const chunks: Uint8Array[] = []
      for await (const c of req) chunks.push(c)
      const body = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0))
      chunks.reduce((at, c) => (body.set(c, at), at + c.length), 0)
      const request = new Request('http://localhost/api/enquiry', { method: req.method, headers: { 'Content-Type': 'application/json' }, body: req.method === 'POST' ? body : undefined })
      const response = await handleEnquiry(request, env, req.socket?.remoteAddress ?? 'local')
      res.statusCode = response.status
      response.headers.forEach((v, k) => res.setHeader(k, v))
      res.end(await response.text())
    })
  }
  return {
    name: 'enquiry-endpoint',
    configResolved(config) {
      const all = loadEnv(config.mode, config.root, '')
      env = { RESEND_API_KEY: all.RESEND_API_KEY, ENQUIRY_TO: all.ENQUIRY_TO, ENQUIRY_FROM: all.ENQUIRY_FROM, ENQUIRY_WEBHOOK_URL: all.ENQUIRY_WEBHOOK_URL }
    },
    configureServer: mount,
    configurePreviewServer: mount,
  }
}

/**
 * The Aurel CMS API (/api/cms): drafts, publishing, media and the admin's sign-in. See server/cms.mjs. Mounted on the dev
 * and preview servers; a production host needs the same handler running server-side (see web/cms/README.md).
 */
function cmsEndpoint(): Plugin {
  let env: Record<string, string | undefined> = {}
  let root = ''
  const mount = (server: ViteDevServer | PreviewServer) => {
    const handle = createCmsHandler(root, () => env, createTextScanner(root))
    server.middlewares.use('/api/cms', (req, res) => void handle(req, res))
  }
  return {
    name: 'cms-endpoint',
    configResolved(config) {
      root = config.root
      const all = loadEnv(config.mode, config.root, '')
      env = { CMS_USERNAME: all.CMS_USERNAME, CMS_PASSWORD: all.CMS_PASSWORD }
    },
    configureServer: mount,
    configurePreviewServer: mount,
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // Every editable string in the site's components becomes a CMS lookup at build time (server/cmsText.mjs).
    react({ babel: { plugins: [makeCmsPlugin()] } }),
    tailwindcss(),
    auEndpoint(),
    enquiryEndpoint(),
    cmsEndpoint(),
  ],
  // 5273 so it doesn't collide with other local Vite apps on the default 5173
  // The CMS's saved content (drafts, history, the published document) is data, not source: watching it made every
  // Save Draft and Publish in the admin reload the page.
  server: { host: true, port: 5273, strictPort: true, watch: { ignored: ['**/cms/draft.json*', '**/cms/history/**', '**/public/cms/**'] } },
  preview: { port: 5274, strictPort: true },
})
