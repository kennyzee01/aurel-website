import type { CSSProperties } from 'react'
import { Reveal } from '../components/CaseStudyKit'
import { text, wrap } from '../components/PageKit'
import { EXPLORATIONS, showsLogo, type Exploration } from '../content/explorations'
import { Enter, Words, enter } from '../components/Motion'

/** Seconds each brand takes to pass, so the speed stays the same however many brands there are. */
const SECONDS_PER_BRAND = 3.6

const wordmark =
  'flex items-center gap-3 text-[clamp(1.5rem,1.1rem+1.4vw,2.5rem)] leading-none font-semibold tracking-[-0.035em] whitespace-nowrap text-text-main/40 transition-colors duration-500 ease-[cubic-bezier(0.2,0,0,1)] hover:text-text-main/85'

/** A brand's logo at its own proportions, the height of the wordmark's capitals, never cropped or stretched. */
export function BrandLogo({ e, decorative = false }: { e: Exploration; decorative?: boolean }) {
  const logo = e.logo!
  const known = logo.width > 0 && logo.height > 0
  const ratio = known ? `${logo.width} / ${logo.height}` : undefined
  // Logos share the same area rather than the same height, so a long wordmark doesn't outweigh a compact one: about
  // 1.15em tall at 3:1, shorter when wider, never above 1.3em. A logo beside the name is smaller.
  const height = known ? `${Math.min(1.3, Math.sqrt(4.4 / (logo.width / logo.height))).toFixed(3)}em` : '1.1em'
  const size = decorative ? 'block h-[0.9em] w-auto shrink-0' : 'block w-auto max-w-[6.5em] shrink-0'
  const box = decorative ? {} : { height }
  return e.logoColour === 'original' ? (
    // Full colour: quieted like the wordmarks, brought up on hover with them.
    <img src={logo.src} alt={decorative ? '' : e.brand} draggable={false} className={`${size} object-contain opacity-60 transition-opacity duration-500 [*:hover>&]:opacity-100`} style={{ ...box, aspectRatio: ratio }} />
  ) : (
    // Drawn in the wordmark's colour through the logo's shape, so it follows the theme and the hover like the text does.
    <span
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : e.brand}
      aria-hidden={decorative || undefined}
      className={`${size} bg-current`}
      style={{ ...box, aspectRatio: ratio ?? '3 / 1', mask: `url("${logo.src}") center / contain no-repeat`, WebkitMask: `url("${logo.src}") center / contain no-repeat` }}
    />
  )
}

function Brand({ e }: { e: Exploration }) {
  // Entries from before the logo/name choice showed a logo (when they had one) before the name: they still do.
  const legacy = !e.display && !!e.logo?.src
  const content = legacy ? (
    <>
      <BrandLogo e={{ ...e, logoColour: e.logoColour ?? 'text' }} decorative />
      {e.brand}
    </>
  ) : showsLogo(e) ? (
    <BrandLogo e={e} />
  ) : (
    e.brand
  )
  // Linked only once its case study exists; until then it is presentational, with no dead link.
  return e.href ? (
    <a href={e.href} aria-label={`${e.brand}: independent concept case study`} className={`${wordmark} rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo`}>
      {content}
    </a>
  ) : (
    <span className={wordmark}>{content}</span>
  )
}

/** One full run of the brands. Each item carries the gap after it, so two runs side by side are evenly spaced. */
function Run({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className={`m-0 flex shrink-0 list-none items-center p-0 ${hidden ? 'motion-reduce:hidden' : 'motion-reduce:w-full motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-8'}`}>
      {EXPLORATIONS.map((e, i) => (
        <li key={`${e.brand}-${i}`} className="px-7 md:px-10 lg:px-12">
          <Brand e={e} />
        </li>
      ))}
    </ul>
  )
}

/**
 * Homepage: brands Aurel has explored through independent, self-initiated concepts, as a calm right-to-left marquee.
 * The list is drawn twice and slides left by exactly one run, so the loop has no jump or gap. It pauses on hover,
 * and with reduced motion it is a still, centred list. Content comes from content/explorations.ts. Sits on the
 * lavender the featured-work section fades into, so it joins that section and the logo intro after it with no seam.
 */
export function Explorations() {
  return (
    <section id="explorations" aria-labelledby="explorations-title" className="overflow-hidden bg-tint">
      <div className={`${wrap} pt-24 md:pt-32`}>
        <Enter>
          <p className={`hero-rise ${text.mono} text-text-sub-1`} style={enter(0)}>
            Independent explorations
          </p>
          <h2 id="explorations-title" className={`mt-8 ${text.h2}`}>
            <Words start={90} step={40}>
              Ideas beyond the brief.
            </Words>
          </h2>
        </Enter>
      </div>

      {/* Full width of the section, feathered at both edges so brands drift in and out rather than being cut off. */}
      <Reveal delay={150} className="mt-16 pb-24 md:mt-20 md:pb-32">
        <div className="ex-marquee py-4">
          <div className="ex-track flex w-max motion-reduce:w-full motion-reduce:justify-center" style={{ '--ex-dur': `${EXPLORATIONS.length * SECONDS_PER_BRAND}s` } as CSSProperties}>
            <Run />
            <Run hidden />
          </div>
        </div>
      </Reveal>
    </section>
  )
}
