import { useSyncExternalStore } from 'react'
import { emptyDoc, type CmsDoc, type PageState } from '../cms/doc'
import { migrateDoc, snapshot } from '../cms/registry'
import { api, ApiError, type Status, type TextEntry } from './api'
import { changedUnits, mergeUnits } from './contentStatus'

/*
  The admin's working copy. It starts from the server's draft (or the published version, or nothing), and falls back
  to the site's built-in content for anything never edited, so every field shows what the site shows today:
    - inline text: the edit in the draft, else the original from the source (the manifest)
    - collections: the draft's copy, else the seed (the content modules as built; the admin never applies edits to them)
  Edits change the working copy and are saved to the server's draft (cms/draft.json) on their own, a moment after you
  stop editing and whenever you change screens; "Save Draft" saves at once. Nothing reaches the public site until
  Publish, which can put everything live or only chosen items (admin/contentStatus.ts), leaving the rest as drafts.

  Until a change has reached the server it is also kept in this browser (localStorage), only as a safety net: if the
  tab closes or the network fails before the save, the next visit restores it and saves it, provided the server's
  draft hasn't changed in the meantime. The server's draft is the record; "Saved" is shown only once the server has it.
*/

export type SaveState = 'saved' | 'unsaved' | 'saving' | 'failed'

type State = {
  ready: boolean
  doc: CmsDoc
  /** The live version (null when nothing has been published), for comparing item by item. */
  published: CmsDoc | null
  dirty: boolean
  save: SaveState
  saveError: string
  status: Status | null
  manifest: TextEntry[]
  savedAt: string | null
  /** A short log of what changed in this session, newest first, for the dashboard. */
  activity: Array<{ at: string; what: string }>
}

const SEED = snapshot()

let state: State = { ready: false, doc: emptyDoc(), published: null, dirty: false, save: 'saved', saveError: '', status: null, manifest: [], savedAt: null, activity: [] }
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

/* The safety copy ------------------------------------------------------------------------------------------------ */

const LOCAL = 'aurel-cms-unsaved'
type LocalCopy = { doc: CmsDoc; base: string | null; at: string }
function keepLocal() {
  try {
    localStorage.setItem(LOCAL, JSON.stringify({ doc: state.doc, base: lastSaved?.meta.updatedAt ?? null, at: new Date().toISOString() } satisfies LocalCopy))
  } catch {
    /* storage full or blocked: the server save still runs */
  }
}
function dropLocal() {
  try {
    localStorage.removeItem(LOCAL)
  } catch {
    /* ignore */
  }
}
function readLocal(): LocalCopy | null {
  try {
    const v = localStorage.getItem(LOCAL)
    return v ? (JSON.parse(v) as LocalCopy) : null
  } catch {
    return null
  }
}

/** The document as the server last confirmed it: what "unsaved" is measured against. */
let lastSaved: CmsDoc | null = null

export async function loadAll() {
  const [doc, manifest, status, published] = await Promise.all([
    // Only "nothing saved yet" starts from an empty document. Any other failure stops here, so an empty document is
    // never autosaved over a draft that simply didn't load.
    api.draft().catch((e) => {
      if (e instanceof ApiError && e.status === 404) return emptyDoc()
      throw e
    }),
    api.manifest(),
    api.status(),
    api.published().catch(() => null),
  ])
  const server = migrateDoc({ ...emptyDoc(), ...doc })
  lastSaved = server
  set({ ready: true, doc: server, published: published && migrateDoc({ ...emptyDoc(), ...published }), manifest, status, dirty: false, save: 'saved', saveError: '' })
  // Changes that never reached the server (the tab closed, or the network failed): restore them and save them, unless
  // the server's draft has moved on since (another tab or person), which wins.
  const local = readLocal()
  if (local && JSON.stringify(local.doc) !== JSON.stringify(server)) {
    if ((local.base ?? null) === (server.meta.updatedAt ?? null)) {
      set({ doc: migrateDoc(local.doc), dirty: true, save: 'unsaved', activity: log('Restored changes that hadn’t been saved') })
      scheduleSave(0)
      return 'restored' as const
    }
    dropLocal()
    return 'stale' as const
  }
  dropLocal()
  return 'loaded' as const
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
  set({ doc, dirty: true, save: state.save === 'saving' ? 'saving' : 'unsaved', activity: log(what) })
  keepLocal()
  scheduleSave()
}

