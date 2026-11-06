import { useSyncExternalStore } from 'react'
import { emptyDoc, type CmsDoc, type PageState } from '../cms/doc'
import { snapshot } from '../cms/registry'
import { api, type Status, type TextEntry } from './api'

/*
  The admin's working copy. It starts from the server's draft (or the published version, or nothing), and falls back
  to the site's built-in content for anything never edited, so every field shows what the site shows today:
    - inline text: the edit in the draft, else the original from the source (the manifest)
    - collections: the draft's copy, else the seed (the content modules as built; the admin never applies edits to them)
  Edits change the working copy and mark it unsaved; "Save draft" writes it to the server. Nothing reaches the public
  site until Publish.
*/

type State = {
  ready: boolean
  doc: CmsDoc
  dirty: boolean
  status: Status | null
  manifest: TextEntry[]
  savedAt: string | null
  /** A short log of what changed in this session, newest first, for the dashboard. */
  activity: Array<{ at: string; what: string }>
}

const SEED = snapshot()

let state: State = { ready: false, doc: emptyDoc(), dirty: false, status: null, manifest: [], savedAt: null, activity: [] }
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch }
  emit()
}

export const useAdmin = () =>
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => void listeners.delete(cb)
    },
    () => state,
  )
export const getAdmin = () => state

const log = (what: string) => [{ at: new Date().toISOString(), what }, ...state.activity].slice(0, 30)

export async function loadAll() {
  const [doc, manifest, status] = await Promise.all([api.draft().catch(() => emptyDoc()), api.manifest(), api.status()])
  set({ ready: true, doc: { ...emptyDoc(), ...doc }, manifest, status, dirty: false })
}

export async function refreshStatus() {
  set({ status: await api.status() })
}

/* Reading -------------------------------------------------------------------------------------------------------- */

export const textValue = (e: TextEntry) => state.doc.text[e.key] ?? e.text
export const isTextEdited = (e: TextEntry) => state.doc.text[e.key] !== undefined && state.doc.text[e.key] !== e.text

export function collection<T = unknown>(id: string): T {
  return (state.doc.data[id] ?? SEED[id]) as T
}
export const seedOf = <T = unknown>(id: string) => SEED[id] as T

export const pageState = (id: string): PageState => state.doc.pages[id] ?? {}

/* Writing -------------------------------------------------------------------------------------------------------- */

function change(doc: CmsDoc, what: string) {
  set({ doc, dirty: true, activity: log(what) })
}

export function setText(e: TextEntry, value: string) {
  const text = { ...state.doc.text }
  if (value === e.text) delete text[e.key]
  else text[e.key] = value
  change({ ...state.doc, text }, `Edited “${e.text.slice(0, 40)}”`)
}

export function setCollection(id: string, value: unknown, what = `Updated ${id}`) {
  change({ ...state.doc, data: { ...state.doc.data, [id]: value } }, what)
}

export function setPage(id: string, patch: Partial<PageState>, what: string) {
  change({ ...state.doc, pages: { ...state.doc.pages, [id]: { ...pageState(id), ...patch } } }, what)
}

/** Replaces every reference to a media path (inline content and collections) with another. */
export function replaceMediaEverywhere(from: string, to: string) {
  const text = { ...state.doc.text }
  for (const e of state.manifest) if (textValue(e) === from) text[e.key] = to
  const data: Record<string, unknown> = {}
  for (const id of Object.keys(SEED)) {
    const json = JSON.stringify(collection(id))
    if (json.includes(JSON.stringify(from).slice(1, -1))) data[id] = JSON.parse(json.split(JSON.stringify(from).slice(1, -1)).join(JSON.stringify(to).slice(1, -1)))
  }
  change({ ...state.doc, text, data: { ...state.doc.data, ...data } }, `Replaced ${from}`)
}

/**
 * Takes a media file out of every place that uses it (inline content and collections), leaving those spots empty.
 * The file itself stays in the library. Only exact uses are cleared; a removed value is remembered next to it in
 * collections (`_removed_<key>`), so each spot can be restored.
 */
export function removeMediaEverywhere(path: string) {
  const text = { ...state.doc.text }
  for (const e of state.manifest) if (textValue(e) === path) text[e.key] = ''
  const data: Record<string, unknown> = {}
  // Studio case-study pictures are stored by name (/assets/studio/<slug>/<name>-<width>.webp).
  const pic = path.match(/^\/assets\/studio\/([^/]+)\/(.+)-\d+\.webp$/)
  let slug = ''
  const strip = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.filter((x) => x !== path).map(strip)
    if (v && typeof v === 'object') {
      const p = v as { name?: string; widths?: unknown; src?: string; slug?: string }
      if (typeof p.slug === 'string') slug = p.slug
      if (pic && slug === pic[1] && p.name === pic[2] && Array.isArray(p.widths)) return { ...p, _removed: { name: p.name, src: p.src ?? '' }, name: '', src: '' }
      const o: Record<string, unknown> = {}
      for (const [k, x] of Object.entries(v)) {
        if (x === path) {
          o[k] = ''
          o[`_removed_${k}`] = path
        } else o[k] = strip(x)
      }
      return o
    }
    return v
  }
  for (const id of Object.keys(SEED)) {
    const cur = collection(id)
    if (JSON.stringify(cur).includes(JSON.stringify(path)) || (pic && id === 'studioCases')) data[id] = strip(cur)
  }
  change({ ...state.doc, text, data: { ...state.doc.data, ...data } }, `Removed ${path.split('/').pop()} from the site`)
}

/** Where a media path is used: the inline entries showing it, and the collection items containing it. */
export function usagesOf(path: string): { entries: TextEntry[]; items: Array<{ collection: string; index: number; item: unknown }> } {
  const entries = state.manifest.filter((e) => textValue(e) === path)
  const items: Array<{ collection: string; index: number; item: unknown }> = []
  const needle = JSON.stringify(path)
  // Studio case-study pictures are stored by name (/assets/studio/<slug>/<name>-<width>.webp).
  const pic = path.match(/^\/assets\/studio\/([^/]+)\/(.+)-\d+\.webp$/)
  const picNeedle = pic ? JSON.stringify({ name: pic[2] }).slice(1, -1) : ''
  for (const id of Object.keys(SEED)) {
    const cur = collection(id)
    const uses = (item: unknown) => {
      const json = JSON.stringify(item)
      return json.includes(needle) || (id === 'studioCases' && !!pic && (item as { slug?: string })?.slug === pic[1] && json.includes(picNeedle))
    }
    if (Array.isArray(cur)) cur.forEach((item, index) => uses(item) && items.push({ collection: id, index, item }))
    else if (uses(cur)) items.push({ collection: id, index: -1, item: cur })
  }
  return { entries, items }
}

/* Workflow ------------------------------------------------------------------------------------------------------- */

export async function saveDraft() {
  const r = await api.saveDraft(state.doc)
  set({ dirty: false, savedAt: r.updatedAt, doc: { ...state.doc, meta: { ...state.doc.meta, updatedAt: r.updatedAt } } })
  await refreshStatus()
}

export async function publish() {
  if (state.dirty) await saveDraft()
  const r = await api.publish()
  set({ doc: { ...state.doc, meta: { ...state.doc.meta, publishedAt: r.publishedAt } }, activity: log('Published the site') })
  await refreshStatus()
  return r.publishedAt
}

export async function discard() {
  await api.discard()
  await loadAll()
  set({ activity: log('Discarded draft changes') })
}
