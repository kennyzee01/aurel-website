/*
  Aurel CMS server: the admin's API, mounted at /api/cms by the Vite dev and preview servers (vite.config.ts).

  Persistence (all plain files, portable to a real backend later):
    cms/draft.json                the working draft (never served to the public)
    public/cms/published.json     the published document: a static file the site loads at start, so it ships with a
                                  build and works on any static host
    cms/history/<time>.json       every published version, newest 30 kept
    public/uploads/               uploaded media (originals in public/assets are never modified or deleted)

  Media storage sits behind server/mediaStore.mjs. Today that is the local disk: it works in development and on any
  server with a persistent disk, NOT on Vercel, whose functions have a read-only, throwaway filesystem (an upload there
  would vanish). To host the CMS, add an object-store implementation there (S3, R2, Vercel Blob…) that returns a public
  https URL: the admin and the site store and play any https media URL, so nothing else changes. See cms/README.md.

  Authentication (DEVELOPMENT ONLY): one account, CMS_USERNAME / CMS_PASSWORD from the server environment, defaulting
  to Admin / Admin. A successful login returns a random session token held in this process's memory for 8 hours.
  The credentials are checked here on the server and never shipped to the browser. Replace `auth` below (and keep the
  same token interface) when moving to real accounts: hashed passwords, server sessions, roles.
*/

import { randomBytes } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { createMediaStore } from './mediaStore.mjs'

const UPLOADABLE = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.svg', '.mp4', '.m4v', '.webm', '.mp3', '.m4a', '.wav', '.ogg'])
const MAX_UPLOAD = 200 * 1024 * 1024
const SESSION_MS = 8 * 60 * 60 * 1000
const HISTORY_KEEP = 30

/* Auth ------------------------------------------------------------------------------------------------------------ */

const auth = {
  sessions: new Map(),
  login(username, password, env) {
    const user = env.CMS_USERNAME || 'Admin'
    const pass = env.CMS_PASSWORD || 'Admin'
    if (username !== user || password !== pass) return null
    const token = randomBytes(24).toString('hex')
    this.sessions.set(token, { user, expires: Date.now() + SESSION_MS })
    return { token, user }
  },
  check(req) {
    const h = req.headers.authorization || ''
    const token = h.startsWith('Bearer ') ? h.slice(7) : ''
    const s = this.sessions.get(token)
    if (!s || s.expires < Date.now()) {
      if (s) this.sessions.delete(token)
      return null
    }
    s.expires = Date.now() + SESSION_MS
    return { token, user: s.user }
  },
  logout(req) {
    const s = this.check(req)
    if (s) this.sessions.delete(s.token)
  },
}

/* Helpers ---------------------------------------------------------------------------------------------------------- */

async function readBody(req, limit = 20 * 1024 * 1024) {
  const chunks = []
  let n = 0
  for await (const c of req) {
    n += c.length
    if (n > limit) throw Object.assign(new Error('Too large'), { status: 413 })
    chunks.push(c)
  }
  return Buffer.concat(chunks)
}

const send = (res, status, body) => {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

async function readJson(file) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'))
  } catch {
    return null
  }
}

async function writeJson(file, data) {
  await fs.mkdir(path.dirname(file), { recursive: true })
  const tmp = `${file}.tmp`
  await fs.writeFile(tmp, JSON.stringify(data, null, 2))
  // On Windows the rename fails for a moment while another process (the dev server serving the file, a virus scan)
  // has it open; try again briefly before giving up.
  for (let i = 0; ; i++) {
    try {
      return await fs.rename(tmp, file)
    } catch (e) {
      if (i >= 8 || !['EPERM', 'EBUSY', 'EACCES'].includes(e.code)) throw e
      await new Promise((r) => setTimeout(r, 60 * (i + 1)))
    }
  }
}

