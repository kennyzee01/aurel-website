import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { text } from '../components/PageKit'
import { Enter, Words } from '../components/Motion'
import { TESTIMONIALS, type Testimonial } from '../content/testimonials'

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')

/** The person's portrait, on their tint; without one, their initials. */
function Avatar({ t, className }: { t: Testimonial; className: string }) {
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center overflow-hidden font-display text-logo-navy ${className}`} style={{ backgroundColor: t.tint }}>
      {t.image ? <img src={t.image} alt="" width={400} height={400} loading="lazy" decoding="async" draggable={false} className="size-full object-cover object-center" /> : initials(t.name)}
    </span>
  )
}

/** Marks a sample testimonial (written for layout, not a client's words) wherever it is shown. */
function SampleTag({ className = '' }: { className?: string }) {
  return <span className={`inline-flex items-center rounded-full border border-text-main/15 px-2 py-0.5 ${text.mono} text-[10px] leading-none text-text-sub-1 ${className}`}>Sample</span>
}

/**
 * Testimonials: a pill label, a cover-flow of three cards (the active one flat in front, its neighbours tilted
 * and softened behind), portrait tiles to jump between them, and a short line beneath. Swipe, click a side card,
 * use the tiles, or use the arrow keys.
 */
export function Testimonials() {
  const [active, setActive] = useState(0)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  // Read at render: the admin can add and remove testimonials.
  const N = TESTIMONIALS.length
  const samples = TESTIMONIALS.some((t) => t.sample)

  const go = (to: number) => setActive(((to % N) + N) % N)
  // Shortest signed distance of card i from the active one, in -N/2..N/2.
  const offset = (i: number) => {
    const d = (((i - active) % N) + N) % N
    return d > N / 2 ? d - N : d
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(active + 1)
    else if (e.key === 'ArrowLeft') go(active - 1)
    else return
    e.preventDefault()
  }
  const onPointerDown = (e: PointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY }
  }
  const onPointerUp = (e: PointerEvent) => {
    const s = swipe.current
    swipe.current = null
    if (!s) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(active + (dx < 0 ? 1 : -1))
  }

  if (!N) return null

  return (
    <section id="testimonials" className="overflow-hidden bg-surface">
      {/* No frame: the section sits straight on white, and the cards carry the colour. Clipped so the tilted side cards never widen the page. */}
      <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 md:py-24 xl:py-28">
        <div className="flex justify-center">
          {/* The homepage eyebrow, as on Independent explorations. */}
          <p className={`m-0 ${text.mono} text-text-sub-1`}>Testimonials</p>
        </div>

        <div
          role="group"
          aria-roledescription="carousel"
          aria-label="Testimonials"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipe.current = null)}
          className="relative mt-10 grid touch-pan-y outline-none [perspective:1500px] select-none md:mt-14 md:block md:h-[310px] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-indigo"
          style={{ '--w': 'min(560px, 78vw)' } as CSSProperties}
        >
          {TESTIMONIALS.map((t, i) => {
            const d = offset(i)
            const near = Math.abs(d) === 1
            const current = d === 0
            return (
              <article
                key={i}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${N}${t.sample ? ', sample testimonial' : ''}`}
                aria-hidden={!current}
                onClick={near ? () => go(i) : undefined}
                className={`relative flex flex-col rounded-[20px] bg-tint-2 p-5 transition-[transform,opacity,filter] duration-[650ms] ease-[cubic-bezier(0.2,0,0,1)] [grid-area:1/1] justify-self-center motion-reduce:duration-150 sm:p-6 md:absolute md:top-0 md:left-[calc(50%-var(--w)/2)] md:h-full md:rounded-[24px] md:p-8 ${near ? 'cursor-pointer' : ''}`}
                style={{
                  width: 'var(--w)',
                  transform: `translateX(calc(var(--w) * ${d * 0.8})) translateZ(${current ? 0 : -140}px) rotateY(${-d * 30}deg) scale(${current ? 1 : 0.92})`,
                  opacity: current ? 1 : near ? 0.5 : 0,
                  filter: near ? 'blur(1.5px)' : 'none',
                  zIndex: current ? 2 : 1,
                  pointerEvents: current || near ? 'auto' : 'none',
                }}
              >
                {/* Phones: the quote first and the author on a rule at the foot of the card, so every card (all as tall as
                    the longest) ends the same way. From md: author first, as before. */}
                <div className="order-2 mt-auto flex items-center gap-3 border-t border-text-main/10 pt-4 md:order-none md:mt-0 md:gap-5 md:border-0 md:pt-0">
                  <Avatar t={t} className="size-11 rounded-[12px] text-[16px] md:size-[96px] md:rounded-[20px] md:text-[34px]" />
                  <div className="min-w-0">
                    <p className="text-[16px] leading-[1.25] font-medium text-text-main md:text-[24px] md:leading-[1.2]">{t.name}</p>
                    <p className="mt-0.5 text-[13px] leading-[1.4] text-text-sub-1 md:mt-1 md:text-[16px]">
                      {t.role}
                      {t.company && (
                        <>
                          {t.role && <span aria-hidden> · </span>}
                          {t.role && <span className="sr-only">, </span>}
                          {t.company}
                        </>
                      )}
                    </p>
                  </div>
                </div>
                {t.sample && <SampleTag className="mb-3 self-start md:absolute md:top-6 md:right-6 md:mb-0" />}
                <blockquote className="order-1 mb-6 text-[16px] leading-[1.5] text-text-main md:order-none md:mt-8 md:mb-0 md:text-[17px] md:leading-[1.55]">{t.quote}</blockquote>
              </article>
            )
          })}
        </div>

        <div role="group" aria-label="Choose a testimonial" className="mt-8 flex justify-center gap-2.5 md:mt-10 md:gap-3">
          {TESTIMONIALS.map((t, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Show testimonial ${i + 1}: ${t.name}`}
              aria-current={i === active ? 'true' : undefined}
              onClick={() => go(i)}
              className={`cursor-pointer rounded-[15px] p-[3px] transition-[box-shadow,opacity,filter,transform] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo motion-reduce:transition-none ${
                i === active ? 'scale-105 opacity-100 ring-2 ring-indigo' : 'opacity-55 ring-1 ring-text-main/10 grayscale-[40%] hover:opacity-90 hover:grayscale-0'
              }`}
            >
              {/* The portrait stands in for the slide number. */}
              <Avatar t={t} className="size-11 rounded-[12px] text-[14px] md:size-12" />
            </button>
          ))}
        </div>

        <Enter as="p" className="mx-auto mt-8 max-w-[440px] text-center text-[16px] leading-[1.5] text-text-main md:mt-10 md:text-[18px]">
          {samples ? (
            // Sample quotes must never read as client feedback.
            <Words start={0} step={30}>
              <span className="text-indigo">Sample testimonials,</span> shown for layout until client quotes are added.
            </Words>
          ) : (
            <Words start={0} step={30}>
              A few words from <span className="text-indigo">the people we've built with</span>, in their own voice.
            </Words>
          )}
        </Enter>
      </div>
    </section>
  )
}
