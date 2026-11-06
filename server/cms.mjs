/*
  Aurel CMS server: the admin's API, mounted at /api/cms by the Vite dev and preview servers (vite.config.ts).

  Persistence (all plain files, portable to a real backend later):
    cms/draft.json                the working draft (never served to the public)
    public/cms/published.json     the published document: a static file the site loads at start, so it ships with a
                                  build and works on any static host
    cms/history/<time>.json       every published version, newest 30 kept
    public/uploads/               uploaded media (originals in public/assets are never modified or deleted)

  Authentication (DEVELOPMENT ONLY): one account, CMS_USERNAME / CMS_PASSWORD from the server environment, defaulting
  to Admin / Admin. A successful login returns a random session token held in this process's memory for 8 hours.
  The credentials are checked here on the server and never shipped to the browser. Replace `auth` below (and keep the
  same token interface) when moving to real accounts: hashed passwords, server sessions, roles.
*/

import { randomBytes } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'

const MEDIA_TYPES = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.gif': 'image/gif', '.avif': 'image/avif', '.mp4': 'video/mp4', '.webm': 'video/webm',
}
const UPLOADABLE = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg', '.mp4', '.webm'])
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
  await fs.rename(tmp, file)
}

async function walk(dir, base, out = []) {
  let entries = []
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch {
    return out
  }
  for (const e of entries) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) await walk(full, base, out)
    else {
      const ext = path.extname(e.name).toLowerCase()
      if (!MEDIA_TYPES[ext]) continue
      const st = await fs.stat(full)
      out.push({ path: '/' + path.relative(base, full).split(path.sep).join('/'), size: st.size, modified: st.mtime.toISOString(), type: MEDIA_TYPES[ext] })
    }
  }
  return out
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
  const uploadsDir = path.join(publicDir, 'uploads')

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
        const draft = await readJson(draftFile)
        if (!draft) return send(res, 400, { error: 'There is no draft to publish.' })
        const at = new Date().toISOString()
        draft.meta = { ...(draft.meta || {}), publishedAt: at, publishedBy: session.user }
        await writeJson(publishedFile, draft)
        await writeJson(draftFile, draft)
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

      if (route === '/media' && method === 'GET') {
        const files = [...(await walk(path.join(publicDir, 'assets'), publicDir)), ...(await walk(uploadsDir, publicDir))]
        return send(res, 200, files)
      }
      if (route === '/media' && method === 'POST') {
        const { ext, name } = safeName(url.searchParams.get('name') || 'file')
        if (!UPLOADABLE.has(ext)) return send(res, 415, { error: `${ext || 'This file type'} is not supported. Use JPG, PNG, WebP, SVG, MP4 or WebM.` })
        const buf = await readBody(req, MAX_UPLOAD)
        if (ext === '.svg' && !svgIsSafe(buf)) return send(res, 422, { error: 'This SVG contains scripts or embedded content and was not uploaded.' })
        await fs.mkdir(uploadsDir, { recursive: true })
        let final = name
        for (let i = 2; await fs.stat(path.join(uploadsDir, final)).then(() => true, () => false); i++) final = name.replace(ext, `-${i}${ext}`)
        await fs.writeFile(path.join(uploadsDir, final), buf)
        return send(res, 200, { path: `/uploads/${final}`, size: buf.length, type: MEDIA_TYPES[ext] })
      }
      if (route === '/media/rename' && method === 'POST') {
        const { from, to } = JSON.parse((await readBody(req)).toString())
        if (!String(from).startsWith('/uploads/')) return send(res, 403, { error: 'Only uploaded files can be renamed; the original site assets keep their paths.' })
        const src = path.join(publicDir, from)
        const { ext, name } = safeName(String(to))
        if (ext !== path.extname(src).toLowerCase()) return send(res, 400, { error: 'Keep the same file extension.' })
        const dest = path.join(uploadsDir, name)
        if (await fs.stat(dest).then(() => true, () => false)) return send(res, 409, { error: 'A file with that name already exists.' })
        await fs.rename(src, dest)
        return send(res, 200, { path: `/uploads/${name}` })
      }
      if (route === '/media' && method === 'DELETE') {
        const p = url.searchParams.get('path') || ''
        if (!p.startsWith('/uploads/') || p.includes('..')) return send(res, 403, { error: 'Only uploaded files can be deleted; the original site assets are protected.' })
        await fs.unlink(path.join(publicDir, p))
        return send(res, 200, { ok: true })
      }

      return send(res, 404, { error: 'Unknown CMS route.' })
    } catch (e) {
      return send(res, e.status || 500, { error: e.message || 'Server error' })
    }
  }
}
