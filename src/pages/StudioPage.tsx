import { StudioStack } from '../components/StudioStack'
import { DivisionHero, FeatureIndex, Media, PageShell, ProcessNarrative, SectionHead, wrap, type FeatureItem } from '../components/PageKit'
import { PORTFOLIO_FILTERS } from '../content/filters'
import { DISCIPLINES, stageLabel, type Project } from '../content/projects'
import { caseProject } from '../content/studio'
import { caseStudiesFor } from '../content/portfolio'
import type { StudioCase } from '../content/studio/types'
import { AurelQuote } from '../components/AurelQuote'
import { WayWeBuild } from '../sections/WayWeBuild'
import { DIVISIONS } from '../sections/DivisionShowcase'
import { SelectedWork, type WorkItem } from '../sections/SelectedWork'
import { ServicesFilm } from '../sections/ServicesFilm'
import { PageSections, S } from '../cms/Sections'

const ACCENT = DISCIPLINES.studio.accent

/**
 * What the studio does. No links underneath: the services are the content. Remove or reorder entries freely; the
 * layout adapts. Beside them is one film for every service (ServicesFilm, edited in the admin), not a preview each.
 */
const SERVICES: FeatureItem[] = [
  {
    name: 'Product Design',
    text: 'Apps and interfaces shaped around the decisions people actually have to make, from the first flow to high-fidelity screens and prototypes.',
  },
  {
    name: 'Website Design',
    text: 'Websites that explain an offer clearly and give visitors an obvious next step.',
  },
  {
    name: 'Digital Product Development',
    text: 'Designs carried through into working websites and apps, built with the same care as the screens they started from.',
  },
  {
    name: 'Brand Identity',
    text: 'A recognisable voice for a product or business, carried consistently from the logo to the interface.',
  },
  {
    name: 'Motion & Video',
    text: 'Interface motion and product films that show how something works, and make it feel alive.',
  },
]

const STEPS = [
  { title: 'Understand the problem.', text: 'Before anything is designed, we find out who it is for, what they are trying to do, and what is getting in their way.' },
  { title: 'Find the right direction.', text: 'We explore more than one answer, sketch quickly, and choose the direction that solves the problem rather than the one that is merely familiar.' },
  { title: 'Design and refine.', text: 'The chosen direction becomes real screens, flows and systems, tested against the problem and tightened until every part earns its place.' },
  { title: 'Deliver with purpose.', text: 'You receive work that is ready to build and use: organised files, documented decisions and a clear handover.' },
]

/**
 * A Studio case study as a Selected Work row, from its own data: name, summary, category, card image and route.
 * Its listed facts are the case study's own (discipline, platform, users, tools); phone screens are shown whole.
 */
function caseRow(c: StudioCase): { p: Project; facts: Array<[string, string]> } {
  return { p: caseProject(c), facts: c.hero.facts.filter(([k]) => k !== 'Typeface') }
}

/** Every Studio project with a published case study, in the portfolio's display order (content/portfolio.ts). */
const STUDIO_WORK = caseStudiesFor('studio').map((x) => (x.study ? caseRow(x.study) : { p: x.project, facts: undefined }))

/**
 * Studio work for the shared Selected Work section. Tags are the project's deliverables or, for a case study, its
 * discipline and platform (as on the homepage showcase).
 */
const STUDIO_ITEMS: WorkItem[] = STUDIO_WORK.map(({ p, facts }, i) => {
  const fact = (k: string) => facts?.find(([key]) => key.startsWith(k))?.[1]
  const tags = facts ? [...new Set([...(fact('Discipline') ?? p.type).split(/,\s*/), ...(fact('Platform') ? [fact('Platform')!] : [])])] : (p.deliverables ?? [])
  return {
    key: p.slug,
    filters: p.categories,
    media: <Media image={p.image} sizes="(min-width: 1024px) 50vw, 100vw" />,
    card: {
      label: `Project ${String(i + 1).padStart(2, '0')} — ${[p.type, stageLabel(p.stage)].filter(Boolean).join(' · ')}`,
      title: p.title,
      description: p.summary ?? '',
      tags,
      href: p.href,
    },
  }
})

export function StudioPage() {
  return (
    <PageShell
      title="Aurel Studio — product, website and brand design"
      description="Aurel Studio designs digital products, websites, identities and experiences around the people who use them and the problems they need to solve."
      cta={{
        heading: 'Have something worth building?',
        subline: "Bring us the idea, the challenge, or even the question you're still trying to answer.",
        subject: 'Project enquiry — Aurel Studio',
      }}
    >
      <PageSections page="studio">
        <S id="hero">
          <DivisionHero
            division="studio"
            title="Good design makes complexity feel simple."
            copy="We shape digital products, identities, and experiences around the people who use them and the problems they need to solve."
            primary={{ label: "Let's solve it", href: '/start' }}
            secondary={{ label: 'Explore our work', href: '#selected-work' }}
            scope={['Product and UI/UX', 'Websites', 'Brand identity', 'Digital experiences', 'Visual design']}
            illustration={
              /* What is underneath a simple experience: research, structure, and the three things that carried through. */
              <StudioStack className="mx-auto aspect-[224/432] max-h-[360px] w-full max-sm:-mt-5 max-sm:-mb-3 sm:aspect-[384/432] sm:max-h-[560px] lg:max-h-none lg:w-[108%] lg:max-w-none" />
            }
          />
        </S>
        <S id="services">
          <section aria-labelledby="services-title" className="bg-surface">
            <div className={`${wrap} py-24 md:py-32 lg:py-40`}>
              <SectionHead
                label="What we do"
                id="services-title"
                title="Different kinds of work. One way of thinking."
                intro="Every project starts from the same place: the people it is for and the problem in front of them. What we make from there depends on what the problem needs."
              />
              <div className="mt-16 lg:mt-24">
                <FeatureIndex items={SERVICES} preview={() => <ServicesFilm />} />
              </div>
            </div>
          </section>
        </S>
        <S id="selected-work">
          <SelectedWork
            id="selected-work"
            name="Aurel Studio"
            accent={ACCENT}
            card={DIVISIONS.studio.card}
            panel={DIVISIONS.studio.panel}
            label="Selected work"
            title="The work, and the thinking inside it."
            intro="Each project began with a specific problem. Open a case study to see how the design answers it."
            filters={PORTFOLIO_FILTERS.studio}
            counts
            items={STUDIO_ITEMS}
          />
        </S>
        <S id="process">
          <ProcessNarrative
            label="How we think"
            title="Good work is mostly good decisions."
            intro="The visible part of design is the last step. These are the ones before it."
            steps={STEPS}
            accent={ACCENT}
          />
        </S>
        <S id="way-we-build">
          {/* Aurel / The way we build, and its closing AI statement: how the studio gets from an idea to a working product. */}
          <WayWeBuild />
        </S>
        <S id="closing">
          <section className="bg-surface pt-24 pb-24 md:pt-32 md:pb-32">
            <AurelQuote
              source="studio"
              lines={['Every design is shaped by what we put into it.', 'The exceptional ones are also shaped by', 'what we have the courage to leave out.']}
              attribution="Aurel Studio"
              quoteClassName="max-w-[44rem] text-[20px] font-medium tracking-[-0.01em] text-text-main sm:text-[24px] lg:text-[28px]"
              markStyle={{ color: ACCENT }}
            />
          </section>
        </S>
      </PageSections>
    </PageShell>
  )
}
