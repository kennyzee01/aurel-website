import { useEffect, useRef, useState } from 'react'
import { AurelMark } from '../components/AurelMark'
import { ScaledArt } from '../components/ScaledArt'
import { Section } from '../components/Section'
import { INTRO_CARDS, type IntroCard } from '../content/introCards'

const TAGLINE = 'We design what people experience'

type DivisionIntroProps = {
  id: string
  /** Whose work the drifting cards show. */
  division: keyof typeof INTRO_CARDS
  title: string
  /** Small line under the division title; both divisions share the same one by default. */
  tagline?: string
}

/** Geometry of one arc, in design px. Cards ride an ellipse; angle grows linearly with distance from the centre. */
type ArcSpec = {
  /** Design-space width and the arc's vertical centre / radius. */
  w: number
  cy: number
  ry: number
  /** Degrees of arc per px away from the centre, and the angle cap. */
  k: number
  maxAngle: number
  /** Centre-to-centre spacing between cards and drift speed (px / s). */
  gap: number
  speed: number
  /** Base card sizes, cycled. */
  sizes: Array<[number, number]>
}

// Wide arc (laptop and up): the mark and tagline sit low in the middle, the arc rises above them.
const WIDE: ArcSpec = {
  w: 1440,
  cy: 620,
  ry: 400,
  k: 0.14,
  maxAngle: 90,
  gap: 235,
  speed: 36,
  sizes: [[184, 232], [176, 226], [196, 246], [180, 228], [190, 238]],
}
// Narrow arc (tablet and phone): tighter, smaller cards so the curve still reads at 390px.
const NARROW: ArcSpec = {
  w: 700,
  cy: 370,
  ry: 270,
  k: 0.23,
  maxAngle: 90,
  gap: 185,
  speed: 30,
  sizes: [[140, 176], [150, 188], [136, 172], [146, 182]],
}

// Per-card variation that travels with the card: [height offset, extra tilt]. Keeps the arc from looking mechanical.
const JITTER: Array<[number, number]> = [[8, -3], [-6, 2], [0, 0], [-4, 3], [10, -2], [3, 4], [-8, -1]]

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
// Cards fade out at the very edges; the strips add a blur that is strongest at the edge and gone well inside.
const EDGE_MASK = 'linear-gradient(to right, transparent, #000 9%, #000 91%, transparent)'
const blurStrip = (side: 'left' | 'right') => ({
  maskImage: `linear-gradient(to ${side === 'left' ? 'right' : 'left'}, #000, transparent)`,
  WebkitMaskImage: `linear-gradient(to ${side === 'left' ? 'right' : 'left'}, #000, transparent)`,
})

/**
 * Which image card `i` shows. The list repeats in order; the last card sits next to the first where the loop wraps,
 * so if it would repeat the first image it takes one from the middle of the list instead.
 */
const cardIndex = (i: number, count: number, n: number) => (n > 2 && i === count - 1 && i % n === 0 ? Math.floor(n / 2) : i % n)

/** One card's picture, filling the card. */
function CardImage({ card }: { card: IntroCard }) {
  const contain = card.fit === 'contain'
  return (
    <>
      <img
        src={card.src}
        alt=""
        draggable={false}
        decoding="async"
        className={`size-full max-w-none ${contain ? 'object-contain p-[7%]' : 'object-cover'}`}
        style={{ objectPosition: card.position ?? '50% 50%', background: card.bg }}
      />
      {card.edge && <span className="pointer-events-none absolute inset-0 rounded-[inherit] border border-fg/10" />}
    </>
  )
}

/**
 * Cards drifting left to right along a fixed arc, looping forever. Position along the arc sets each card's
 * height and tilt, so the curve holds while they move; cards wrap around off-screen, so there is no seam.
 * Speed is constant. The layer is full-bleed (viewport wide), with design-space geometry scaled to match the mark's art box.
 */
