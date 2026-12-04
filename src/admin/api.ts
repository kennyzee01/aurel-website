import type { CmsDoc } from '../cms/doc'

/**
 * The admin's client for the CMS API (server/cms.mjs). The session token lives in sessionStorage, so a sign-in lasts
 * for this browser tab's session; the same key lets the site's draft preview read the draft (cms/boot.ts).
 */
const TOKEN = 'aurel-cms-token'

export const getToken = () => {
  try {
    return sessionStorage.getItem(TOKEN)
  } catch {
    return null
  }
}
const setToken = (t: string | null) => {
  try {
    if (t) sessionStorage.setItem(TOKEN, t)
    else sessionStorage.removeItem(TOKEN)
  } catch {
    /* storage unavailable: the session lasts for this page only */
  }
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

let onUnauthorized: () => void = () => undefined
export const setUnauthorizedHandler = (fn: () => void) => void (onUnauthorized = fn)

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken()
  const res = await fetch(`/api/cms${path}`, {
    ...init,
    headers: { ...(init.body && !(init.body instanceof Blob) ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
  })
  const body = await res.json().catch(() => ({}))
  if (res.status === 401 && path !== '/login') {
    setToken(null)
    onUnauthorized()
  }
  if (!res.ok) throw new ApiError((body as { error?: string }).error || `Request failed (${res.status})`, res.status)
  return body as T
}

export type Status = { draftUpdatedAt: string | null; publishedAt: string | null; hasDraft: boolean; hasPublished: boolean }
/** One editable piece of inline content. `section` is the page section it sits in, when its page is built from sections. */
export type TextEntry = { key: string; file: string; text: string; kind: 'text' | 'attr' | 'prop' | 'media' | 'link'; attr: string | null; line: number; group: string; section?: string }
export type MediaFile = { path: string; size: number; modified: string; type: string }

/** Where uploads are kept (server/mediaStore.mjs). `persistent: false` means they live only where this server runs. */
export type MediaStorage = { kind: string; persistent: boolean; note: string }

/** An upload that reports its progress (0–1) as it goes; fetch can't report upload progress, so this uses XHR. */
function uploadWithProgress(file: File, onProgress: (done: number) => void): Promise<MediaFile> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `/api/cms/media?name=${encodeURIComponent(file.name)}`)
    const token = getToken()
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total)
    xhr.onload = () => {
      let body: { error?: string } & Partial<MediaFile> = {}
      try {
        body = JSON.parse(xhr.responseText)
      } catch {
        /* not JSON: reported by status below */
      }
      if (xhr.status === 401) {
        setToken(null)
        onUnauthorized()
      }
      if (xhr.status >= 200 && xhr.status < 300) resolve(body as MediaFile)
      else reject(new ApiError(body.error || (xhr.status === 413 ? 'This file is larger than 200 MB.' : `Upload failed (${xhr.status})`), xhr.status))
    }
    xhr.onerror = () => reject(new ApiError('The upload was interrupted. Check the connection and try again.', 0))
    xhr.send(file)
  })
}

export const api = {
  async login(username: string, password: string) {
    const r = await call<{ token: string; user: string }>('/login', { method: 'POST', body: JSON.stringify({ username, password }) })
    setToken(r.token)
    return r
  },
  async logout() {
    await call('/logout', { method: 'POST' }).catch(() => undefined)
    setToken(null)
  },
  session: () => call<{ user: string }>('/session'),
  status: () => call<Status>('/status'),
  draft: () => call<CmsDoc>('/draft'),
  published: () => call<CmsDoc>('/published'),
  saveDraft: (doc: CmsDoc) => call<{ updatedAt: string }>('/draft', { method: 'PUT', body: JSON.stringify(doc) }),
  publish: () => call<{ publishedAt: string }>('/publish', { method: 'POST' }),
  /** Publishes this document (the live version with only some of the draft's changes); the draft is left as it is. */
  publishDoc: (doc: CmsDoc) => call<{ publishedAt: string }>('/publish', { method: 'POST', body: JSON.stringify({ doc }) }),
  discard: () => call<{ ok: boolean; hasPublished: boolean }>('/discard', { method: 'POST' }),
  manifest: () => call<TextEntry[]>('/manifest'),
  media: () => call<MediaFile[]>('/media'),
  upload: (file: File) => call<MediaFile>(`/media?name=${encodeURIComponent(file.name)}`, { method: 'POST', body: file }),
  uploadWithProgress,
  storage: () => call<MediaStorage>('/media/storage'),
  rename: (from: string, to: string) => call<{ path: string }>('/media/rename', { method: 'POST', body: JSON.stringify({ from, to }) }),
  remove: (path: string) => call<{ ok: boolean }>(`/media?path=${encodeURIComponent(path)}`, { method: 'DELETE' }),
}
