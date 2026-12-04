import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { embedOf, embedUrl } from '../cms/media'

/**
 * The expanded project video: opened by clicking a homepage project video (sections/PortfolioGallery.tsx), and loaded
 * only then (it is its own chunk). Native <video> with its own accessible controls: play/pause, sound on/off, volume,
 * seeking, full screen and close. Starts with sound, as the visitor asked for it by opening it; where a browser
 * refuses that, it starts muted and the sound button turns it on. YouTube and Vimeo play in their own player.
 *
 * Keys: Space/K play or pause, M mutes, ←/→ seek 5 s, Escape closes. Focus returns to the panel that opened it.
 */
export default function ProjectVideoPlayer({ src, poster, title, href, onClose }: { src: string; poster?: string; title: string; href?: string; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const embed = embedOf(src)

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = prevOverflow
      opener?.focus?.({ preventScroll: true })
    }
  }, [onClose])

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={title} className="lb-in fixed inset-0 z-[100] flex flex-col bg-[#000010]/95 text-white">
      <header className="flex items-center gap-3 px-4 py-3 sm:px-6 md:py-4">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] tracking-[0.18em] text-white/50 uppercase">Project video</p>
          <p className="mt-1 truncate text-[16px] font-medium tracking-[-0.01em] md:text-[18px]">{title}</p>
        </div>
        {href && (
          <a href={href} className={`${pill} hidden sm:inline-flex`}>
            View project
          </a>
        )}
        <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close video" className={`${pill} size-11 px-0`}>
          <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
            <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
          </svg>
        </button>
      </header>
      {/* Clicking the dark surround closes, as it does in the drawing viewer. */}
      <div className="flex min-h-0 flex-1 items-center justify-center p-3 sm:p-6 md:px-16" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div ref={frame} className="relative max-h-full w-full max-w-[1400px]">
          {embed ? (
            <div className="relative aspect-video max-h-[calc(100svh-120px)] w-full bg-black">
              <iframe
                src={embedUrl(embed, { autoplay: true, muted: false, controls: true, loop: false })}
                title={title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="absolute inset-0 size-full border-0"
              />
            </div>
          ) : (
            <FilmPlayer src={src} poster={poster} title={title} frame={frame} />
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}

const pill =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 px-4 text-[14px] font-medium text-white transition-colors hover:border-white/40 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B211]'
const iconBtn = 'grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-white transition-colors hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B211]'
const range = 'video-range h-11 min-w-0 cursor-pointer appearance-none bg-transparent'

const clock = (s: number) => {
  if (!Number.isFinite(s)) return '0:00'
  const t = Math.max(0, Math.floor(s))
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-current">
      {children}
    </svg>
  )
}

function FilmPlayer({ src, poster, title, frame }: { src: string; poster?: string; title: string; frame: React.RefObject<HTMLDivElement | null> }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [failed, setFailed] = useState(false)
  const [waiting, setWaiting] = useState(true)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    v.play().catch(() => {
      // Refused with sound: start muted; the sound button turns it on.
      v.muted = true
      void v.play().catch(() => undefined)
    })
  }, [src])

  const toggle = () => {
    const v = ref.current
    if (!v) return
    if (v.paused || v.ended) void v.play().catch(() => undefined)
    else v.pause()
  }
  const toggleMute = () => {
    const v = ref.current
    if (!v) return
    v.muted = !v.muted
    if (!v.muted && v.volume === 0) v.volume = 1
  }
  const seek = (t: number) => {
    const v = ref.current
    if (v && Number.isFinite(v.duration)) v.currentTime = Math.min(v.duration, Math.max(0, t))
  }
  const fullscreen = () => {
    const el = frame.current
    const v = ref.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
    if (document.fullscreenElement) void document.exitFullscreen()
    else if (el?.requestFullscreen) void el.requestFullscreen().catch(() => undefined)
    else v?.webkitEnterFullscreen?.() // iOS Safari: only the video itself goes full screen
  }
  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === 'INPUT') return // the sliders handle their own arrows
    const v = ref.current
    if (!v) return
    if (e.key === ' ' || e.key === 'k') toggle()
    else if (e.key === 'm') toggleMute()
    else if (e.key === 'ArrowRight') seek(v.currentTime + 5)
    else if (e.key === 'ArrowLeft') seek(v.currentTime - 5)
    else return
    e.preventDefault()
  }

  if (failed)
    return (
      <div className="grid aspect-video w-full place-items-center bg-[#000a2e] p-6 text-center text-[14px] text-white/70">
        <p className="m-0">This video can’t be played right now.</p>
      </div>
    )

  const silent = muted || volume === 0
  return (
    <div className="flex flex-col" onKeyDown={onKey}>
      <div className="relative bg-black">
        <video
          ref={ref}
          src={src}
          poster={poster || undefined}
          playsInline
          preload="auto"
          aria-label={title}
          onClick={toggle}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onWaiting={() => setWaiting(true)}
          onPlaying={() => setWaiting(false)}
          onCanPlay={() => setWaiting(false)}
          onVolumeChange={(e) => {
            setMuted(e.currentTarget.muted)
            setVolume(e.currentTarget.volume)
          }}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onDurationChange={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onError={() => setFailed(true)}
          className="mx-auto block max-h-[calc(100svh-190px)] w-full cursor-pointer object-contain"
        />
        {waiting && (
          <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
            <span className="size-9 animate-spin rounded-full border-2 border-white/20 border-t-white/80" />
          </span>
        )}
      </div>

      <div className="mt-2 flex items-center gap-1 sm:gap-2" role="group" aria-label="Video controls">
        <button type="button" className={iconBtn} onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
          <Glyph>{playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.5v13l10.5-6.5z" />}</Glyph>
        </button>
        <span className="w-[4.6em] shrink-0 text-center font-mono text-[12px] text-white/70 tabular-nums" aria-hidden>
          {clock(time)}
        </span>
        <input
          type="range"
          className={`${range} flex-1`}
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(time, duration || 0)}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label="Seek"
          aria-valuetext={`${clock(time)} of ${clock(duration)}`}
          style={{ '--fill': `${duration ? (time / duration) * 100 : 0}%` } as React.CSSProperties}
        />
        <span className="hidden w-[4.6em] shrink-0 text-center font-mono text-[12px] text-white/50 tabular-nums sm:inline" aria-hidden>
          {clock(duration)}
        </span>
        <button type="button" className={iconBtn} onClick={toggleMute} aria-label={silent ? 'Turn sound on' : 'Mute'} aria-pressed={silent}>
          <Glyph>
            <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
            {silent ? (
              <path d="m15.5 9.5 5 5m0-5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            ) : (
              <path d="M15.5 8.8a4.5 4.5 0 0 1 0 6.4M18 6.5a8 8 0 0 1 0 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            )}
          </Glyph>
        </button>
        <input
          type="range"
          className={`${range} hidden w-24 sm:block`}
          min={0}
          max={1}
          step={0.05}
          value={muted ? 0 : volume}
          onChange={(e) => {
            const v = ref.current
            if (!v) return
            v.volume = Number(e.target.value)
            v.muted = v.volume === 0
          }}
          aria-label="Volume"
          aria-valuetext={`${Math.round((muted ? 0 : volume) * 100)}%`}
          style={{ '--fill': `${(muted ? 0 : volume) * 100}%` } as React.CSSProperties}
        />
        <button type="button" className={iconBtn} onClick={fullscreen} aria-label="Full screen">
          <Glyph>
            <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </Glyph>
        </button>
      </div>
    </div>
  )
}