function ArcCarousel({ spec, boxRef, cards }: { spec: ArcSpec; boxRef: React.RefObject<HTMLDivElement | null>; cards: IntroCard[] }) {
  const layerRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<Array<HTMLDivElement | null>>([])
  const [count, setCount] = useState(8)
  const [scale, setScale] = useState(1)

  // Scale (as the mark's art does) and enough cards that the wrap-around always happens off-screen.
  useEffect(() => {
    const box = boxRef.current
    const layer = layerRef.current
    if (!box || !layer) return
    const update = () => {
      const s = Math.min(1, box.clientWidth / spec.w)
      setScale(s)
      const half = layer.clientWidth / (2 * s) + 150
      setCount(Math.max(5, Math.ceil((2 * half) / spec.gap)))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(box)
    ro.observe(layer)
    return () => ro.disconnect()
  }, [boxRef, spec])

  useEffect(() => {
    const period = count * spec.gap
    const place = (offset: number) => {
      cardRefs.current.forEach((el, i) => {
        if (!el) return
        const [w, h] = spec.sizes[i % spec.sizes.length]
        const [dy, tilt] = JITTER[i % JITTER.length]
        const dx = ((((i * spec.gap + offset) % period) + period) % period) - period / 2
        const angle = clamp(dx * spec.k, -spec.maxAngle, spec.maxAngle)
        const x = spec.w / 2 + dx
        const y = spec.cy - spec.ry * Math.cos((angle * Math.PI) / 180) + dy
        const rot = clamp(angle * 0.68, -68, 68) + tilt
        el.style.transform = `translate(${(x - w / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`
      })
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let offset = 0
    let last = 0
    let raf = 0

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      offset += spec.speed * dt // constant speed: nothing (including the pointer) changes it
      place(offset)
      raf = requestAnimationFrame(frame)
    }

    const run = () => {
      cancelAnimationFrame(raf)
      place(offset)
      if (reduced.matches) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
    run()
    reduced.addEventListener('change', run)

    return () => {
      cancelAnimationFrame(raf)
      reduced.removeEventListener('change', run)
    }
  }, [count, spec])

  return (
    <div ref={layerRef} aria-hidden className="absolute top-0 -bottom-48 left-1/2 w-screen -translate-x-1/2" style={{ maskImage: EDGE_MASK, WebkitMaskImage: EDGE_MASK }}>
      <div className="absolute top-0 left-1/2 origin-top" style={{ width: spec.w, height: 0, transform: `translateX(-50%) scale(${scale})` }}>
        {Array.from({ length: count }, (_, i) => {
          const [w, h] = spec.sizes[i % spec.sizes.length]
          return (
            <div key={i} ref={(el) => void (cardRefs.current[i] = el)} className="absolute top-0 left-0 overflow-hidden rounded-[14px] will-change-transform" style={{ width: w, height: h }}>
              <CardImage card={cards[cardIndex(i, count, cards.length)]} />
            </div>
          )
        })}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[16%] backdrop-blur-[6px]" style={blurStrip('left')} />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-[16%] backdrop-blur-[6px]" style={blurStrip('right')} />
    </div>
  )
}

// The mark is shown small, as a signature: 120 × 110 keeps the original 262.337 : 241.001 proportions.
const MARK_W = 120
const MARK_H = (MARK_W * 241.001) / 262.337

/**
 * Division intro: project cards drift along an arc over a small "A" mark, with the division name and tagline beneath it.
 */
export function DivisionIntro({ id, division, title, tagline = TAGLINE }: DivisionIntroProps) {
  const cards = INTRO_CARDS[division]
  const wideRef = useRef<HTMLDivElement>(null)
  const narrowRef = useRef<HTMLDivElement>(null)

  return (
    <Section id={id} height={820} className="bg-surface">
      {/* Laptop and desktop */}
      <div ref={wideRef} className="relative mx-auto mt-10 hidden w-[calc(100%-80px)] max-w-[1440px] lg:block xl:absolute xl:top-0 xl:left-0 xl:mt-0 xl:w-[1440px] xl:max-w-none">
        <ScaledArt width={1440} height={640} className="xl:overflow-visible">
          <AurelMark width={MARK_W} height={MARK_H} className="absolute" style={{ left: 720 - MARK_W / 2, top: 500 }} />
        </ScaledArt>
        <ArcCarousel spec={WIDE} boxRef={wideRef} cards={cards} />
      </div>

      {/* Tablet and phone */}
      <div ref={narrowRef} className="relative mx-auto mt-10 w-[calc(100%-32px)] max-w-[700px] md:mt-14 lg:hidden">
        <ScaledArt width={700} height={470}>
          <AurelMark width={MARK_W} height={MARK_H} className="absolute" style={{ left: 350 - MARK_W / 2, top: 330 }} />
        </ScaledArt>
        <ArcCarousel spec={NARROW} boxRef={narrowRef} cards={cards} />
      </div>

      <div className="relative z-10 flex flex-col items-center px-4 pt-4 pb-16 text-center md:pb-20 xl:absolute xl:top-[626px] xl:left-1/2 xl:p-0 xl:-translate-x-1/2">
        <h2 className="font-display text-[15px] leading-[1.2] tracking-[0.22em] whitespace-nowrap text-logo-navy uppercase">{title}</h2>
        {tagline && <p className="mt-2 text-[12px] leading-[1.5] tracking-[0.02em] whitespace-nowrap text-text-sub-1">{tagline}</p>}
      </div>
    </Section>
  )
}
