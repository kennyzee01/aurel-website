/*
  Where uploaded media is kept: the storage boundary of the CMS's /media routes (server/cms.mjs).

  A store has this shape; the admin and the site only ever see what it returns:
    info                  { kind, persistent, note }: shown in the admin next to every upload, so nobody is told a
                          file is safely stored when it isn't
    list()                → [{ path, size, modified, type }]   every file the Media Library offers
    put(name, buf, ext)   → { path, size, type }               `path` is what content stores: a site path (/uploads/…)
                                                               or, for an object store, a full https URL
    rename(from, name)    → { path }
    remove(path)          → void

  Only the local disk exists today (development and any server with a persistent disk). It is NOT storage on Vercel:
  serverless functions there have a read-only, throwaway filesystem, and the CMS API isn't deployed there at all.
  For uploads from a deployed admin, add an object-store implementation here (Vercel Blob, S3, R2…) that `put`s the
  file and returns its public https URL, read its credentials from the server environment only (never the browser),
  and select it in `createMediaStore`. Nothing else changes: the admin and the site already play any https video URL.
*/

import { promises as fs } from 'node:fs'
import path from 'node:path'

export const MEDIA_TYPES = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.gif': 'image/gif', '.avif': 'image/avif', '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.webm': 'video/webm',
  '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.ogg': 'audio/ogg',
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

const exists = (p) => fs.stat(p).then(() => true, () => false)

/** Files in public/uploads, served by the site at /uploads/…; the site's own files (public/assets, public/media) are listed, never changed. */
function localDiskStore(publicDir) {
  const uploadsDir = path.join(publicDir, 'uploads')
  return {
    info: {
      kind: 'local',
      persistent: false,
      note: 'Uploads are saved on this computer, in web/public/uploads. They reach the live website only when that folder is deployed with the site (uploaded to GitHub with public/cms/published.json).',
    },
    async list() {
      return [...(await walk(path.join(publicDir, 'assets'), publicDir)), ...(await walk(path.join(publicDir, 'media'), publicDir)), ...(await walk(uploadsDir, publicDir))]
    },
    async put(name, buf, ext) {
      await fs.mkdir(uploadsDir, { recursive: true })
      let final = name
      for (let i = 2; await exists(path.join(uploadsDir, final)); i++) final = name.replace(ext, `-${i}${ext}`)
      await fs.writeFile(path.join(uploadsDir, final), buf)
      return { path: `/uploads/${final}`, size: buf.length, type: MEDIA_TYPES[ext] }
    },
    async rename(from, name) {
      if (!String(from).startsWith('/uploads/') || from.includes('..')) throw Object.assign(new Error('Only uploaded files can be renamed; the original site assets keep their paths.'), { status: 403 })
      const src = path.join(publicDir, from)
      if (path.extname(name).toLowerCase() !== path.extname(src).toLowerCase()) throw Object.assign(new Error('Keep the same file extension.'), { status: 400 })
      const dest = path.join(uploadsDir, name)
      if (await exists(dest)) throw Object.assign(new Error('A file with that name already exists.'), { status: 409 })
      await fs.rename(src, dest)
      return { path: `/uploads/${name}` }
    },
    async remove(p) {
      if (!p.startsWith('/uploads/') || p.includes('..')) throw Object.assign(new Error('Only uploaded files can be deleted; the original site assets are protected.'), { status: 403 })
      await fs.unlink(path.join(publicDir, p))
    },
  }
}

/** The store for this server. `MEDIA_STORAGE` picks it; only `local` (the default) is implemented. */
export function createMediaStore(publicDir, env) {
  const kind = env.MEDIA_STORAGE || 'local'
  if (kind === 'local') return localDiskStore(publicDir)
  throw new Error(`MEDIA_STORAGE=${kind} is not implemented. See server/mediaStore.mjs.`)
}
