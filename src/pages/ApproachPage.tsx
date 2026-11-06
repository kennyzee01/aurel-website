import { ApproachArt } from '../components/ApproachArt'
import { AurelQuote } from '../components/AurelQuote'
import { Reveal } from '../components/CaseStudyKit'
import { Label, PageHero, PageShell, SectionHead, wrap } from '../components/PageKit'
import { BuildStages } from '../sections/WayWeBuild'
import { PageSections, S } from '../cms/Sections'

/**
 * How the work is shared between AI-assisted tools and people. Kept to what is true of the way of working:
 * no performance figures, no promised timelines.
 */
const SPLIT = [
  {
    label: 'Where AI helps',
    items: [
      'Exploring more directions early, before committing to one.',
      'Turning sketches and ideas into working prototypes sooner.',
      'Taking on repetitive build work, so attention goes where it matters.',
      'Trying variations quickly, so decisions are made with something real in hand.',
      'Speeding up the process: moving faster through exploration and execution, leaving more time for thoughtful decisions and creative work.',
    ],
  },
  {
    label: 'What people decide',
    items: [
      'The problem worth solving, the people who need it, and why it matters to them.',
      'The direction that makes the most sense, the opportunities worth pursuing, and the distractions worth leaving behind.',
      "Whether what we've created is clear, useful, intuitive, and ready to make a real difference.",
      'How to reach the right market, create lasting value, and build a business that grows.',
    ],
  },
]

export function ApproachPage() {
  return (
    <PageShell
      title="The way we build — Aurel Technologies"
      description="How Aurel uses AI to shorten the distance between an idea and something people can use, with human judgment guiding every decision."
      cta={{ heading: 'Have an idea worth testing?', subline: "Tell us what you're thinking about. We'll help you find the fastest honest way to find out if it works.", subject: 'Project enquiry — The way we build' }}
    >
      <PageSections page="approach">
        <S id="hero">
          <PageHero
            asideMotion="own"
            eyebrow="Aurel / The way we build"
            title="Better thinking guides the outcome."
            copy="We accelerate the journey from thinking to making. From exploring ideas and testing directions to building and refining products, we shorten the distance between your promising thought and something people can actually use."
            primary={{ label: "Let's solve it", href: '/start' }}
            secondary={{ label: 'See the work', href: '/works' }}
            compact
            aside={<ApproachArt className="mx-auto aspect-[416/364] w-full max-w-[560px] lg:max-w-none" />}
          />
        </S>
        <S id="stages">
          <section aria-labelledby="stages-title" className="bg-surface">
            <div className={`${wrap} py-24 md:py-32 lg:py-40`}>
              <SectionHead label="Think, make, refine" id="stages-title" title="From your promising thought to something people can use." intro="Three stages, in the same order every time. The tools change how quickly we move through the middle one, not the order of the three." />
              <div className="mt-16 md:mt-24">
                <BuildStages />
              </div>
            </div>
          </section>
        </S>
        <S id="split">
          <section aria-labelledby="split-title" className="bg-page">
            <div className={`${wrap} py-24 md:py-32 lg:py-40`}>
              <SectionHead
                label="Tools and judgment"
                id="split-title"
                title={
                  <>
                    <span className="text-text-sub-1">AI accelerates the process.</span> Our thinking shapes what we create.
                  </>
                }
              />
              <div className="mt-16 grid gap-4 md:gap-5 lg:mt-24 lg:grid-cols-2">
                {SPLIT.map((col, i) => (
                  <Reveal key={col.label} delay={i * 120} className={`rounded-[24px] p-7 sm:p-10 md:rounded-[32px] lg:p-12 ${i ? 'bg-deep text-white' : 'bg-card'}`}>
                    <Label light={i === 1}>{col.label}</Label>
                    <ul className="mt-8">
                      {col.items.map((it) => (
                        <li key={it} className={`border-t py-5 text-[18px] leading-[1.45] tracking-[-0.01em] md:text-[20px] ${i ? 'border-white/15 text-white/90' : 'border-fg/10'}`}>
                          {it}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                ))}
              </div>
            </div>
            <AurelQuote
              source="technologies"
              lines={['AI accelerates the process.', 'Better thinking guides the outcome.']}
              className="pb-24 md:pb-32"
              quoteClassName="max-w-[44rem] text-[20px] font-medium tracking-[-0.01em] text-text-main sm:text-[24px] lg:text-[28px]"
            />
          </section>
        </S>
      </PageSections>
    </PageShell>
  )
}