/** Upload names: lower-case, safe characters only, extension checked. */
function safeName(name) {
  const ext = path.extname(name).toLowerCase()
  const stem = path.basename(name, path.extname(name)).toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'file'
  return { ext, name: stem + ext }
}

/** SVGs can carry script: refuse any that do. */
function svgIsSafe(buf) {
  const s = buf.toString('utf8').toLowerCase()
  return s.includes('<svg') && !/<script|javascript:|\son[a-z]+\s*=|<foreignobject|<iframe|<embed|<object/.test(s)
}

/** A video's first bytes match its type: MP4/M4V carry an `ftyp` box, WebM starts with the EBML header. */
function videoLooksValid(buf, ext) {
  if (ext === '.webm') return buf.length > 4 && buf.readUInt32BE(0) === 0x1a45dfa3
  return buf.length > 12 && buf.toString('latin1', 4, 8) === 'ftyp'
}

/** The same check for sound files (the greeting): MP3 (an ID3 tag or a frame sync), M4A, WAV or OGG. */
function audioLooksValid(buf, ext) {
  if (buf.length < 12) return false
  if (ext === '.mp3') return buf.toString('latin1', 0, 3) === 'ID3' || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)
  if (ext === '.m4a') return buf.toString('latin1', 4, 8) === 'ftyp'
  if (ext === '.wav') return buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WAVE'
  return buf.toString('latin1', 0, 4) === 'OggS'
}

/* The handler ------------------------------------------------------------------------------------------------------ */

/**
 * @param {string} root      the web/ directory
 * @param {() => Record<string, string|undefined>} getEnv
 * @param {() => Promise<unknown[]>} scanText  inline-content inventory (server/cmsText.mjs in collect mode)
 */
