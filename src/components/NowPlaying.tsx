import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Project, ProjectImage } from '../content/projects'

export type PlayItem = {
  title: string
  /** One short line under the title, e.g. the project type. */
  meta: string
  image: ProjectImage
  href: string
  /** Optional transparent layer drawn over the image (e.g. one circuit of a drawing); the image is dimmed beneath it. */
  overlay?: string
}

/** Turns projects into "now playing" items. */
export const toPlayItems = (list: Project[]): PlayItem[] => list.map((p) => ({ title: p.title, meta: p.type, image: p.image, href: p.href }))

type NowPlayingProps = {
  items: PlayItem[]
  /** `stacked`: caption under the frame (hero panels). `overlay`: caption over the bottom of the frame, which fills its parent (showreel). */
  layout?: 'stacked' | 'overlay'
  /** How long each item plays, in ms. */
  interval?: number
  label?: string
  className?: string
}

/**
 * A quiet, self-advancing preview of real work: the current piece, its title and type, a segmented progress bar
 * and a link to the case study. Each segment fills while its item plays; hovering or focusing pauses it, and it
 * only runs while on screen. Segments are buttons, so any item can be chosen directly. With reduced motion it
 * never advances on its own.
 */
export function NowPlaying({ items, layout = 'stacked', interval = 5200, label = 'Featured work', className = '' }: NowPlayingProps) {
  const ref = useRef<HTMLElement>(null)
  const [at, setAt] = useState(0)
  const [hold, setHold] = useState(false)
  const [visible, setVisible] = useState(false)
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const running = items.length > 1 && !hold && visible && !reduced
  const current = items[at]
  const overlay = layout === 'overlay'

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const next = () => setAt((i) => (i + 1) % items.length)

  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHold(false)}
      className={`${overlay ? 'absolute inset-0' : 'relative'} ${className}`}
    >
      <div className={`relative overflow-hidden ${overlay ? 'size-full' : 'aspect-[16/10] rounded-[14px] shadow-[0_30px_60px_-34px_rgba(0,0,16,0.55)]'}`} style={{ background: current.image.bg ?? '#f0f0f0' }}>
        {items.map((it, i) => {
          const on = i === at
          const contain = it.image.fit === 'contain'
          return (
            <div
              key={it.title + it.image.src + (it.overlay ?? '')}
              aria-hidden={!on}
              className={`absolute inset-0 transition-[opacity,scale] duration-[900ms] ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none ${on ? 'scale-100 opacity-100' : 'scale-[1.04] opacity-0'}`}
              style={{ background: it.image.bg }}
            >
              <img
                src={it.image.src}
                alt={on ? it.image.alt : ''}
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
                draggable={false}
                className={`absolute inset-0 size-full ${contain ? `object-contain ${overlay ? 'p-[6%] pb-[14%]' : 'p-[5%]'}` : 'object-cover'} ${it.overlay ? 'opacity-25 grayscale' : ''}`}
              />
              {it.overlay && <img src={it.overlay} alt="" aria-hidden loading="lazy" className={`absolute inset-0 size-full object-contain ${overlay ? 'p-[6%] pb-[14%]' : 'p-[5%]'}`} />}
            </div>
          )
        })}
        {overlay && <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#000010]/80 via-[#000010]/35 to-transparent" />}
      </div>

      <div className={overlay ? 'absolute inset-x-0 bottom-0 px-5 pb-4 text-white sm:px-8 sm:pb-6' : 'mt-5 text-text-main'}>
        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1" aria-live={running ? 'off' : 'polite'}>
          <span className={`text-[11px] leading-none font-medium tracking-[0.14em] uppercase ${overlay ? 'text-white/70' : 'text-text-main/60'}`}>Now playing</span>
          {/* Re-keyed per item, so the caption fades in with its image rather than swapping ahead of it. */}
          <span key={at} className="np-caption text-[17px] leading-[1.2] font-semibold tracking-[-0.01em] sm:text-[19px]">
            {current.title}
          </span>
        </p>
        <p key={at} className={`np-caption mt-1.5 text-[14px] leading-[1.4] sm:text-[15px] ${overlay ? 'text-white/75' : 'text-text-main/70'}`}>
          {current.meta}
        </p>

        <div className="mt-2 flex items-center justify-between gap-4">
          <div className="-ml-1 flex items-center">
            {items.length > 1 &&
              items.map((it, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show ${it.title}${it.meta ? `, ${it.meta}` : ''}`}
                  aria-current={i === at || undefined}
                  onClick={() => setAt(i)}
                  className="group flex h-11 cursor-pointer items-center px-1 focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-current"
                >
                  <span className={`relative block h-[3px] w-7 overflow-hidden rounded-full sm:w-9 ${overlay ? 'bg-white/30' : 'bg-text-main/15'}`}>
                    {(i < at || (i === at && reduced)) && <span className={`absolute inset-0 ${overlay ? 'bg-white' : 'bg-text-main'}`} />}
                    {i === at && !reduced && (
                      <span
                        key={at}
                        onAnimationEnd={next}
                        className={`np-fill absolute inset-y-0 left-0 ${overlay ? 'bg-white' : 'bg-text-main'}`}
                        style={{ animationDuration: `${interval}ms`, animationPlayState: running ? 'running' : 'paused' } as CSSProperties}
                      />
                    )}
                  </span>
                </button>
              ))}
          </div>
          <a
            href={current.href}
            className="group/cs inline-flex min-h-11 shrink-0 items-center gap-1.5 text-[14px] font-semibold underline decoration-current/40 underline-offset-4 transition-colors hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current sm:text-[15px]"
          >
            View case study
            <img alt="" src={overlay ? '/assets/arrow-white.svg' : '/assets/arrow-dark.svg'} className="size-3.5 transition-transform group-hover/cs:translate-x-0.5" />
          </a>
        </div>
      </div>
    </section>
  )
}
