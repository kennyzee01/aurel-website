import { FEATURED_WORK } from './featured'
import type { FilmMedia, GalleryItem } from './media'
import { PROJECTS, type Discipline, type Project } from './projects'
import { STUDIO_CASES, caseFact, caseProject } from './studio'
import type { StudioCase } from './studio/types'

/*
  The portfolio: every project as one record, whichever template its case study uses.

  A project's content lives in one place: content/projects.ts (Savora, which has its own case-study design, and the
  Engineering projects) or content/studio (the Studio case studies on the shared template). This module puts them in
  one ordered list with the same fields, and everything that lists projects reads from it:

    Featured Work (homepage player)      projects in FEATURED_WORK, in that order        → featuredFor(division)
    Case-study listings (division pages,  projects whose case study is shown, in          → caseStudiesFor(division)
    homepage showcases, "other projects")  PORTFOLIO_ORDER

  The two are independent: a featured project needn't have a published case study, and the other way round. A
  project's case study is shown unless it is marked `_caseStudy: false`; a project marked `_status: 'hidden'` is left out
  of the public site altogether (cms/registry.ts).
*/

/** Display order of the case-study listings, by slug. Projects not in it follow, in the order of their source files. */
export const PORTFOLIO_ORDER: string[] = []

export type PortfolioSource = 'projects' | 'studioCases'

export type PortfolioProject = {
  slug: string
  title: string
  division: Discipline
  /** e.g. "Product design · Mobile app". */
  category: string
  summary: string
  /** The project as project lists show it: cover image, route, filter categories. */
  project: Project
  film?: FilmMedia
  gallery: GalleryItem[]
  services: string[]
  href: string
  featured: boolean
  caseStudy: boolean
  hidden: boolean
  source: PortfolioSource
  /** The Studio case study, for projects on the shared Studio template. */
  study?: StudioCase
}

type Flags = { _status?: string; _caseStudy?: boolean }
const flags = (x: object) => x as Flags
export const showsCaseStudy = (x: object) => flags(x)._caseStudy !== false

/** Builds the portfolio from its sources. Pure, so the admin can build it from its working copy too. */
export function buildPortfolio(src: { projects: Project[]; cases: StudioCase[]; featured: string[]; order: string[] }): PortfolioProject[] {
  const fromProjects = src.projects.map((p): PortfolioProject => ({
    slug: p.slug,
    title: p.title,
    division: p.discipline,
    category: p.type,
    summary: p.summary ?? '',
    project: p,
    film: p.video?.src ? p.video : undefined,
    gallery: p.gallery ?? [],
    services: p.engineering?.services ?? p.deliverables ?? [],
    href: p.href,
    featured: src.featured.includes(p.slug),
    caseStudy: showsCaseStudy(p),
    hidden: flags(p)._status === 'hidden',
    source: 'projects',
  }))
  const fromCases = src.cases
    .filter((c) => !src.projects.some((p) => p.slug === c.slug))
    .map((c): PortfolioProject => {
      const project = caseProject(c)
      return {
        slug: c.slug,
        title: c.name,
        division: 'studio',
        category: project.type,
        summary: project.summary ?? '',
        project,
        film: c.video?.src ? c.video : undefined,
        gallery: c.gallery ?? [],
        services: (caseFact(c, 'Discipline') ?? '').split(/,\s*/).filter(Boolean),
        href: project.href,
        featured: src.featured.includes(c.slug),
        caseStudy: showsCaseStudy(c),
        hidden: flags(c)._status === 'hidden',
        source: 'studioCases',
        study: c,
      }
    })
  const natural = [...fromProjects, ...fromCases]
  const rank = (p: PortfolioProject) => {
    const i = src.order.indexOf(p.slug)
    return i < 0 ? src.order.length + natural.indexOf(p) : i
  }
  return natural.sort((a, b) => rank(a) - rank(b))
}

/** The live portfolio (published content applied; hidden projects already left out on the public site). */
export const portfolio = () => buildPortfolio({ projects: PROJECTS, cases: STUDIO_CASES, featured: FEATURED_WORK, order: PORTFOLIO_ORDER })

export const findPortfolio = (slug: string) => portfolio().find((p) => p.slug === slug)

/** A division's Featured Work, in its order. */
export function featuredFor(division: Discipline) {
  const all = portfolio()
  return FEATURED_WORK.map((slug) => all.find((p) => p.slug === slug)).filter((p): p is PortfolioProject => !!p && p.division === division && !p.hidden)
}

/** A division's projects whose case study is published, in display order. */
export const caseStudiesFor = (division: Discipline) => portfolio().filter((p) => p.division === division && p.caseStudy && !p.hidden)

/** Whether a project's case-study page may be shown (unknown slugs: yes, so pages outside the portfolio are untouched). */
export const caseStudyPublished = (slug: string) => {
  const p = findPortfolio(slug)
  return !p || (p.caseStudy && !p.hidden)
}
