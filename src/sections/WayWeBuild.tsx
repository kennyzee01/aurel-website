import type { ComponentType, CSSProperties } from 'react'
import { MakeArt, RefineArt, ThinkArt } from '../components/BuildArt'
import { Button } from '../components/Button'
import { Reveal } from '../components/CaseStudyKit'
import { SectionHead, text, wrap } from '../components/PageKit'
import { useBentoMotion } from '../components/useBentoMotion'
import { ArtMotion } from '../components/WorkArt'

type Stage = {
  n: string
  name: string
  text: string
  Art: ComponentType
  /** Grid placement: 2 columns from md, 12 from lg. */
  span: string
  /** The card's own layout: Refine lies on its side from lg, its text beside the drawing. */
  layout: string
  /** The illustration panel: its shape on phones, its height from md up. */
  panel: string
}

/**
 * The three stages of how Aurel builds, as a bento in the same visual language as the homepage's "What it could be"
 * (Sketches.tsx). Drawings in BuildArt.tsx.
 *
 * From lg, on a 12-column grid: Think (5) beside Make (7), the widest of the first row, since making is where the
 * tools change the pace; then Refine across the full width, its text beside the drawing, closing on the result. On
 * tablets, Think and Make pair up and Refine keeps a full row. On phones, one column in order.
 */
const STAGES: Stage[] = [
  {
    n: '01',
    name: 'Think',
    text: 'Start with the problem, the question, or the opportunity worth exploring.',
    Art: ThinkArt,
    span: 'lg:col-span-5',
    layout: 'flex-col',
    panel: 'aspect-[4/3] md:aspect-auto md:h-[300px] xl:h-[360px]',
  },
  {
    n: '02',
    name: 'Make',
    text: 'Explore concepts, prototype ideas, and develop working products more efficiently.',
    Art: MakeArt,
    span: 'lg:col-span-7',
    layout: 'flex-col',
    panel: 'aspect-[4/3] md:aspect-auto md:h-[300px] xl:h-[360px]',
  },
  {
    n: '03',
    name: 'Refine',
    text: 'Evaluate, test, and improve the result through human judgment and deliberate design decisions.',
    Art: RefineArt,
    span: 'md:col-span-2 lg:col-span-12',
    layout: 'flex-col lg:flex-row',
    panel: 'aspect-[1/1] sm:aspect-[4/3] md:aspect-auto md:h-[340px] lg:h-[380px] lg:flex-1 xl:h-[420px]',
  },
]

/** Entrance stagger between cards, in ms (as in the homepage bento). */
const STAGGER = 110

function StageCard({ stage, index }: { stage: Stage; index: number }) {
  const { n, name, text: copy, Art, span, layout, panel } = stage
  const side = layout.includes('lg:flex-row')
  return (
    <li className={`bento-card group/card relative flex overflow-hidden rounded-[20px] border border-fg/[0.08] bg-card md:rounded-[24px] ${layout} ${span}`} style={{ '--d': `${150 + index * STAGGER}ms` } as CSSProperties}>
      <div className={`bento-panel relative isolate ${panel}`}>
        <div className="bento-art absolute inset-0 p-5 sm:p-8 md:p-7 xl:p-9">
          <Art />
        </div>
      </div>
      <div className={`border-t border-fg/[0.06] px-5 pt-4 pb-5 md:px-6 md:pt-5 md:pb-6 ${side ? 'lg:flex lg:w-[32%] lg:flex-col lg:justify-between lg:border-t-0 lg:border-l lg:p-9 xl:p-10' : ''}`}>
        <div className={`flex items-baseline justify-between gap-4 ${side ? 'lg:flex-1 lg:flex-col lg:justify-between' : ''}`}>
          <h3 className={`m-0 text-[19px] leading-[1.2] font-medium tracking-[-0.02em] text-text-main md:text-[20px] ${side ? 'lg:order-last lg:text-[24px]' : ''}`}>{name}</h3>
          <span aria-hidden className="font-mono text-[11px] tracking-[0.14em] text-text-sub-1">
            {n}
          </span>
        </div>
        <p className={`mt-2 max-w-[44ch] ${text.small} ${side ? 'lg:mt-3' : ''}`}>{copy}</p>
      </div>
    </li>
  )
}

/**
 * Think, make, refine: three illustrated cards. They enter once, staggered, as they come on screen; the drawings'
 * small loops run only while the bento is on screen; with reduced motion everything is simply shown, still.
 */
export function BuildStages() {
  const { ref, motion } = useBentoMotion<HTMLDivElement>()
  return (
    <div ref={ref} className="bento">
      <ArtMotion value={motion}>
        <ol className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2 md:gap-4 lg:grid-cols-12 xl:gap-5">
          {STAGES.map((s, i) => (
            <StageCard key={s.n} stage={s} index={i} />
          ))}
        </ol>
      </ArtMotion>
    </div>
  )
}

/** Aurel Studio page section: how Aurel uses AI between an idea and a working product. Leads to /approach. */
export function WayWeBuild() {
  return (
    <section id="way-we-build" aria-labelledby="build-title" className="bg-page">
      <div className={`${wrap} py-24 md:py-32 lg:py-40`}>
        <SectionHead
          align="center"
          label="Aurel / The way we build"
          id="build-title"
          title="Less time between an idea and what's possible."
          intro="We accelerate the journey from thinking to making. From exploring ideas and testing directions to building and refining products, we shorten the distance between your promising thought and something people can actually use."
        />

        <div className="mt-16 md:mt-24">
          <BuildStages />
        </div>

        <Reveal className="mt-20 flex flex-col items-center border-t border-fg/10 pt-16 text-center md:mt-28 md:pt-20">
          <p className="max-w-[20ch] text-[clamp(1.75rem,1.2rem+2.2vw,3.25rem)] leading-[1.1] font-semibold tracking-[-0.04em] text-balance">
            <span className="text-text-sub-1">AI accelerates the process.</span> Our thinking shapes what we create.
          </p>
          <Button href="/approach" label="Explore our approach" flat borderClassName="border-fg/30" arrow={false} className="mt-10 px-6 py-[18px]" labelClassName="text-[16px]" />
        </Reveal>
      </div>
    </section>
  )
}
