import { emptyDoc, type CmsDoc } from './doc'
import { applyData, migrateDoc } from './registry'
import { SITE } from '../content/site'
import { setTexts } from './text'

/**
 * Loads the site's content before the site itself starts (main.tsx imports the app only after this resolves).
 *
 *  - Normally: the published document, public/cms/published.json, a static file served with the site.
 *  - Preview (`?cms-preview` with an admin session in this tab): the current draft, from the CMS endpoint.
 *  - Nothing published yet, or the file can't be read in time: nothing is applied and the site shows its built-in
 *    content, so a missing file can never blank the site.
 */
let current: CmsDoc = emptyDoc()
let previewing = false

export const cmsDoc = () => current
export const isPreview = () => previewing

const TOKEN = 'aurel-cms-token'

async function fetchJson(url: string, init?: RequestInit, ms = 2500): Promise<CmsDoc | null> {
  const ctrl = new AbortController()
  const timer = window.setTimeout(() => ctrl.abort(), ms)
  try {
    const res = await fetch(url, { ...init, signal: ctrl.signal, cache: 'no-store' })
    if (!res.ok) return null
    const doc = (await res.json()) as CmsDoc
    return doc && typeof doc === 'object' && doc.schema === 1 ? doc : null
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

export async function bootContent() {
  const params = new URLSearchParams(window.location.search)
  let token: string | null = null
  try {
    token = sessionStorage.getItem(TOKEN)
  } catch {
    /* storage unavailable */
  }
  let doc: CmsDoc | null = null
  if (params.has('cms-preview') && token) {
    doc = await fetchJson('/api/cms/draft', { headers: { Authorization: `Bearer ${token}` } })
    previewing = !!doc
  }
  if (!doc) doc = await fetchJson('/cms/published.json')
  if (!doc) return
  doc = migrateDoc(doc)
  current = doc
  setTexts(doc.text)
  applyData(doc, true)
  // The default title and description (pages with their own set them while shown: usePageMeta).
  document.title = SITE.seo.title
  document.querySelector('meta[name="description"]')?.setAttribute('content', SITE.seo.description)
}
