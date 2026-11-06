import { useEffect, useId, useRef } from 'react'
import { BODY, PEAK } from '../components/markPaths'
import { BlobSet } from '../components/Blob'
import { ScaledArt } from '../components/ScaledArt'
import { Section } from '../components/Section'
import { METRICS } from '../content/metrics'

// Where the "A" cut-out sits inside the photo (measured from the Figma render), in the 660.937 × 525 design box.
const WINDOW = { x: 124.3, y: 42, w: 411.5 }

// One layer of overlapping feathered lobes. Wide, shallow ellipses read as wisps: dense in the top corners,
// trailing thinner down the sides, centre left open. The last two are faint highlights behind the drawing.
// Percentages keep the formation proportional at any width.
const CLOUDS = [
  'radial-gradient(ellipse 30% 9% at 6% 5%, rgba(255,255,255,0.95), transparent 66%)',
  'radial-gradient(ellipse 22% 7% at 25% 10%, rgba(255,255,255,0.75), transparent 62%)',
  'radial-gradient(ellipse 15% 15% at 2% 19%, rgba(255,255,255,0.65), transparent 70%)',
  'radial-gradient(ellipse 19% 6% at 14% 24%, rgba(255,255,255,0.45), transparent 60%)',
  'radial-gradient(ellipse 10% 10% at 1% 41%, rgba(255,255,255,0.38), transparent 70%)',
  'radial-gradient(ellipse 13% 5% at 10% 35%, rgba(255,255,255,0.28), transparent 62%)',
  'radial-gradient(ellipse 34% 10% at 95% 4%, rgba(255,255,255,0.95), transparent 66%)',
  'radial-gradient(ellipse 24% 7% at 76% 8%, rgba(255,255,255,0.7), transparent 62%)',
  'radial-gradient(ellipse 14% 16% at 99% 21%, rgba(255,255,255,0.6), transparent 70%)',
  'radial-gradient(ellipse 17% 6% at 88% 26%, rgba(255,255,255,0.45), transparent 60%)',
  'radial-gradient(ellipse 9% 10% at 99% 45%, rgba(255,255,255,0.36), transparent 70%)',
  'radial-gradient(ellipse 12% 5% at 90% 37%, rgba(255,255,255,0.26), transparent 62%)',
  'radial-gradient(ellipse 18% 5% at 50% 1%, rgba(255,255,255,0.3), transparent 64%)',
  'radial-gradient(ellipse 10% 4% at 36% 6%, rgba(255,255,255,0.22), transparent 60%)',
  'radial-gradient(ellipse 12% 4% at 66% 5%, rgba(255,255,255,0.22), transparent 60%)',
  'radial-gradient(ellipse 15% 10% at 28% 54%, rgba(255,255,255,0.2), transparent 70%)',
  'radial-gradient(ellipse 13% 9% at 73% 60%, rgba(255,255,255,0.18), transparent 70%)',
].join(', ')
const CLOUD_MASK = 'linear-gradient(to bottom, transparent, #000 8%, #000 55%, transparent)'


  "group relative inline-flex min-h-11 items-center pb-1 transition-colors duration-300 hover:text-indigo focus-visible:text-indigo focus-visible:outline-none after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-indigo after:transition-transform after:duration-500 after:ease-[cubic-bezier(0.2,0,0,1)] before:absolute before:inset-x-0 before:bottom-2 before:h-px before:bg-fg/20 hover:after:scale-x-100 focus-visible:after:scale-x-100 xl:min-h-0 xl:bottom-0 xl:pb-[6px] xl:before:bottom-0 xl:after:bottom-0"

/**
 * The photo seen through an "A"-shaped window, laid out in a 660.937 × 525 design box (wrap it in ScaledArt).
 * The window is the Aurel mark's own two paths as a vector mask, so its edges stay crisp at any size or pixel density.
 * The mark itself is never blurred or feathered: the section's soft edges belong to the structure behind it (.building-light).
 */
export function AurelWindow() {
  const id = useId()
  const k = WINDOW.w / 42.3073
  return (
    <svg aria-hidden viewBox="0 0 660.937 525" className="absolute inset-0 size-full">
      <defs>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y="0" width="660.937" height="525">
          <g transform={`translate(${WINDOW.x} ${WINDOW.y}) scale(${k})`} fill="#fff">
            <path d={PEAK} />
            <path d={BODY} />
          </g>
        </mask>
      </defs>
      {/* Framed on the eyes, centred under the apex; the crop stays clear of the photo's white margins. */}
      <image href="/assets/aurel-a-photo.png" x={-1.4} y={19.1} width={644.7} height={512.1} mask={`url(#${id}m)`} />
    </svg>
  )
}

const WIREFRAME_FIT = 'pointer-events-none absolute inset-0 size-full max-w-none object-contain xl:object-cover'

/**
 * The wireframe drawing, with a band of light that climbs it from base to top on a loop.
 * There is a single copy of the drawing and it never moves: an animated gradient mask only raises its lines from
 * their usual 60% to full strength inside the band, and a faint glow (a soft gradient, no lines) rides behind it.
 * The loop plays only while the section is on screen. With reduced motion the drawing shows as it always did.
 */
