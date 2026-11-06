import { useEffect, useRef, useState, type ComponentType, type CSSProperties, type RefObject } from 'react'
import { useBentoMotion } from '../components/useBentoMotion'
import { CompareSlider } from '../components/CompareSlider'
import { ArtMotion, BusinessArt, IdeaArt, ProductArt, SpaceArt, SystemArt } from '../components/WorkArt'
import { Words } from '../components/Motion'

const IMAGES = ['/assets/electrical-plan.png', '/assets/drawing-structure.png', '/assets/mobile-app.png', '/assets/drawing-phone-portrait.png']

/** True once every image has loaded and decoded, so nothing starts on a blank frame. */
function useImagesReady(srcs: string[]) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let dead = false
    Promise.all(
      srcs.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new Image()
            img.onload = () => (img.decode ? img.decode().catch(() => undefined).then(() => resolve()) : resolve())
            img.onerror = () => resolve() // a missing file must not block the section forever
            img.src = src
          }),
      ),
    ).then(() => !dead && setReady(true))
    return () => {
      dead = true
    }
  }, [srcs])
  return ready
}

/** True once the section is in view and, when it sits inside a pinned reveal, that reveal has fully landed. Latches. */
function useRevealed(ref: RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const overlay = el.closest<HTMLElement>('[data-reveal-overlay]')
    let inView = false
    let landed = !overlay || overlay.hasAttribute('data-revealed')
    const check = () => {
      if (!inView || !landed) return
      setOn(true)
      io.disconnect()
      mo?.disconnect()
    }
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting
      check()
    }, { threshold: 0.5 })
    const mo = overlay
      ? new MutationObserver(() => {
          landed = overlay.hasAttribute('data-revealed')
          check()
        })
      : undefined
    mo?.observe(overlay!, { attributes: true, attributeFilter: ['data-revealed'] })
    io.observe(el)
    return () => {
      io.disconnect()
      mo?.disconnect()
    }
  }, [ref])
  return on
}

/**
 * The page the star reveal grows into (see App); `#work` lands here. Both
 * comparison sliders (electrical, mobile app) play their introduction together, once, after the reveal has landed
 * and all four images are loaded.
 */
export function SketchesIntro() {
  const ref = useRef<HTMLElement>(null)
  const go = useRevealed(ref)
  const ready = useImagesReady(IMAGES)
  return (
    <section ref={ref} className="flex overflow-x-clip bg-surface py-16 md:py-24 xl:min-h-screen xl:items-center xl:justify-center xl:py-0">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center px-6 md:px-10">
        {/* Heights match: the landscape panel is three times as wide as the portrait one. */}
        <div className="grid w-full items-center gap-10 lg:grid-cols-[3fr_1fr]">
          <CompareSlider
            wireframe="/assets/drawing-structure.png"
            product="/assets/electrical-plan.png"
            width={1774}
            height={887}
            wireframeAlt="Hand-drawn electrical engineering concept"
            productAlt="Finished electrical floor plan"
            show={go && ready}
          />
          <CompareSlider
            wireframe="/assets/drawing-phone-portrait.png"
            product="/assets/mobile-app.png"
            width={1024}
            height={1536}
            wireframeAlt="Hand-drawn mobile app wireframe"
            productAlt="Finished mobile app design"
            show={go && ready}
            className="mx-auto max-w-[min(232px,62vw)] md:max-w-[340px] lg:max-w-none"
          />
        </div>
      </div>
    </section>
  )
}


type Card = {
  label: string
  Art: ComponentType
  /** Grid placement: 2 columns from md, 12 from lg. */
  span: string
  /** The illustration panel's shape on phones (from md the row sets the height). */
  aspect: string
  /** Panel height from md up. */
  height: string
}

/*
  Five cards, one asymmetric grid. From lg, three cards over two on a 12-column grid: 4 + 3 + 5, then 5 + 7. The
  second row's split never lines up with the first row's, so it reads as one composition rather than a table; the
  idea, the widest drawing, takes the widest card. On tablets the product keeps a full row and the other four pair
  up (the idea switches to its two-row drawing there). On phones, one column, each panel shaped to its drawing.
*/
const CARDS: Card[] = [
  { label: 'A product', Art: ProductArt, span: 'md:col-span-2 lg:col-span-4', aspect: 'aspect-[3/2]', height: 'md:h-[300px] xl:h-[340px]' },
  { label: 'A space', Art: SpaceArt, span: 'lg:col-span-3', aspect: 'aspect-[1/1]', height: 'md:h-[300px] xl:h-[340px]' },
  { label: 'A system', Art: SystemArt, span: 'lg:col-span-5', aspect: 'aspect-[4/3]', height: 'md:h-[300px] xl:h-[340px]' },
  { label: 'A business', Art: BusinessArt, span: 'lg:col-span-5', aspect: 'aspect-[4/3]', height: 'md:h-[300px] xl:h-[340px]' },
  { label: 'An Idea', Art: IdeaArt, span: 'lg:col-span-7', aspect: 'aspect-[1/1]', height: 'md:h-[300px] xl:h-[340px]' },
]

/** Entrance stagger between cards, in ms. */
const STAGGER = 110

function BentoCard({ card, index }: { card: Card; index: number }) {
  const { label, Art, span, aspect, height } = card
  return (
    <li className={`bento-card group/card relative flex flex-col overflow-hidden rounded-[20px] border border-fg/[0.08] bg-card md:rounded-[24px] ${span}`} style={{ '--d': `${150 + index * STAGGER}ms` } as CSSProperties}>
      <div className={`bento-panel relative isolate ${aspect} md:aspect-auto ${height}`}>
        <div className="bento-art absolute inset-0 p-4 sm:p-8 md:p-7 xl:p-8">
          <Art />
        </div>
      </div>
      <div className="flex items-baseline justify-between gap-4 border-t border-fg/[0.06] px-5 py-4 md:px-6 md:py-5">
        <h3 className="m-0 text-[19px] leading-[1.2] font-medium tracking-[-0.02em] text-text-main md:text-[20px]">{label}</h3>
        <span aria-hidden className="font-mono text-[11px] tracking-[0.14em] text-text-sub-1">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
    </li>
  )
}

/**
 * "You probably have something you've been thinking about": the five kinds of thing people bring to the studio, as an
 * illustrated bento, introduced by that line. Each card is a
 * drawing panel over a quiet label; the drawings are one collection, in the Studio hero's isometric language (see
 * WorkArt.tsx).
 */
export function Sketches() {
  const { ref, motion } = useBentoMotion()
  return (
    <section ref={ref} aria-labelledby="what-it-could-be" className="bento relative overflow-hidden bg-surface">
      <div className="relative z-10 mx-auto max-w-[1240px] px-4 pt-14 pb-32 sm:px-6 md:px-10 md:pt-20 md:pb-44 xl:px-0">
        <h2
          id="what-it-could-be"
          className="bento-head rv m-0 mx-auto w-full max-w-[656px] text-center text-balance text-[24px] leading-[1.2] font-medium tracking-[-0.02em] text-text-main sm:text-[28px] sm:tracking-[-0.56px]"
        >
          <Words start={0} step={45}>
            You probably have something you've been thinking about
          </Words>
        </h2>
        <ArtMotion value={motion}>
          <ol className="m-0 mt-10 grid list-none grid-cols-1 gap-3 p-0 md:mt-14 md:grid-cols-2 md:gap-4 lg:grid-cols-12 xl:gap-5">
            {CARDS.map((card, i) => (
              <BentoCard key={card.label} card={card} index={i} />
            ))}
          </ol>
        </ArtMotion>
      </div>
    </section>
  )
}
