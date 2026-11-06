import { useState } from 'react'
import { AurelQuote } from '../components/AurelQuote'
import { NoProjectsYet, PageHero, PageShell, PillTabs, wrap } from '../components/PageKit'
import { WorksArt } from '../components/WorksArt'
import { WorksGallery } from '../components/WorksArchive'
import { DISCIPLINES, type Discipline } from '../content/projects'
import { WORKS } from '../content/works'
import { PageSections, S } from '../cms/Sections'

const DIVISIONS: Discipline[] = ['studio', 'engineering']

/**
 * The Works archive (/works): individual pieces and small collections published without a case study, filtered by
 * division. The content lives in content/works.ts; case studies stay on their own pages.
 */
export function WorksPage() {
  const [division, setDivision] = useState<Discipline>('studio')
  const shown = WORKS.filter((w) => w.division === division)
  const options = DIVISIONS.map((key) => ({
    value: key,
    label: (
      <span className="inline-flex items-center gap-2">
        <span aria-hidden className="size-1.5 rounded-full" style={{ background: DISCIPLINES[key].accent }} />
        {/* "Aurel" is dropped on phones so both options fit. */}
        <span>
          <span className="max-sm:hidden">Aurel </span>
          {key === 'studio' ? 'Studio' : 'Engineering'}
        </span>
      </span>
    ),
    count: WORKS.filter((w) => w.division === key).length,
  }))

  return (
    <PageShell
      title="Works — Aurel Technologies"
      description="Selected work from Aurel Studio and Aurel Engineering: product and website design, brand, and electrical design."
      cta={{ heading: 'Have a problem in mind?', subject: 'Project enquiry — via Works' }}
    >
      <PageSections page="works">
        <S id="hero">
          <PageHero
            eyebrow="Selected work · Aurel Studio & Aurel Engineering"
            title="Ideas, made tangible."
            copy="A closer look at the ideas, designs, and systems we're working to bring to life."
            primary={{ label: 'Browse the work', href: '#projects' }}
            secondary={{ label: "Let's solve it", href: '/start' }}
            aside={<WorksArt className="mx-auto aspect-[356/241] w-full max-w-[560px] lg:-mr-[6%] lg:w-[112%] lg:max-w-none" />}
            compact
          />
        </S>
        <S id="archive">
          <section id="projects" aria-label="Works archive" className="bg-page">
            <div className={`${wrap} pb-28 md:pb-36`}>
              {/* Sticks under the floating header while the work scrolls past. */}
              <div className="sticky top-20 z-20 mb-12 flex justify-center md:top-24 md:mb-16">
                <div className="max-w-full rounded-full shadow-[0_1px_2px_rgba(0,0,16,0.04),0_12px_32px_-18px_rgba(0,0,16,0.25)]">
                  <PillTabs label="Show work from" controls="works-grid" options={options} value={division} onChange={(v) => setDivision(v as Discipline)} />
                </div>
              </div>
              <p aria-live="polite" className="sr-only">
                Showing {shown.length} {shown.length === 1 ? 'work' : 'works'} from {DISCIPLINES[division].name}
              </p>
              {/* Re-keyed on the division so the new set settles in. */}
              <div id="works-grid" role="tabpanel" key={division}>
                {shown.length === 0 ? <NoProjectsYet what={division} /> : <WorksGallery works={shown} />}
              </div>
            </div>
            <AurelQuote
              source="works"
              lines={['The work teaches you', 'what the idea was really about.']}
              attribution="Aurel Technologies"
              className="pb-24 md:pb-32"
              quoteClassName="max-w-[44rem] text-[20px] font-medium tracking-[-0.01em] text-text-main sm:text-[24px] lg:text-[28px]"
            />
          </section>
        </S>
      </PageSections>
    </PageShell>
  )
}
