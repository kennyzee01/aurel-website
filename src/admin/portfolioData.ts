import { buildPortfolio, type PortfolioProject } from '../content/portfolio'
import type { Discipline, Project } from '../content/projects'
import type { Presentation, StudioCase } from '../content/studio/types'
import type { Json } from './Form'
import { collection, setCollection } from './store'

/*
  The admin's view of the portfolio: every project as one record (content/portfolio.ts), built from the working copy.
  A record's content stays where it has always lived (the `projects` collection, or `studioCases` for the Studio
  template), so nothing is copied or duplicated; these helpers write each change back to that one place.

    featuredWork     ordered slugs shown in Featured Work (both divisions)
    portfolioOrder   display order of the case-study listings
    _caseStudy       false on a project hides its case study (listings and page); Featured Work is unaffected
    _status          'hidden' takes a project off the public site altogether
*/

export type Item = Record<string, Json> & { _status?: string; _caseStudy?: boolean }
export type Rec = PortfolioProject & { item: Item }

export function records(): Rec[] {
  const projects = collection<Item[]>('projects')
  const cases = collection<Item[]>('studioCases')
  const list = buildPortfolio({
    projects: projects as unknown as Project[],
    cases: cases as unknown as StudioCase[],
    featured: collection<string[]>('featuredWork'),
    order: collection<string[]>('portfolioOrder'),
  })
  return list.map((r) => ({ ...r, item: (r.source === 'projects' ? projects : cases).find((x) => x.slug === r.slug)! }))
}

export const findRecord = (slug: string) => records().find((r) => r.slug === slug)

/* Reading and writing nested values ------------------------------------------------------------------------------- */

export type Path = Array<string | number>
export const getIn = (v: unknown, path: Path): unknown => path.reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string | number, unknown>)[k]), v)
/** A copy of `v` with `path` set to `value`; `undefined` removes the key. */
export function setIn<T>(v: T, path: Path, value: unknown): T {
  if (!path.length) return value as T
  const [k, ...rest] = path
  const copy = (Array.isArray(v) ? [...v] : { ...((v as object) ?? {}) }) as Record<string | number, unknown>
  const next = setIn(copy[k], rest, value)
  if (next === undefined && !rest.length) delete copy[k]
  else copy[k] = next
  return copy as T
}

/* Changes ---------------------------------------------------------------------------------------------------------- */

/** Applies `fn` to a project's own record, wherever it lives. */
export function updateItem(slug: string, fn: (item: Item) => Item, what: string) {
  const r = findRecord(slug)
  if (!r) return
  const items = collection<Item[]>(r.source)
  setCollection(
    r.source,
    items.map((x) => (x.slug === slug ? fn(x) : x)),
    what,
  )
}

export const setField = (slug: string, path: Path, value: unknown, what: string) => updateItem(slug, (x) => setIn(x, path, value), what)

export function setFeatured(slug: string, on: boolean) {
  const list = collection<string[]>('featuredWork')
  const r = findRecord(slug)
  const next = on ? (list.includes(slug) ? list : [...list, slug]) : list.filter((s) => s !== slug)
  setCollection('featuredWork', next, `${on ? 'Added' : 'Removed'} ${r?.title ?? slug} ${on ? 'to' : 'from'} Featured Work`)
}

export const setCaseStudy = (slug: string, on: boolean) => setField(slug, ['_caseStudy'], on ? undefined : false, `${on ? 'Published' : 'Unpublished'} the case study of ${findRecord(slug)?.title ?? slug}`)
export const setHidden = (slug: string, hidden: boolean) => setField(slug, ['_status'], hidden ? 'hidden' : 'published', `${hidden ? 'Hid' : 'Showed'} ${findRecord(slug)?.title ?? slug}`)

/** Moves a project one place up or down among `among` (the projects currently listed), in the display order. */
export function moveInOrder(slug: string, dir: -1 | 1, among: string[]) {
  const order = records().map((r) => r.slug)
  const at = among.indexOf(slug)
  const other = among[at + dir]
  if (at < 0 || !other) return
  const i = order.indexOf(slug)
  const j = order.indexOf(other)
  ;[order[i], order[j]] = [order[j], order[i]]
  setCollection('portfolioOrder', order, `Reordered projects`)
}

/** Moves a project one place up or down within its division's Featured Work. */
export function moveFeatured(slug: string, dir: -1 | 1, division: Discipline) {
  const list = [...collection<string[]>('featuredWork')]
  const all = records()
  const mine = list.filter((s) => all.find((r) => r.slug === s)?.division === division)
  const other = mine[mine.indexOf(slug) + dir]
  if (!other) return
  const i = list.indexOf(slug)
  const j = list.indexOf(other)
  ;[list[i], list[j]] = [list[j], list[i]]
  setCollection('featuredWork', list, 'Reordered Featured Work')
}

export function deleteProject(slug: string) {
  const r = findRecord(slug)
  if (!r) return
  setCollection(
    r.source,
    collection<Item[]>(r.source).filter((x) => x.slug !== slug),
    `Deleted ${r.title}`,
  )
  setCollection('featuredWork', collection<string[]>('featuredWork').filter((s) => s !== slug), `Deleted ${r.title}`)
  setCollection('portfolioOrder', collection<string[]>('portfolioOrder').filter((s) => s !== slug), `Deleted ${r.title}`)
}

/* New projects ----------------------------------------------------------------------------------------------------- */

const emptyPic = { name: '', w: 1600, h: 1000, widths: [], alt: '' }

/**
 * A new Studio project starts on the Studio case-study template (content/studio), with nothing filled in; a new
 * Engineering project on the shared project template (/works/<slug>). Both start hidden. A project started from an
 * image keeps it as its presentation (`presentation`), not as its cover or film.
 */
export function newProject(name: string, division: Discipline, presentation?: Presentation): string | null {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  if (!slug || records().some((r) => r.slug === slug)) return null
  if (division === 'studio') {
    const item = {
      slug,
      name,
      meta: { title: `${name} — case study`, description: '' },
      theme: { ink: '#000010', accent: '#CFA3DA', onAccent: '#000010', deep: '#14101a', soft: '#f6f6ff', tint: '#f3eaf6' },
      hero: { number: 'Case study', title: name, lead: '', intro: '', facts: [], main: emptyPic },
      attribution: 'Designed by Aurel Studio',
      sections: [],
      closing: { title: '', body: '' },
      category: 'Product design',
      card: emptyPic,
      ...(presentation ? { presentation } : {}),
      _status: 'hidden',
    } as unknown as Item
    setCollection('studioCases', [...collection<Item[]>('studioCases'), item], `Added project ${name}`)
  } else {
    const item = {
      slug,
      title: name,
      discipline: 'engineering',
      categories: [],
      type: 'Engineering design',
      summary: '',
      image: { src: '', alt: '', width: 1600, height: 1000 },
      href: `/works/${slug}`,
      study: { overview: '' },
      ...(presentation ? { presentation } : {}),
      _status: 'hidden',
    } as unknown as Item
    setCollection('projects', [...collection<Item[]>('projects'), item], `Added project ${name}`)
  }
  return slug
}
