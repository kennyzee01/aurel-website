import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export type Chapter = { at: number; title: string; detail: string }
export type WalkthroughMedia = {
  /** Full walkthrough: desktop and phone encodes. */
  src: string
  srcSmall: string
  /** A short silent loop for the card, and a still. */
  preview: string
  poster: string
  /** Length in seconds, shown on the card. */
  duration: number
  title: string
  alt: string
  chapters: Chapter[]
  /** Shown instead, without a play button, until the walkthrough files exist (or if they fail to load). */
  fallback?: { src: string; alt: string }
}

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`

/**
 * The walkthrough in a card: a muted loop of the opening (a still with reduced motion) and a play button. Selecting
 * it opens the full walkthrough in a full-screen player.
 */
export function WalkthroughCard({ media, className = '', aspect = '1774 / 887', label = 'Execution' }: { media: WalkthroughMedia; className?: string; aspect?: string; /** Eyebrow in the player's header. */ label?: string }) {
  const [open, setOpen] = useState(false)
  const [still, setStill] = useState(true)
  const [missing, setMissing] = useState(false)
  useEffect(() => setStill(reducedMotion()), [])
  // Check the poster exists before offering playback; until the walkthrough is built, show the fallback still.
  useEffect(() => {
    const img = new Image()
    img.onerror = () => setMissing(true)
    img.src = media.poster
  }, [media.poster])
  if (missing && media.fallback) {
    return (
      <div className={`relative overflow-hidden rounded-[20px] border border-black/[0.08] bg-white ${className}`} style={{ aspectRatio: aspect }}>
        <img src={media.fallback.src} alt={media.fallback.alt} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      </div>
    )
  }
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Play ${media.title} (${mmss(media.duration)})`}
        className={`group relative block w-full cursor-pointer overflow-hidden rounded-[20px] border border-black/[0.08] bg-[#0b0d16] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06B211] ${className}`}
        style={{ aspectRatio: aspect }}
      >
        {still ? (
          <img src={media.poster} alt={media.alt} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
        ) : (
          <video src={media.preview} poster={media.poster} muted autoPlay loop playsInline preload="metadata" aria-label={media.alt} className="absolute inset-0 size-full object-cover" />
        )}
        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#000010]/55 via-transparent to-transparent" />
        <span className="absolute bottom-4 left-4 flex items-center gap-3 sm:bottom-5 sm:left-5">
          <span className="grid size-11 place-items-center rounded-full bg-white text-text-main shadow-[0_6px_20px_-8px_rgba(0,0,16,0.6)] transition-transform duration-300 group-hover:scale-105">
            <svg viewBox="0 0 24 24" aria-hidden className="ml-0.5 size-4 fill-current">
              <path d="M7 4.5v15l13-7.5z" />
            </svg>
          </span>
          <span className="text-white">
            <span className="block text-[14px] leading-[1.2] font-medium">Lighting walkthrough</span>
            <span className="block font-mono text-[10px] tracking-[0.16em] text-white/70 uppercase">{mmss(media.duration)} · {media.chapters.length} scenes</span>
          </span>
        </span>
      </button>
      {open && <WalkthroughPlayer media={media} label={label} onClose={() => setOpen(false)} />}
    </>
  )
}

/**
 * The full walkthrough, full screen: the video with its own controls, the current room named over it, and the
 * chapters as a list you can jump to. Escape closes; focus returns to the card.
 */
export function WalkthroughPlayer({ media, label, onClose }: { media: WalkthroughMedia; label: string; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const [t, setT] = useState(0)
  const [src] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 768 ? media.srcSmall : media.src))
  const current = media.chapters.reduce((c, ch, i) => (t >= ch.at - 0.05 ? i : c), 0)

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    if (!reducedMotion()) video.current?.play().catch(() => undefined)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = prev
      opener?.focus?.()
    }
  }, [onClose])

  const seek = (at: number) => {
    const v = video.current
    if (!v) return
    v.currentTime = at
    v.play().catch(() => undefined)
  }

  const ch = media.chapters[current]
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={media.title} className="lb-in fixed inset-0 z-[100] flex flex-col bg-[#000010]/96 text-white">
      <header className="flex items-center gap-3 px-4 py-3 sm:px-6 md:py-4">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] tracking-[0.18em] text-white/50 uppercase">
            <span className="text-[#06B211]">{label}</span>
          </p>
          <p className="mt-1 truncate text-[16px] font-medium tracking-[-0.01em] md:text-[18px]">{media.title}</p>
        </div>
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-white/40 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B211]"
        >
          <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
            <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
          </svg>
        </button>
      </header>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-6">
        <div className="relative w-full max-w-[min(1280px,calc((100svh-15rem)*16/9))]">
          <video ref={video} src={src} poster={media.poster} controls playsInline preload="auto" onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} className="block aspect-video w-full rounded-[10px] bg-black" aria-label={media.alt} />
          <div aria-live="polite" className="pointer-events-none absolute top-3 left-3 max-w-[80%] rounded-[10px] bg-[#000010]/60 px-3.5 py-2.5 backdrop-blur-sm sm:top-5 sm:left-5">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#06B211] uppercase">
              {String(current + 1).padStart(2, '0')} / {String(media.chapters.length).padStart(2, '0')}
            </p>
            <p className="mt-1 text-[15px] leading-[1.25] font-medium sm:text-[17px]">{ch.title}</p>
            <p className="mt-0.5 hidden text-[13px] leading-[1.4] text-white/75 sm:block">{ch.detail}</p>
          </div>
        </div>
      </div>

      <nav aria-label="Scenes" className="no-scrollbar overflow-x-auto px-3 py-4 sm:px-6">
        <ol className="mx-auto flex w-max gap-2">
          {media.chapters.map((c, i) => (
            <li key={c.title}>
              <button
                type="button"
                onClick={() => seek(c.at)}
                aria-current={i === current ? 'true' : undefined}
                className={`min-h-11 cursor-pointer rounded-full border px-4 text-[13px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B211] ${
                  i === current ? 'border-white bg-white font-semibold text-text-main' : 'border-white/15 text-white/75 hover:border-white/40 hover:text-white'
                }`}
              >
                <span className="mr-2 font-mono text-[10px] opacity-60">{String(i + 1).padStart(2, '0')}</span>
                {c.title}
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </div>,
    document.body,
  )
}
