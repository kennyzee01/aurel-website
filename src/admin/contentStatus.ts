import type { CmsDoc } from '../cms/doc'
import { PAGES } from '../cms/pages'
import { COLLECTIONS } from '../cms/registry'
import type { TextEntry } from './api'
import { placeOfEntry, placeOfItem } from './places'

/*
  The state of every piece of content, draft against published, item by item.

  A "unit" is what a person thinks of as one thing to publish: a project (by slug, whichever collection holds it), a
  page (its inline text and its section settings), a content list (testimonials, filters, the homepage videos…), or a
  group of site-wide text. The same units drive the dashboard's status list, the publish dialog (publish all, or only
  some, leaving the rest as drafts) and "Revert to published" on a single item.

    Published         live, and the draft matches it
    Changes pending   live, and the draft differs (or removes it)
    Draft             never published: only in the draft
    Unpublished       live content marked hidden (a project or page taken off the site)
*/

export type UnitState = 'published' | 'draft' | 'unpublished'
export type Unit = {
  id: string
  kind: 'project' | 'page' | 'list' | 'text'
  label: string
  /** Where it is edited in the admin. */
  to: string
  state: UnitState
  /** The draft differs from what is live. */
  pending: boolean
  /** The draft deletes it. */
  removed: boolean
  /** When its last saved change was made (from the draft's record of changes). */
  touched?: string
}

const PROJECT_SOURCES = ['projects', 'studioCases'] as const
type Obj = Record<string, unknown>
const json = (v: unknown) => JSON.stringify(v ?? null)

/** Collections and the seed (built-in content) a document falls back to. */
type Ctx = { seed: Record<string, unknown>; manifest: TextEntry[] }

const list = (doc: CmsDoc, id: string, ctx: Ctx) => ((doc.data[id] ?? ctx.seed[id]) as Obj[] | undefined) ?? []
const findProject = (doc: CmsDoc, slug: string, ctx: Ctx) => {
  for (const src of PROJECT_SOURCES) {
    const item = list(doc, src, ctx).find((p) => p.slug === slug)
    if (item) return { src, item }
  }
  return undefined
}

/** Which unit an inline text key belongs to: its page, or the place it is managed. */
function textUnit(key: string, ctx: Ctx, cache: Map<string, { id: string; label: string; to: string }>) {
  const hit = cache.get(key)
  if (hit) return hit
  const e = ctx.manifest.find((x) => x.key === key)
  let u: { id: string; label: string; to: string }
  if (!e) u = { id: 'text:gone', label: 'Text no longer on the site', to: 'pages' }
  else {
    const place = placeOfEntry(e, ctx.manifest)
    const page = /^pages\/([^/]+)/.exec(place.to)?.[1]
    const def = page && PAGES.find((p) => p.id === page)
    u = def ? { id: `page:${def.id}`, label: def.label, to: `pages/${def.id}` } : { id: `text:${place.to}`, label: place.label, to: place.to }
  }
  cache.set(key, u)
  return u
}

