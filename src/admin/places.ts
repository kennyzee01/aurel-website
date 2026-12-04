import type { Block, SectionEntry } from '../cms/doc'
import { PAGES, SHARED_FILES, TEMPLATE_FILES, type PageDef, type SectionLink, type SectionList } from '../cms/pages'
import type { TextEntry } from './api'
import { collection, pageState, textValue } from './store'
import { isMediaPath } from './ui'

/*
  How the admin presents the site: each page as its sections in the order visitors see them, each section with the
  content it holds. Pages built from sections use their saved order (with any sections added in the admin); a page
  with its own bespoke design (the Savora case study) is divided by its own parts, in reading order.
*/

export const BLOCK_LABELS: Record<string, string> = {
  heading: 'Heading',
  richText: 'Text',
  image: 'Image',
  video: 'Video',
  gallery: 'Image gallery',
  metrics: 'Numbers',
  testimonial: 'Testimonial',
  cta: 'Call to action',
  projects: 'Project showcase',
  features: 'Feature list',
  twoColumn: 'Text and media',
  fullMedia: 'Full-width image or video',
}

export type SectionView = {
  /** The address part: the section id, a block's id, or "details". */
  key: string
  label: string
  about?: string
  kind: 'built' | 'block' | 'details'
  entries: TextEntry[]
  lists: SectionList[]
  related: SectionLink[]
  enabled: boolean
  fixed: boolean
  block?: Block
  /** Position in the page's saved section list (built and added sections), for reordering. */
  index: number
}

/** A page's section list as saved, with sections new to the code appended in their built position. */
export function sectionsOf(page: PageDef): SectionEntry[] {
  const saved = pageState(page.id).sections
  if (!saved) return page.sections.map((x) => ({ id: x.id, enabled: true }))
  const known = new Set(saved.filter((e) => !e.block).map((e) => e.id))
  return [...saved, ...page.sections.filter((x) => !known.has(x.id)).map((x) => ({ id: x.id, enabled: true }))]
}

/** Interface words that aren't content (close buttons, carousel arrows): shown apart, under "Accessibility labels". */
export const isInterfaceEntry = (e: TextEntry) => e.attr === 'aria-label' || (e.kind === 'attr' && e.attr === 'title' && /^(close|previous|next|play|pause)/i.test(e.text))
/** Values the content scan picks up that aren't words at all (style names). */
const isNoise = (e: TextEntry) => /\b(text|leading|font|tracking)-\[|\bfont-medium\b/.test(e.text)

function entriesFor(page: PageDef, manifest: TextEntry[]) {
  return manifest.filter((e) => !isNoise(e) && (page.files.includes(e.file) || page.sections.some((s) => s.files?.includes(e.file))))
}

const sortEntries = (list: TextEntry[], files: string[]) => [...list].sort((a, b) => files.indexOf(a.file) - files.indexOf(b.file) || a.line - b.line)

/** A bespoke page's own parts: its named blocks in reading order; lists defined above a part belong to it. */
function bespokeSections(page: PageDef, manifest: TextEntry[]): SectionView[] {
  const list = sortEntries(entriesFor(page, manifest), page.files)
  const groups: Array<{ name: string; entries: TextEntry[] }> = []
  let pending: TextEntry[] = []
  for (const e of list) {
    const constant = /^[A-Z][A-Z0-9_]+$/.test(e.group)
    if (constant) {
      pending.push(e)
      continue
    }
    const last = groups[groups.length - 1]
    if (last && last.name === e.group && !pending.length) last.entries.push(e)
    else {
      groups.push({ name: e.group, entries: [...pending, e] })
      pending = []
    }
  }
  if (pending.length) groups.push({ name: 'More', entries: pending })
  // Merge repeats of the same named part (a part split by a list).
  const merged: typeof groups = []
  for (const g of groups) {
    const same = merged.find((m) => m.name === g.name)
    if (same) same.entries.push(...g.entries)
    else merged.push(g)
  }
  return merged.map((g, i) => {
    const firstText = g.entries.find((e) => e.kind === 'text' && e.text.length <= 60 && !/^\d+$/.test(e.text))
    const label = g.name === 'top' ? 'Hero' : firstText ? textValue(firstText) || firstText.text : g.name.replace(/^sv-/, '').replace(/-title$/, '').replace(/-/g, ' ')
    return { key: `part-${g.name}`, label: label.charAt(0).toUpperCase() + label.slice(1), kind: 'built', entries: g.entries, lists: [], related: [], enabled: true, fixed: true, index: i }
  })
}

/** Every section of a page, in display order, with its content. "Page details" (title, description, closing call to action) comes last. */
export function pageSections(page: PageDef, manifest: TextEntry[]): SectionView[] {
  if (!page.sections.length) return bespokeSections(page, manifest)
  const all = entriesFor(page, manifest)
  const files = [...page.files, ...page.sections.flatMap((s) => s.files ?? [])]
  const out: SectionView[] = sectionsOf(page).map((entry, index) => {
    if (entry.block) {
      return { key: entry.id, label: BLOCK_LABELS[entry.block.type] ?? 'Added section', about: 'A section added in the admin.', kind: 'block', entries: [], lists: [], related: [], enabled: entry.enabled, fixed: false, block: entry.block, index }
    }
    const def = page.sections.find((x) => x.id === entry.id)
    const entries = sortEntries(
      all.filter((e) => (def?.files?.includes(e.file) && (!SHARED_FILES.includes(e.file) || def.id === 'footer')) || (page.files.includes(e.file) && e.section === entry.id)),
      files,
    )
    return { key: entry.id, label: def?.label ?? entry.id, about: def?.about, kind: 'built', entries, lists: def?.lists ?? [], related: def?.related ?? [], enabled: entry.enabled, fixed: !!def?.fixed, index }
  })
  const sectionFiles = page.sections.flatMap((s) => s.files ?? [])
  const rest = sortEntries(
    all.filter((e) => page.files.includes(e.file) && !sectionFiles.includes(e.file) && !e.section),
    files,
  )
  if (rest.length) out.push({ key: 'details', label: 'Page title, description and closing message', about: 'How this page appears in search results and browser tabs, and the call to action at its end.', kind: 'details', entries: rest, lists: [], related: [], enabled: true, fixed: true, index: -1 })
  return out
}

/** A short preview of a section: its first words and its first picture. */
export function sectionPreview(s: SectionView): { text: string; media: string } {
  if (s.block) {
    const b = s.block as Record<string, unknown>
    const text = [b.heading, b.eyebrow, b.body, b.quote, b.caption].find((x) => typeof x === 'string' && x) as string | undefined
    const items = Array.isArray(b.items) ? (b.items as Array<Record<string, unknown>>) : []
    const media = (typeof b.src === 'string' && b.src) || (items.find((x) => typeof x?.src === 'string' && x.src)?.src as string) || ''
    return { text: text ?? '', media }
  }
  const text = s.entries.find((e) => (e.kind === 'text' || (e.kind === 'attr' && /title|heading|copy/.test(e.attr ?? '')) || (e.kind === 'prop' && /title|heading|text|quote/.test(e.attr ?? ''))) && textValue(e).length > 3)
  const media = s.entries.find((e) => e.kind === 'media' && isMediaPath(textValue(e)))
  let listMedia = ''
  for (const l of s.lists) {
    const v = collection<unknown>(l.id)
    const arr = Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v).flat() : []
    const hit = (arr as Array<Record<string, unknown>>).find((x) => x && typeof x === 'object' && typeof x.src === 'string' && x.src)
    if (hit) {
      listMedia = hit.src as string
      break
    }
  }
  return { text: text ? textValue(text) : '', media: (media && textValue(media)) || listMedia }
}

