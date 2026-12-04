import { grouby } from './grouby'
import { suresay } from './suresay'
import { homiez } from './homiez'
import { passpadi } from './passpadi'
import { medireach } from './medireach'
import { athletiq } from './athletiq'
import { dreamfund } from './dreamfund'
import { agLuxury } from './ag-luxury'
import { newcly } from './newcly'
import { nexora } from './nexora'
import { aura } from './aura'
import { noma } from './noma'
import { urbanThreads } from './urban-threads'
import type { Category, Project } from '../projects'
import { picSrc, type StudioCase } from './types'

/** Aurel Studio case studies built on the shared template, served at /studio/<slug>. Order = portfolio order. */
export const STUDIO_CASES: StudioCase[] = [grouby, suresay, homiez, passpadi, medireach, athletiq, dreamfund, noma, nexora, aura, agLuxury, newcly, urbanThreads]

export const findStudioCase = (slug: string) => STUDIO_CASES.find((c) => c.slug === slug)

/** A case study's one-line summary: its description without the name prefix and the "case study by Aurel Studio" ending. */
export function caseSummary(c: StudioCase) {
  if (c.summary) return c.summary
  const s = c.meta.description.replace(/^[^:]+:\s*/, '').replace(/\s*An? [^.]*case study by Aurel Studio\.$/, '')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** A fact from the case study's hero, e.g. caseFact(c, 'Platform') also finds "Platforms". */
export const caseFact = (c: StudioCase, key: string) => c.hero.facts.find(([k]) => k.startsWith(key))?.[1]

/** The Studio filters a case study appears under: its own `categories`, or Website/Product read from its category. */
export const caseCategories = (c: StudioCase): Category[] => (c.categories?.length ? c.categories : [c.category.startsWith('Website') ? 'Website' : 'Product'])

/**
 * A case study as a Project, for project lists (the Studio page's Selected Work, the homepage's featured work): its
 * name, summary, category and platform, card image and route. Phone-shaped card images are set to be shown whole.
 */
export function caseProject(c: StudioCase): Project {
  const platform = caseFact(c, 'Platform')
  const w = c.card.widths?.[c.card.widths.length - 1]
  const tall = c.card.h > c.card.w * 1.3
  return {
    slug: c.slug,
    title: c.name,
    discipline: 'studio',
    categories: caseCategories(c),
    type: platform ? `${c.category} · ${platform}` : c.category,
    summary: caseSummary(c),
    image: {
      src: picSrc(c.slug, c.card, w),
      alt: c.card.alt || (c.card.name === c.hero.main.name ? c.hero.main.alt : `${c.name}: ${c.category.toLowerCase()}`),
      width: c.card.w,
      height: c.card.h,
      ...(tall ? { fit: 'contain' as const, bg: c.theme.tint } : {}),
    },
    href: `/studio/${c.slug}`,
    ...(c.liveUrl ? { liveUrl: c.liveUrl } : {}),
    ...(c.stage ? { stage: c.stage } : {}),
    ...(c.video?.src ? { video: c.video } : {}),
    ...(c.gallery?.length ? { gallery: c.gallery } : {}),
  }
}