export function createCmsHandler(root, getEnv, scanText) {
  const draftFile = path.join(root, 'cms', 'draft.json')
  const publishedFile = path.join(root, 'public', 'cms', 'published.json')
  const historyDir = path.join(root, 'cms', 'history')
  const publicDir = path.join(root, 'public')
  const store = createMediaStore(publicDir, getEnv())

  return async function handle(req, res) {
    const url = new URL(req.url || '/', 'http://localhost')
    const route = url.pathname.replace(/^\/api\/cms/, '') || '/'
    const method = req.method || 'GET'
    try {
      // Public: who am I (used by the login screen to skip itself)
      if (route === '/login' && method === 'POST') {
        const { username, password } = JSON.parse((await readBody(req)).toString() || '{}')
        const s = auth.login(String(username || ''), String(password || ''), getEnv())
        return s ? send(res, 200, s) : send(res, 401, { error: 'The username or password is not correct.' })
      }

      const session = auth.check(req)
      if (!session) return send(res, 401, { error: 'Not signed in.' })

      if (route === '/session') return send(res, 200, { user: session.user })
      if (route === '/logout' && method === 'POST') {
        auth.logout(req)
        return send(res, 200, { ok: true })
      }

      if (route === '/status') {
        const draft = await readJson(draftFile)
        const published = await readJson(publishedFile)
        return send(res, 200, { draftUpdatedAt: draft?.meta?.updatedAt || null, publishedAt: published?.meta?.publishedAt || null, hasDraft: !!draft, hasPublished: !!published })
      }

      if (route === '/draft' && method === 'GET') {
        const draft = (await readJson(draftFile)) || (await readJson(publishedFile))
        return draft ? send(res, 200, draft) : send(res, 404, { error: 'No draft or published content yet.' })
      }
      if (route === '/published' && method === 'GET') {
        const doc = await readJson(publishedFile)
        return doc ? send(res, 200, doc) : send(res, 404, { error: 'Nothing published yet.' })
      }
      if (route === '/draft' && method === 'PUT') {
        const doc = JSON.parse((await readBody(req)).toString())
        if (!doc || doc.schema !== 1) return send(res, 400, { error: 'Not a CMS document.' })
        doc.meta = { ...(doc.meta || {}), updatedAt: new Date().toISOString() }
        await writeJson(draftFile, doc)
        return send(res, 200, { updatedAt: doc.meta.updatedAt })
      }
      if (route === '/publish' && method === 'POST') {
        // With a document in the body, only some of the draft's changes are published (the admin builds the live
        // version from them); the draft keeps everything else. Without one, the whole draft is published.
        const body = (await readBody(req)).toString()
        const chosen = body ? JSON.parse(body).doc : undefined
        if (chosen && chosen.schema !== 1) return send(res, 400, { error: 'Not a CMS document.' })
        const draft = chosen || (await readJson(draftFile))
        if (!draft) return send(res, 400, { error: 'There is no draft to publish.' })
        const at = new Date().toISOString()
        draft.meta = { ...(draft.meta || {}), publishedAt: at, publishedBy: session.user }
        await writeJson(publishedFile, draft)
        if (!chosen) await writeJson(draftFile, draft)
        await writeJson(path.join(historyDir, `${at.replace(/[:.]/g, '-')}.json`), draft)
        const old = (await fs.readdir(historyDir)).sort().reverse().slice(HISTORY_KEEP)
        await Promise.all(old.map((f) => fs.unlink(path.join(historyDir, f)).catch(() => undefined)))
        return send(res, 200, { publishedAt: at })
      }
      if (route === '/discard' && method === 'POST') {
        const published = await readJson(publishedFile)
        if (published) await writeJson(draftFile, published)
        else await fs.unlink(draftFile).catch(() => undefined)
        return send(res, 200, { ok: true, hasPublished: !!published })
      }
      if (route === '/history' && method === 'GET') {
        const files = (await fs.readdir(historyDir).catch(() => [])).sort().reverse()
        return send(res, 200, files.map((f) => f.replace(/\.json$/, '')))
      }

      if (route === '/manifest') return send(res, 200, await scanText())

      // Media goes through the store (server/mediaStore.mjs): the local disk today, an object store later.
      if (route === '/media' && method === 'GET') return send(res, 200, await store.list())
      if (route === '/media/storage' && method === 'GET') return send(res, 200, store.info)
      if (route === '/media' && method === 'POST') {
        const { ext, name } = safeName(url.searchParams.get('name') || 'file')
        if (!UPLOADABLE.has(ext)) return send(res, 415, { error: `${ext || 'This file type'} is not supported. Use JPG, PNG, WebP, GIF, AVIF, SVG, MP4, M4V or WebM (or MP3, M4A, WAV or OGG for sound).` })
        const buf = await readBody(req, MAX_UPLOAD)
        if (ext === '.svg' && !svgIsSafe(buf)) return send(res, 422, { error: 'This SVG contains scripts or embedded content and was not uploaded.' })
        if (['.mp4', '.m4v', '.webm'].includes(ext) && !videoLooksValid(buf, ext)) return send(res, 422, { error: 'This file isn’t a playable video (its contents don’t match its name). Export it again as MP4 (H.264) and upload that.' })
        if (['.mp3', '.m4a', '.wav', '.ogg'].includes(ext) && !audioLooksValid(buf, ext)) return send(res, 422, { error: 'This file isn’t a playable sound file (its contents don’t match its name). Export it again as MP3 and upload that.' })
        return send(res, 200, await store.put(name, buf, ext))
      }
      if (route === '/media/rename' && method === 'POST') {
        const { from, to } = JSON.parse((await readBody(req)).toString())
        return send(res, 200, await store.rename(String(from), safeName(String(to)).name))
      }
      if (route === '/media' && method === 'DELETE') {
        await store.remove(url.searchParams.get('path') || '')
        return send(res, 200, { ok: true })
      }

      return send(res, 404, { error: 'Unknown CMS route.' })
    } catch (e) {
      return send(res, e.status || 500, { error: e.message || 'Server error' })
    }
  }
}
