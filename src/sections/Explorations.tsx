import type { CSSProperties } from 'react'
import { Reveal } from '../components/CaseStudyKit'
import { text, wrap } from '../components/PageKit'
import { EXPLORATIONS, type Exploration } from '../content/explorations'
import { Enter, Words, enter } from '../components/Motion'

/** Seconds each brand takes to pass, so the speed stays the same however many brands there are. */
const SECONDS_PER_BRAND = 3.6

const wordmark =
  'flex items-center gap-3 text-[clamp(1.5rem,1.1rem+1.4vw,2.5rem)] leading-none font-semibold tracking-[-0.035em] whitespace-nowrap text-text-main/40 transition-colors duration-500 ease-[cubic-bezier(0.2,0,0,1)] hover:text-text-main/85'

function Brand({ e }: { e: Exploration }) {
  const logo = e.logo && (
    <span
      aria-hidden
      className="block h-[0.9em] shrink-0 bg-current"
      style={{ aspectRatio: `${e.logo.width} / ${e.logo.height}`, mask: `url(${e.logo.src}) center / contain no-repeat`, WebkitMask: `url(${e.logo.src}) center / contain no-repeat` }}
    />
  )
  // Linked only once its case study exists; until then it is presentational, with no dead link.
  return e.href ? (
    <a href={e.href} aria-label={`${e.brand}: independent concept case study`} className={`${wordmark} rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo`}>
      {logo}
      {e.brand}
    </a>
  ) : (
    <span className={wordmark}>
      {logo}
      {e.brand}
    </span>
  )
}

/** One full run of the brands. Each item carries the gap after it, so two runs side by side are evenly spaced. */
function Run({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className={`m-0 flex shrink-0 list-none items-center p-0 ${hidden ? 'motion-reduce:hidden' : 'motion-reduce:w-full motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-8'}`}>
      {EXPLORATIONS.map((e) => (
        <li key={e.brand} className="px-7 md:px-10 lg:px-12">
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
