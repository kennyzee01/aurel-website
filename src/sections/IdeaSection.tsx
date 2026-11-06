import type { CSSProperties } from 'react'
import { Blob } from '../components/Blob'
import { ScaledArt } from '../components/ScaledArt'
import { Section } from '../components/Section'

type IdeaSectionProps = {
  text: string
  /** Horizontal offset of the card stack (Figma: 1 or -65). */
  stackLeft: number
  /** Which side of the two-dot indicator is active. */
  active: 'left' | 'right'
  /** Small per-frame differences copied from Figma. */
  variant: 'first' | 'second'
}

const CARD_COUNT = 7

type IndicatorLineProps = { side: 'left' | 'right'; active: boolean; desktopLeft: number }

/** One half of the two-dot indicator. Flows in a row on small screens, Figma position at xl. */
function IndicatorLine({ side, active, desktopLeft }: IndicatorLineProps) {
  return (
    <div
      className="relative flex h-[20.917px] w-[min(239.087px,38vw)] items-center justify-center xl:absolute xl:top-[454.54px] xl:left-(--l) xl:w-[239.087px]"
      style={{ '--l': `${desktopLeft}px` } as CSSProperties}
    >
      <div className="relative h-0 w-full flex-none" style={{ transform: side === 'left' ? 'rotate(175deg) scaleY(-1)' : 'rotate(5deg)' }}>
        <div className="absolute inset-[-8px_-3.33%_-8px_-0.63%]">
          <img alt="" src={active ? '/assets/line-navy.svg' : '/assets/line-muted.svg'} className="block size-full max-w-none" />
        </div>
      </div>
    </div>
  )
}

/** Diagonal stack of skewed photo cards with a statement beside (desktop) or below (mobile). */
export function IdeaSection({ text, stackLeft, active, variant }: IdeaSectionProps) {
  const first = variant === 'first'

  return (
    <Section height={790} className="bg-surface">
      <Blob shape="12" tone="lavender" left={-64.83} bottom={first ? -364.14 : -401.14} />
      <Blob shape="14" tone="lavender" left={-247} top={185} />

      {/* Card stack: the visible part of the Figma group (it starts 177px above the frame) */}
      <ScaledArt width={1140} height={618} className="xl:absolute xl:top-0 xl:left-0 xl:w-[1140px]">
        <div className="absolute top-[-177px] h-[794.793px] w-[1138.349px]" style={{ left: stackLeft }}>
          {Array.from({ length: CARD_COUNT }, (_, i) => (
            <div
              key={i}
              className="absolute flex h-[366.683px] w-[280.404px] items-center justify-center"
              style={{ left: i === 0 ? 0 : i * 143 - 0.06, top: 428.11 - i * 71.352 }}
            >
              <div className="relative size-[287.482px] flex-none border-2 border-lilac" style={{ transform: 'rotate(16deg) scaleY(0.97) skewX(15.19deg)' }}>
                <img alt="" src="/assets/room.png" className="absolute inset-0 size-full max-w-none object-cover" />
              </div>
            </div>
          ))}
        </div>
      </ScaledArt>

      <div className="relative z-10 flex flex-col items-center px-4 pt-8 pb-20 sm:px-6 md:pt-12 md:pb-28 xl:static xl:p-0">
        <div aria-hidden className="flex items-center justify-center gap-[clamp(1.5rem,8vw,7rem)] xl:contents">
          <IndicatorLine side="left" active={active === 'left'} desktopLeft={first ? 702.46 : 695.46} />
          <IndicatorLine side="right" active={active === 'right'} desktopLeft={first ? 1069.46 : 1062.46} />
        </div>
        <p className="mt-6 w-full max-w-[710px] text-center text-[clamp(1.75rem,3.3vw+1rem,3.625rem)] leading-[1.05] tracking-[-0.03em] xl:absolute xl:top-[504px] xl:left-[1004.95px] xl:mt-0 xl:w-[710px] xl:-translate-x-1/2 xl:text-[58px] xl:tracking-[-1.74px]">
          {text}
        </p>
      </div>

      {/* Long soft sweep along the top edge */}
      {first ? <Blob shape="15a" tone="lavender" left="50%" top={-127} /> : <Blob shape="15b" tone="lavender" left={-694.39} top={-127.32} />}
    </Section>
  )
}