/** Every unit that exists in either document, with its state. */
export function contentUnits(draft: CmsDoc, published: CmsDoc | null, ctx: Ctx, touched: Record<string, string> = {}): Unit[] {
  const pub = published ?? { schema: 1, text: {}, data: {}, pages: {}, meta: {} }
  const everPublished = !!published
  const units: Unit[] = []

  // Projects, in the draft's order, then any the draft deletes.
  const slugs = [...new Set([...PROJECT_SOURCES.flatMap((s) => list(draft, s, ctx).map((p) => String(p.slug))), ...PROJECT_SOURCES.flatMap((s) => list(pub, s, ctx).map((p) => String(p.slug)))])]
  for (const slug of slugs) {
    const d = findProject(draft, slug, ctx)
    const p = everPublished ? findProject(pub, slug, ctx) : undefined
    const item = (d ?? p)!.item
    const title = String(item.title ?? item.name ?? slug)
    // Its state on the live website; what the draft would change shows as pending.
    const hidden = p?.item._status === 'hidden'
    const id = `project:${slug}`
    units.push({
      id,
      kind: 'project',
      label: title,
      to: `projects/edit/${encodeURIComponent(slug)}`,
      state: !p ? 'draft' : hidden ? 'unpublished' : 'published',
      pending: !p || !d || json(d.item) !== json(p.item),
      removed: !d,
      touched: touched[id],
    })
  }

  // Pages: their inline text and their settings (section order, added sections, SEO, hidden).
  const cache = new Map<string, { id: string; label: string; to: string }>()
  const textUnits = new Map<string, { label: string; to: string; pending: boolean }>()
  for (const key of new Set([...Object.keys(draft.text), ...Object.keys(pub.text)])) {
    const u = textUnit(key, ctx, cache)
    const cur = textUnits.get(u.id) ?? { label: u.label, to: u.to, pending: false }
    cur.pending ||= draft.text[key] !== pub.text[key]
    textUnits.set(u.id, cur)
  }
  for (const def of PAGES) {
    const id = `page:${def.id}`
    const t = textUnits.get(id)
    textUnits.delete(id)
    const d = draft.pages[def.id]
    const p = pub.pages[def.id]
    const pending = (t?.pending ?? false) || json(d) !== json(p)
    units.push({
      id,
      kind: 'page',
      label: def.label,
      to: `pages/${def.id}`,
      state: p?.status === 'hidden' ? 'unpublished' : 'published',
      pending,
      removed: false,
      touched: touched[id],
    })
  }
  for (const [id, t] of textUnits) units.push({ id, kind: 'text', label: t.label, to: t.to, state: 'published', pending: t.pending, removed: false, touched: touched[id] })

  // Every other collection, whole.
  for (const c of COLLECTIONS) {
    if ((PROJECT_SOURCES as readonly string[]).includes(c.id)) continue
    const id = `list:${c.id}`
    const place = placeOfItem(c.id, -1, null)
    units.push({
      id,
      kind: 'list',
      label: place.label.startsWith('Project ›') ? c.label : place.label,
      to: place.label.startsWith('Project ›') ? (c.id === 'works' ? 'projects?tab=works' : 'settings') : place.to,
      state: 'published',
      pending: json(draft.data[c.id] ?? ctx.seed[c.id]) !== json(pub.data[c.id] ?? ctx.seed[c.id]),
      removed: false,
      touched: touched[id],
    })
  }
  return units
}

/**
 * `target` with the chosen units taken from `source`: publishing some units (target = published, source = draft), or
 * reverting some to what is live (target = draft, source = published). Everything else in `target` is left as it is.
 */
export function mergeUnits(target: CmsDoc, source: CmsDoc, ids: string[], ctx: Ctx): CmsDoc {
  const out: CmsDoc = structuredClone(target)
  const cache = new Map<string, { id: string; label: string; to: string }>()
  const chosen = new Set(ids)
  for (const id of ids) {
    if (id.startsWith('project:')) {
      const slug = id.slice('project:'.length)
      const from = findProject(source, slug, ctx)
      for (const src of PROJECT_SOURCES) {
        const cur = list(out, src, ctx)
        const at = cur.findIndex((p) => p.slug === slug)
        if (from?.src === src) {
          const next = [...cur]
          if (at >= 0) next[at] = structuredClone(from.item)
          else {
            // A new item goes where it is in the source, as near as the target's list allows.
            const srcList = list(source, src, ctx)
            const before = srcList.slice(0, srcList.findIndex((p) => p.slug === slug)).map((p) => p.slug)
            const after = next.reduce((k, p, i) => (before.includes(p.slug) ? i + 1 : k), 0)
            next.splice(after, 0, structuredClone(from.item))
          }
          out.data[src] = next
        } else if (at >= 0) out.data[src] = cur.filter((_, i) => i !== at)
      }
    } else if (id.startsWith('list:')) {
      const c = id.slice('list:'.length)
      if (source.data[c] === undefined) delete out.data[c]
      else out.data[c] = structuredClone(source.data[c])
    } else if (id.startsWith('page:')) {
      const page = id.slice('page:'.length)
      if (source.pages[page] === undefined) delete out.pages[page]
      else out.pages[page] = structuredClone(source.pages[page])
    }
  }
  // Inline text: every key whose unit was chosen.
  for (const key of new Set([...Object.keys(out.text), ...Object.keys(source.text)])) {
    if (!chosen.has(textUnit(key, ctx, cache).id)) continue
    if (source.text[key] === undefined) delete out.text[key]
    else out.text[key] = source.text[key]
  }
  return out
}

/** The units whose content differs between two documents (for the record of when each last changed). */
export function changedUnits(a: CmsDoc, b: CmsDoc, ctx: Ctx): string[] {
  return contentUnits(b, a, ctx)
    .filter((u) => u.pending)
    .map((u) => u.id)
}

export const STATE_LABEL: Record<UnitState, string> = { published: 'Published', draft: 'Draft', unpublished: 'Unpublished' }
