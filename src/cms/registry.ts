import { EXPLORATIONS } from '../content/explorations'
import { FEATURED_STUDIO_CASES } from '../content/featured'
import { HERO_MESSAGES } from '../content/heroMessages'
import { INTRO_CARDS } from '../content/introCards'
import { METRICS } from '../content/metrics'
import { PROJECTS } from '../content/projects'
import { SITE } from '../content/site'
import { STUDIO_CASES } from '../content/studio'
import { START_CONFIRMATION, START_INTRO, START_QUESTIONS } from '../content/start'
import { TESTIMONIALS } from '../content/testimonials'
import { WORKS } from '../content/works'
import { isHidden, type CmsDoc } from './doc'

/**
 * The structured content collections. Each is the live object the site already imports, so applying published content
 * means updating these in place before any page module runs (cms/boot.ts): every component that reads them, and
 * everything derived from them (division pages, Works, case studies, the homepage showcase), follows without its own
 * copy. The values in the source files are the seed: what the site shows when nothing has been published.
 */
export type Collection = { id: string; label: string; live: unknown; list: boolean }

export const COLLECTIONS: Collection[] = [
  { id: 'projects', label: 'Projects', live: PROJECTS, list: true },
  { id: 'studioCases', label: 'Studio case studies', live: STUDIO_CASES, list: true },
  { id: 'works', label: 'Works gallery', live: WORKS, list: true },
  { id: 'featured', label: 'Featured case studies', live: FEATURED_STUDIO_CASES, list: true },
  { id: 'explorations', label: 'Explorations', live: EXPLORATIONS, list: true },
  { id: 'testimonials', label: 'Testimonials', live: TESTIMONIALS, list: true },
  { id: 'metrics', label: 'Homepage metrics', live: METRICS, list: true },
  { id: 'heroMessages', label: 'Hero cursor messages', live: HERO_MESSAGES, list: true },
  { id: 'introCards', label: 'Division intro cards', live: INTRO_CARDS, list: false },
  { id: 'site', label: 'Site', live: SITE, list: false },
  { id: 'startIntro', label: 'Start a project: introduction', live: START_INTRO, list: false },
  { id: 'startQuestions', label: 'Start a project: questions', live: START_QUESTIONS, list: false },
  { id: 'startConfirmation', label: 'Start a project: confirmation', live: START_CONFIRMATION, list: false },
]

/** A deep copy of every collection as it is now (with nothing applied, that is the seed: the site as built). */
export function snapshot(): Record<string, unknown> {
  return Object.fromEntries(COLLECTIONS.map((c) => [c.id, structuredClone(c.live)]))
}

function replaceInPlace(target: unknown, value: unknown) {
  if (Array.isArray(target) && Array.isArray(value)) {
    target.splice(0, target.length, ...value)
  } else if (target && typeof target === 'object' && value && typeof value === 'object') {
    const t = target as Record<string, unknown>
    for (const k of Object.keys(t)) delete t[k]
    Object.assign(t, structuredClone(value))
  }
}

/**
 * Applies a document's collections to the live content. For the public site (`publicView`) items marked hidden are
 * left out, which is how a project or case study is unpublished.
 */
export function applyData(doc: CmsDoc, publicView: boolean) {
  for (const c of COLLECTIONS) {
    const v = doc.data?.[c.id]
    if (v === undefined) continue
    const value = c.list && Array.isArray(v) && publicView ? v.filter((x) => !isHidden(x)) : v
    replaceInPlace(c.live, structuredClone(value))
  }
}