/* Where a piece of content lives, for "Where it's used" ------------------------------------------------------------ */

export type Place = { label: string; to: string }

/** The page and section an inline entry belongs to. */
export function placeOfEntry(e: TextEntry, manifest: TextEntry[]): Place {
  if (SHARED_FILES.includes(e.file)) return { label: e.file.endsWith('Header.tsx') ? 'Every page › Header' : 'Every page › Footer', to: e.file.endsWith('Header.tsx') ? 'navigation' : 'pages/home/footer' }
  if (TEMPLATE_FILES.includes(e.file)) return { label: 'Wording used on every case study', to: 'settings' }
  for (const page of PAGES) {
    if (!entriesFor(page, [e]).length) continue
    const s = pageSections(page, manifest).find((x) => x.entries.some((y) => y.key === e.key))
    return s ? { label: `${page.label} › ${s.label}`, to: `pages/${page.id}/${s.key}` } : { label: page.label, to: `pages/${page.id}` }
  }
  return { label: 'Elsewhere on the site', to: 'pages' }
}

const COLLECTION_PLACES: Record<string, Place> = {
  testimonials: { label: 'Testimonials', to: 'testimonials' },
  metrics: { label: 'Homepage › Metrics', to: 'pages/home/studio-reveal' },
  introCards: { label: 'Homepage › Division introduction cards', to: 'pages/home/studio-reveal' },
  explorations: { label: 'Homepage › Independent explorations', to: 'pages/home/explorations' },
  heroMessages: { label: 'Homepage › Hero', to: 'pages/home/hero' },
  featuredWork: { label: 'Homepage › Featured work', to: 'projects?tab=featured' },
  portfolioPanels: { label: 'Project Videos › Homepage gallery', to: 'videos?tab=gallery' },
  portfolioFilters: { label: 'Projects › Filters', to: 'projects?tab=filters' },
  studioFilm: { label: 'Studio › Services › Showcase film', to: 'pages/studio/services' },
  site: { label: 'Navigation & Footer', to: 'navigation' },
  sound: { label: 'Site Settings › Sound & audio', to: 'settings' },
}

const itemTitle = (item: unknown) => {
  const o = (item ?? {}) as Record<string, unknown>
  return String(o.title ?? o.name ?? (o.hero as Record<string, unknown> | undefined)?.title ?? o.slug ?? 'Untitled').replace(/\*/g, '')
}

export function placeOfItem(collectionId: string, index: number, item: unknown): Place {
  if (COLLECTION_PLACES[collectionId]) return COLLECTION_PLACES[collectionId]
  const o = (item ?? {}) as Record<string, unknown>
  if (collectionId === 'works') return { label: `Works gallery › ${itemTitle(item)}`, to: `projects/works/${encodeURIComponent(String(o.id ?? index))}` }
  return { label: `Project › ${itemTitle(item)}`, to: `projects/edit/${encodeURIComponent(String(o.slug ?? index))}` }
}
