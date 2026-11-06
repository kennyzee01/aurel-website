import { AboutArt } from '../components/AboutArt'
import { AurelMark } from '../components/AurelMark'
import { Reveal } from '../components/CaseStudyKit'
import { AurelQuote } from '../components/AurelQuote'
import { EngineeringReading, StudioReading } from '../components/DisciplineArt'
import { Label, PageHero, PageShell, SectionHead, text, wrap } from '../components/PageKit'
import { ScaledArt } from '../components/ScaledArt'
import { DISCIPLINES } from '../content/projects'
import { AurelWindow } from '../sections/Intro'
import { Statement } from '../sections/Statement'
import { BeliefArt } from '../components/BeliefArt'
import { PageSections, S } from '../cms/Sections'

/** The founder story's running text. */
const STORY = 'text-[18px] leading-[1.7] text-pretty text-text-sub-1 md:text-[19px]'
/** The story's two highlights (the realisation, and the closing philosophy): a navy rule beside larger type. */
const HIGHLIGHT = 'border-l-2 border-navy pl-5 text-[22px] leading-[1.4] font-medium tracking-[-0.02em] text-pretty text-text-main md:pl-7 md:text-[26px]'

const BELIEFS = ["We don't believe in building for the sake of building.", 'We believe in understanding deeply, thinking critically, and creating things that matter.']

const DIVISIONS = [
  {
    key: 'studio' as const,
    focus: 'The products, interfaces, identities and experiences people interact with.',
    /** Exactly the services in the Studio page's "What we do" (StudioPage.tsx, SERVICES). Keep the two in step. */
    covers: ['Product Design', 'Website Design', 'Digital Product Development', 'Brand Identity', 'Motion & Video'],
    Art: StudioReading,
    /** The drawing panel's wash: the division's colour, barely there. */
    wash: 'var(--wash-studio)',
  },
  {
    key: 'engineering' as const,
    focus: 'The systems, technical planning and electrical designs that help things work as intended.',
    covers: ['Electrical Design', 'Building Layouts', 'Lighting and Power', 'Load Calculation', 'Technical Drawings'],
    Art: EngineeringReading,
    wash: 'var(--wash-eng)',
  },
]

const PRINCIPLES = [
  { title: 'Understand before solving.', text: 'We spend time on the problem before we spend it on the answer.' },
  { title: 'Think beyond the obvious.', text: 'The first idea is a starting point, not a conclusion.' },
  { title: 'Make deliberate decisions.', text: 'Every choice should have a reason we can explain.' },
  { title: 'Care about the details.', text: 'Small things decide whether something works, on a screen or on a drawing.' },
  { title: 'Design for real-world use.', text: 'What we make has to hold up when people rely on it, not just look right when it is presented.' },
]

