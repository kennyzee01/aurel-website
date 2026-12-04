import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { Button } from '../components/Button'
import { useTheme } from '../theme'
import { HeroCursorField } from '../components/HeroCursorField'
import { Words } from '../components/Motion'
import { usePuzzleJoin } from '../components/usePuzzleJoin'
import { armGreeting } from '../greeting'

function Diamond() {
  return (
    <span aria-hidden className="flex size-[9.473px] shrink-0 items-center justify-center">
      <span className="size-[6.698px] rotate-45 bg-gradient-to-b from-[#8a8a8a] to-[#181818] dark:from-[#f0f0f0] dark:to-[#8b90a5]" />
    </span>
  )
}

/** The small diamond-framed label above the homepage headline; internal pages reuse it above theirs. */
export function HeroPill({ children, className = '', ...rest }: { children: ReactNode; className?: string; 'data-hero-protect'?: boolean }) {
  return (
    <p
      {...rest}
      className={`flex w-fit items-center gap-2 rounded-[70px] border border-fg/15 bg-gradient-to-r from-[rgba(255,255,255,0.61)] to-[rgba(153,153,153,0)] dark:from-white/[0.08] dark:to-transparent px-3 py-1.5 text-[12px] leading-[1.4] whitespace-nowrap text-text-sub-1 sm:gap-[10px] sm:px-4 sm:py-2 sm:text-[13px] xl:px-[18px] xl:py-[10px] xl:text-[14px] ${className}`}
    >
      <Diamond />
      {children}
      <Diamond />
    </p>
  )
}

// Hero buttons: 16px text, 18px × 24px padding, no shadow, no arrow. Equal widths via a two-column grid from 640px; stacked full width below.
const heroButton = 'w-full px-6 py-[18px] text-center'
const heroLabel = 'text-[16px]'

// The artwork is drawn twice, each copy clipped to one hand and strip (split at 865 of 1735px, in the gap
// between the pieces). --pz slides each half 30.5px of 1735 (1.758%) inward so the knob seats in the socket.
const artClass = 'absolute top-0 left-1/2 aspect-[2084/1088] w-(--hw) max-w-none -translate-x-1/2 rotate-180 object-cover'

/**
 * The hero flows at every width (no fixed-height stage), so the artwork always
 * scales with the viewport and the band ends where the illustration crop ends.
 */
export function Hero() {
  const pinRef = useRef<HTMLDivElement>(null)
  usePuzzleJoin(pinRef)
  // The spoken "Hi", once per page load, as the hero appears (see greeting.ts).
  useEffect(() => armGreeting(pinRef.current?.querySelector<HTMLElement>('#top') ?? null), [])
  // The artwork has a dark-mode variant: white strips with Aurel-blue arrows (same drawing, same size).
  const art = useTheme() === 'dark' ? '/assets/hero-hands-dark.png?v=3' : '/assets/hero-hands.png'

  return (
    <div ref={pinRef}>
      <section id="top" className="sticky top-(--pin-top) overflow-hidden bg-page">
        <div className="@container relative mx-auto w-full max-w-[1440px]">
          {/* Desktop cursor ripple and messages; sits above the background, below the content */}
          <HeroCursorField />

          <div className="relative z-10 flex flex-col items-center px-4 pt-8 text-center max-md:pb-4 sm:px-6 md:px-10 md:pt-14 xl:px-0 xl:pt-[86px]">
            <div className="hero-pop" style={{ '--d': '550ms' } as CSSProperties}>
              <HeroPill data-hero-protect>Design. Develop. Engineer. Deliver.</HeroPill>
            </div>

            {/* ~32px at 320 → 34px at 390 (as large as phones allow on three lines; 28px below 360px), then from 768px up
                scaled towards the Studio hero: 53px at 768 → 84px from ~1330. On desktop the 10.2em width keeps the three-line break.
                Set like the Studio and Engineering heroes (PageKit `text.title`): Geist semibold, -0.045em, 0.98 leading. */}
            <h1 data-hero-protect className="mt-5 w-full max-w-[901px] text-[clamp(1.875rem,1.358rem+3.146vw,3.875rem)] md:text-[clamp(3rem,0.75rem+5.4vw,5.25rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance text-text-main md:mt-6 xl:mt-[26px] xl:max-w-[10.2em] xl:text-wrap max-[359px]:text-[28px]">
              <Words start={80} step={50}>We solve problems through better thinking</Words>
            </h1>

            {/* 16px at every width, held to a comfortable measure */}
            <p data-hero-protect className="mt-4 w-full max-w-[34rem] text-[16px] leading-[1.5] text-pretty text-text-sub-1 xl:mt-[14px] xl:leading-[1.4]">
              <Words start={330} step={14}>The world has problems worth solving. We look deeper, challenge the obvious, and create better ways forward. Better thinking leads</Words>
            </p>

            <div data-hero-protect className="mt-7 grid w-full max-w-[400px] grid-cols-1 gap-3 sm:w-auto sm:max-w-none sm:grid-cols-2 sm:gap-5 md:mt-8 xl:mt-[39px] xl:gap-[27px]">
              <div className="hero-pop" style={{ '--d': '800ms' } as CSSProperties}>
                <Button href="/start" label="Let's solve it" variant="dark" flat borderClassName="border-fg" className={heroButton} labelClassName={heroLabel} arrow={false} />
              </div>
              <div className="hero-pop" style={{ '--d': '880ms' } as CSSProperties}>
                <Button href="/works" label="Explore our works" flat borderClassName="border-fg/30" className={heroButton} labelClassName={heroLabel} arrow={false} />
              </div>
            </div>

          </div>

          {/*
            Two hands joining puzzle pieces (not on phones: there the gallery follows the buttons directly).
            --hw is the artwork width relative to
            the hero: 144.72% matches Figma (2084px at 1440). Phones use a closer
            crop so the hands and the join read at a useful size.
            The box shows the artwork's top 36.23% (its lower part is cropped, as in
            Figma) and tucks under the buttons by 13.05%, where the art is transparent.
            --art-extra uncrops a little more arm on screens taller than the hero (see usePuzzleJoin).
          */}
          <div
            aria-hidden
            className="pointer-events-none relative mt-[calc(var(--hw)*-0.1305)] max-md:hidden h-[calc(var(--hw)*0.3623+var(--art-extra,0px))] overflow-y-clip [--hw:205cqw] sm:[--hw:175cqw] lg:[--hw:144.72cqw] min-[1440px]:mt-[-272px] min-[1440px]:h-[calc(755px+var(--art-extra,0px))] min-[1440px]:[--hw:2084px]"
          >
            {/* The wrapper takes the entrance, so the images keep their own scroll-driven transform. */}
            <div className="hero-art-in absolute inset-0" style={{ '--d': '650ms' } as CSSProperties}>
              <img
                alt=""
                data-hero-art
                src={art}
                className={artClass}
                style={{ clipPath: 'inset(0 50.144% 0 0)', transform: 'translateX(calc(var(--pz, 0) * 1.758%))' }}
              />
              <img
                alt=""
                src={art}
                className={artClass}
                style={{ clipPath: 'inset(0 0 0 49.856%)', transform: 'translateX(calc(var(--pz, 0) * -1.758%))' }}
              />
            </div>
          </div>
        </div>
      </section>
      {/* Scroll room for the hold while the joined puzzle stays pinned */}
      <div aria-hidden className="h-(--pin-space)" />
    </div>
  )
}