function WireframeStructure() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.dataset.lit = ''
      else delete el.dataset.lit
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    // Same box the drawing always had: desktop covers the whole band; smaller screens keep the full drawing at a legible width.
    <div
      ref={ref}
      aria-hidden
      className="building-light pointer-events-none absolute top-1/2 left-1/2 aspect-[2048/1097] w-full min-w-[720px] -translate-x-1/2 -translate-y-1/2 xl:top-0 xl:left-0 xl:h-full xl:w-full xl:min-w-0 xl:translate-x-0 xl:translate-y-0"
    >
      <div className="absolute inset-0 overflow-hidden motion-reduce:hidden">
        <div className="building-light__glow absolute inset-0" />
      </div>
      {/* Wireframe linework with its white background removed (alpha PNG), so it sits straight on the section colour.
          Its mask holds it at its usual 60% and carries the band of light (see .building-light__art). */}
      <img alt="" src="/assets/wireframe-structure.png" className={`building-light__art ${WIREFRAME_FIT}`} />
    </div>
  )
}

export function Intro() {
  return (
    <Section height={820} className="bg-tint">
      {/* Clouds drifting in from the top, behind the illustration and the symbol; the mask feathers their top edge so no seam shows at the section boundary */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 left-1/2 h-[85%] w-[calc(100vw+3rem)] -translate-x-1/2 blur-[6px] dark:hidden"
        style={{ backgroundImage: CLOUDS, maskImage: CLOUD_MASK, WebkitMaskImage: CLOUD_MASK }}
      />
      {/* Dark: the white clouds would glare, so the same corners carry a faint cool ambient light instead (see .intro-ambient). */}
      <div aria-hidden className="intro-ambient pointer-events-none absolute inset-y-0 left-1/2 hidden w-screen -translate-x-1/2 dark:block" />
      {/* Wireframe linework with its white background removed (alpha PNG), so it sits straight on the section colour.
          Desktop covers the whole band; smaller screens keep the full drawing at a legible width. */}
      <WireframeStructure />
      {/* Photo seen through an "A"-shaped window */}
      <ScaledArt
        width={660.937}
        height={525}
        className="mx-auto mt-12 w-[calc(100%-32px)] max-w-[661px] md:mt-16 xl:absolute xl:top-[172px] xl:left-[389.23px] xl:mt-0 xl:w-[660.937px] xl:max-w-none"
      >
        {/* Box the logo occupies; LogoReveal reads its rendered rect to anchor the reveal. */}
        <div data-logo-anchor aria-hidden className="absolute" style={{ left: 124.3, top: 42, width: 411.5, height: 378 }} />
        <AurelWindow />
      </ScaledArt>

      <BlobSet tone="lavender" bottom={-291.14} />

      <div className="relative z-10 flex flex-col gap-10 px-4 pt-4 pb-16 sm:px-6 md:flex-row md:items-end md:justify-between md:px-10 md:pt-8 md:pb-20 xl:static xl:p-0">
        {/* Figures in the homepage headline face, each with its label directly beneath. Phones: a two-by-two grid, each
            figure under a hairline; from md, the first two in a row, as before. */}
        <dl className="m-0 grid grid-cols-2 gap-x-5 gap-y-8 md:flex md:flex-row md:gap-14 lg:gap-20 xl:absolute xl:bottom-[60px] xl:left-[80px]">
          {METRICS.map(({ figure, label, note, phoneOnly }) => (
            <div key={figure} className={`flex flex-col-reverse justify-end border-t border-text-main/15 pt-4 md:border-0 md:pt-0 ${phoneOnly ? 'md:hidden' : ''}`}>
              <dt className="mt-2 text-[13px] leading-[1.35] tracking-[-0.01em] text-pretty text-text-sub-1 md:text-[14px]">
                {label}
                {note && (
                  <span className="mt-0.5 block text-[12px] text-text-sub-2">
                    {/* Break only between the two names, never inside one. */}
                    {note.split(' & ').map((part, i, all) => (
                      <span key={part}>
                        {i > 0 && ' '}
                        <span className="whitespace-nowrap">
                          {part}
                          {i < all.length - 1 && ' &'}
                        </span>
                      </span>
                    ))}
                  </span>
                )}
              </dt>
              <dd className="m-0 text-[34px] leading-[0.95] font-semibold tracking-[-0.045em] text-text-main md:text-[clamp(2.5rem,1.9rem+2vw,3.5rem)]">{figure}</dd>
            </div>
          ))}
        </dl>

        {/* Scroll cue: jumps to where the Aurel Studio reveal has finished (LogoReveal places #studio there). */}
        <a
          href="#studio"
          onClick={(e) => {
            const target = document.getElementById('studio')
            if (!target) return
            e.preventDefault()
            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
          }}
          className="group inline-flex min-h-11 w-fit items-center gap-2.5 text-[14px] leading-[1.05] font-light max-md:hidden tracking-[-0.03em] whitespace-nowrap text-text-sub-1 transition-colors duration-300 hover:text-text-main focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo xl:absolute xl:right-[80px] xl:bottom-[56px] xl:tracking-[-0.72px]"
        >
          Keep scrolling
          <span aria-hidden className="scroll-cue inline-flex">
            <svg viewBox="0 0 16 30" className="h-[26px] w-[14px] fill-none stroke-current transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] group-hover:translate-y-1 group-focus-visible:translate-y-1 motion-reduce:transition-none" strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 2.5c6.5 4.5 8.2 11.5 4.2 24" />
              <path d="M4.6 22.6 8.2 26.6l3.7-3.4" />
            </svg>
          </span>
        </a>
      </div>
    </Section>
  )
}