export function AboutPage() {
  return (
    <PageShell
      title="About Aurel Technologies"
      description="Aurel Technologies brings design, engineering and thoughtful problem-solving together, through Aurel Studio and Aurel Engineering."
      cta={{ heading: 'Every good outcome starts somewhere.', subject: 'Enquiry — Aurel Technologies' }}
    >
      <PageSections page="about">
        <S id="hero">
          {/* 01 — Philosophy */}
          <PageHero
            asideMotion="own"
            eyebrow="About Aurel Technologies"
            title="Better questions lead to better outcomes."
            copy={
              <p className="text-[16px] md:text-[17px]">
                Aurel Technologies is home to two practices, <span className="text-text-main">Aurel Studio</span> and <span className="text-text-main">Aurel Engineering</span>, held together by one way
                of thinking.
              </p>
            }
            primary={{ label: "Let's solve it", href: '/start' }}
            secondary={{ label: 'See the work', href: '/works' }}
            aside={<AboutArt className="mx-auto aspect-[284/226] w-full max-w-[560px] lg:-mr-[4%] lg:w-[108%] lg:max-w-none" />}
            className="bg-tint"
          />
        </S>
        <S id="why">
          {/* 02 — Why Aurel exists: the founder's story, read in order: design, curiosity, engineering, the realisation,
              the problem with speed, and why Aurel had to exist. The approved text is kept word for word. */}
          <section aria-labelledby="why-title" className="overflow-clip bg-tint">
            <div className={`${wrap} grid gap-14 pt-24 md:pt-32 lg:grid-cols-12 lg:gap-x-10`}>
              {/* From lg the heading and the window stay with the reader while the story scrolls past. */}
              <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
                <Reveal>
                  <Label>Why Aurel exists</Label>
                  <h2 id="why-title" className={`mt-8 max-w-[13em] ${text.h2}`}>
                    I never saw design and engineering as separate.
                  </h2>
                </Reveal>
                <Reveal delay={160} className="mt-10 hidden lg:block">
                  <ScaledArt width={660.937} height={525} className="max-w-[380px]">
                    <AurelWindow />
                  </ScaledArt>
                </Reveal>
              </div>

              <div className="max-w-[38rem] lg:col-span-6 lg:col-start-7 lg:pt-[3.25rem]">
                {/* Where it started, and where curiosity led. */}
                <Reveal as="p" className={STORY}>
                  At eight, I discovered CorelDRAW on an abandoned computer. I spent hours creating things, simply because I loved it. I didn't know it then, but{' '}
                  <span className="text-text-main">design was becoming part of who I was.</span>
                </Reveal>
                <Reveal as="p" delay={80} className={`mt-6 md:mt-7 ${STORY}`}>
                  Growing up, my curiosity shifted towards understanding how things worked. That curiosity led me to study <span className="text-text-main">Electrical Engineering</span>, graduate, and
                  become inducted into the Nigerian Society of Engineers.
                </Reveal>

                {/* The realisation: the hinge of the story. */}
                <Reveal as="p" className={`mt-12 md:mt-14 ${HIGHLIGHT}`}>
                  Somewhere along the way, I realised something: design shapes how people experience things, while engineering makes those experiences possible.
                </Reveal>

                {/* The problem. */}
                <Reveal as="p" className={`mt-12 md:mt-14 ${STORY}`}>
                  I also saw an industry increasingly focused on delivering quickly, sometimes at the expense of understanding the real problem.
                </Reveal>

                {/* The answer, set apart. */}
                <Reveal className="mt-14 border-t border-fg/10 pt-10 md:mt-16 md:pt-12">
                  <p className="text-[clamp(1.875rem,1.4rem+1.9vw,3rem)] leading-[1.05] font-semibold tracking-[-0.04em] text-navy">That is why Aurel exists.</p>
                </Reveal>

                {/* The philosophy it rests on. */}
                <Reveal as="p" delay={80} className={`mt-8 md:mt-10 ${STORY}`}>
                  Because the difference is rarely effort. It's whether someone stopped to understand what the problem really was.
                </Reveal>
                <Reveal as="p" delay={140} className={`mt-8 md:mt-10 ${HIGHLIGHT}`}>
                  Aurel exists to bring thoughtful design and sound engineering together, and carry that thinking all the way through to the finished work.
                </Reveal>
              </div>

              {/* On tablets the window closes the story rather than interrupting it. On phones the story leads straight into
                  the statement below, with no window between them. */}
              <Reveal delay={120} className="hidden md:block lg:hidden">
                <ScaledArt width={660.937} height={525} className="mx-auto max-w-[480px]">
                  <AurelWindow />
                </ScaledArt>
              </Reveal>
            </div>
          </section>
        </S>
        <S id="statement">
          <Statement
            lines={BELIEFS}
            label="What we believe"
            underline="creating things that matter."
            between={
              <Reveal>
                <BeliefArt className="mx-auto max-w-[340px]" />
              </Reveal>
            }
          />
        </S>
        <S id="disciplines">
          {/* 03 — Two disciplines */}
          <section aria-labelledby="disciplines-title" className="bg-surface">
            <div className={`${wrap} py-24 md:py-32 lg:py-40`}>
              <SectionHead
                align="center"
                label="Two disciplines, one philosophy"
                id="disciplines-title"
                title="What people use, and what makes it work."
                intro="Studio and Engineering look at problems from different sides. They share the same habits: understand first, decide deliberately, and get the details right."
              />
              {/* A matched pair: the same drawing on each card, one plan read two ways (see DisciplineArt.tsx). */}
              <div className="mt-16 grid gap-4 md:mt-20 md:grid-cols-2 md:gap-5 lg:mt-24">
                {DIVISIONS.map(({ key, focus, covers, Art, wash }, i) => {
                  const d = DISCIPLINES[key]
                  return (
                    <Reveal key={key} delay={i * 120} className="flex">
                      <a
                        href={d.href}
                        className="dc-card group flex w-full flex-col overflow-hidden rounded-[24px] border border-fg/[0.08] bg-card transition-colors duration-500 hover:border-fg/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo"
                      >
                        <div className="bento-panel relative isolate aspect-[4/3] border-b border-fg/[0.06] md:aspect-[5/4] lg:aspect-[16/11]" style={{ backgroundColor: wash }}>
                          <span aria-hidden className="absolute top-5 left-5 z-10 h-[3px] w-8 rounded-full md:top-6 md:left-7" style={{ background: d.accent }} />
                          <div className="absolute inset-0 px-6 pt-12 pb-6 sm:px-10 md:px-8 lg:px-12 lg:pt-14">
                            <Art />
                          </div>
                        </div>
                        <div className="flex flex-1 flex-col p-7 sm:p-9 lg:p-10">
                          <div className="flex items-center gap-3">
                            <AurelMark width={26} height={24} color="var(--c-fg)" />
                            <span className="font-mono text-[13px] leading-none font-medium tracking-[0.18em] uppercase">{d.name}</span>
                          </div>
                          <p className="mt-7 max-w-[24ch] text-[clamp(1.45rem,1.15rem+1vw,2rem)] leading-[1.15] font-medium tracking-[-0.03em] text-pretty">{focus}</p>
                          <ul className="mt-6 flex list-none flex-wrap gap-2 p-0">
                            {covers.map((c) => (
                              <li key={c} className="rounded-full border border-fg/10 px-3.5 py-1.5 font-sans text-[12px] leading-none font-medium whitespace-nowrap text-text-sub-1">
                                {c}
                              </li>
                            ))}
                          </ul>
                          <div className="mt-auto pt-10">
                            <span className="inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-deep px-6 text-[15px] font-medium text-white">
                              Visit {d.name}
                              <img alt="" src="/assets/arrow-white.svg" className="size-4 transition-transform group-hover:translate-x-1" />
                            </span>
                          </div>
                        </div>
                      </a>
                    </Reveal>
                  )
                })}
              </div>
            </div>
          </section>
        </S>
        <S id="principles">
          {/* 04 — Principles */}
          <section aria-labelledby="principles-title" className="bg-page">
            <div className={`${wrap} grid gap-14 py-24 md:py-32 lg:grid-cols-12 lg:gap-x-10 lg:py-40`}>
              <div className="lg:col-span-4">
                <Reveal className="lg:sticky lg:top-32">
                  <Label>How we approach problems</Label>
                  <h2 id="principles-title" className={`mt-8 ${text.h2}`}>
                    Five habits behind every project.
                  </h2>
                </Reveal>
              </div>
              <ol className="border-b border-fg/10 lg:col-span-8">
                {PRINCIPLES.map((p, i) => (
                  <Reveal as="li" key={p.title} delay={i * 60} className="group grid gap-3 border-t border-fg/10 py-8 md:grid-cols-[4.5rem_1fr_1fr] md:gap-8 md:py-10">
                    <span className="font-mono text-[11px] tracking-[0.12em] text-text-sub-2 md:pt-3">{String(i + 1).padStart(2, '0')}</span>
                    <h3 className={`${text.h3} transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] md:group-hover:translate-x-1.5`}>{p.title}</h3>
                    <p className={`${text.small} md:pt-2`}>{p.text}</p>
                  </Reveal>
                ))}
              </ol>
            </div>
            <AurelQuote
              source="about"
              lines={['Curiosity is where', 'every good decision starts.']}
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