/* Saving --------------------------------------------------------------------------------------------------------- */

const AUTOSAVE_MS = 1500
let timer: ReturnType<typeof setTimeout> | undefined
let running: Promise<void> | null = null

function scheduleSave(ms = AUTOSAVE_MS) {
  clearTimeout(timer)
  timer = setTimeout(() => void saveDraft().catch(() => undefined), ms)
}

/** Saves now if anything is unsaved (leaving a screen, hiding the tab). */
export function flushSave() {
  if (!state.dirty) return Promise.resolve()
  return saveDraft().catch(() => undefined)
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

/** What content comparisons need: the built-in content and the inline-text inventory. */
export const ctx = () => ({ seed: SEED, manifest: state.manifest })

/**
 * Writes the working copy to the server's draft. One save at a time: a change made while saving is saved right after.
 * Each piece of content that changed gets the time in `meta.touched` (the dashboard's "Recently updated").
 */
export async function saveDraft(): Promise<void> {
  clearTimeout(timer)
  // Before the draft has loaded there is nothing of yours to save, and saving would replace the draft with nothing.
  if (!state.ready) return
  if (running) {
    await running
    if (state.dirty) return saveDraft()
    return
  }
  const doc = state.doc
  running = (async () => {
    set({ save: 'saving', saveError: '' })
    try {
      const now = new Date().toISOString()
      const touched = { ...(doc.meta.touched ?? {}) }
      if (lastSaved) for (const id of changedUnits(lastSaved, doc, ctx())) touched[id] = now
      const sent: CmsDoc = { ...doc, meta: { ...doc.meta, touched } }
      const r = await api.saveDraft(sent)
      const saved: CmsDoc = { ...sent, meta: { ...sent.meta, updatedAt: r.updatedAt } }
      lastSaved = saved
      const same = state.doc === doc
      // Edits made while this save was on its way stay unsaved, on top of what was saved.
      set({ doc: same ? saved : { ...state.doc, meta: { ...state.doc.meta, touched, updatedAt: r.updatedAt } }, dirty: !same, save: same ? 'saved' : 'unsaved', savedAt: r.updatedAt })
      if (same) dropLocal()
      else keepLocal()
    } catch (e) {
      set({ save: 'failed', saveError: (e as Error).message })
      throw e
    }
  })()
  try {
    await running
  } finally {
    running = null
  }
  if (state.dirty && state.save === 'unsaved') scheduleSave()
  await refreshStatus().catch(() => undefined)
}

/**
 * Puts changes live. Without `only`, everything in the draft; with it, just those items (contentStatus units): the
 * live version gets them and keeps everything else, and the draft keeps all its other changes for later.
 */
export async function publish(only?: string[]) {
  if (!state.ready) throw new Error('Your content hasn’t loaded yet, so there is nothing to publish.')
  if (state.dirty) await saveDraft()
  const r = only && state.published !== undefined ? await api.publishDoc(mergeUnits(state.published ?? emptyDoc(), state.doc, only, ctx())) : await api.publish()
  const published = await api.published().catch(() => null)
  set({
    doc: only ? state.doc : { ...state.doc, meta: { ...state.doc.meta, publishedAt: r.publishedAt } },
    published: published && migrateDoc({ ...emptyDoc(), ...published }),
    activity: log(only ? `Published ${only.length} item${only.length === 1 ? '' : 's'}` : 'Published the site'),
  })
  await refreshStatus()
  return r.publishedAt
}

/** Takes chosen items back to their live version (or out of the draft, if they were never published). */
export function revertToPublished(ids: string[], what: string) {
  change(mergeUnits(state.doc, state.published ?? emptyDoc(), ids, ctx()), what)
}

export async function discard() {
  clearTimeout(timer)
  await api.discard()
  dropLocal()
  await loadAll()
  set({ activity: log('Discarded draft changes') })
}
