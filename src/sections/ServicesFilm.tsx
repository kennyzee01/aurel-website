import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { STUDIO_FILM } from '../content/studioFilm'

const LARGE = '(min-width: 1024px)'
const SKIP = 10

/** Whether the large-screen layout (the one with the sticky preview beside the list) is showing. */
function useLarge() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(LARGE)
      m.addEventListener('change', cb)
      return () => m.removeEventListener('change', cb)
    },
    () => window.matchMedia(LARGE).matches,
  )
}

/** Reduced motion or the browser's data saver: the film waits for the visitor instead of starting on its own. */
const quiet = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData

/** The round icon button of the site's header (theme toggle), so the controls read as part of Aurel, not a player. */
const roundBtn =
  'grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-fg/15 text-text-main transition-[background-color,border-color,scale] duration-300 hover:border-fg/35 hover:bg-fg/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo active:scale-[0.94] md:size-10'

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-[18px] fill-current">
      {children}
    </svg>
  )
}

/** A circular arrow with "10" inside: back (counter-clockwise) or forward. */
function SkipGlyph({ forward }: { forward?: boolean }) {
  return (
    <Glyph>
      <g transform={forward ? 'matrix(-1 0 0 1 24 0)' : undefined}>
        <path d="M12 4.5a7.5 7.5 0 1 1-7.1 5.1" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M8.6 4.5 12.6 2v5z" />
      </g>
      <text x="12" y="15.4" textAnchor="middle" fontSize="7" fontWeight="600" fontFamily="inherit">
        10
      </text>
    </Glyph>
  )
}

/**
 * The Studio page's "What we do" film: one film for every service, so choosing a service never changes it.
 *
 * - Large screens play the portrait (9:16) version, smaller ones the landscape (16:9) one (content/studioFilm.ts,
 *   edited in the admin). Only the version on show is loaded, and not before the section is close to the screen;
 *   crossing the breakpoint swaps the file and carries on from the same moment.
 * - The frame takes the film's own shape (its file's, once known), so nothing is cropped or stretched, and a portrait
 *   film is sized to fit the screen height beside the list.
 * - It plays while on screen and pauses when scrolled away (but stays paused if the visitor paused it). It starts with
 *   sound. Browsers often refuse that until the visitor has interacted with the page: it then plays muted, and the
 *   visitor's first click or key press elsewhere on the page turns the sound on (unless they muted it themselves). If
 *   even muted playback is refused, or the visitor prefers reduced motion, it waits for the play button.
 * - Four icon controls (play/pause, back and forward 10 s, sound on/off) sit outside the picture, on its right, so they
 *   never cover the film or its burned-in captions: a vertical rail beside a portrait film, a short row under the
 *   right-hand end of a landscape one. The frame itself stays borderless.
 */
export function ServicesFilm() {
  const large = useLarge()
  const f = STUDIO_FILM
  const version = large ? (f.desktop.src ? f.desktop : f.mobile) : f.mobile.src ? f.mobile : f.desktop
  const src = version.src
  const nominal = version === f.desktop ? 9 / 16 : 16 / 9

  const figureRef = useRef<HTMLElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const ref = useRef<HTMLVideoElement>(null)
  const [near, setNear] = useState(false)
  const [inView, setInView] = useState(false)
  const inViewRef = useRef(false)
  const [measured, setMeasured] = useState<{ src: string; ratio: number } | null>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [failed, setFailed] = useState('')
  const auto = useRef(!quiet()).current
  // The visitor has pressed play themselves, so the film may play whenever it is on screen.
  const chosen = useRef(false)
  // The visitor paused it: it stays paused, on screen or not, until they press play.
  const userPaused = useRef(false)
  // Sound is on unless the visitor muted it.
  const wantsSound = useRef(true)
  const time = useRef(0)
  // The file whose metadata has been handled; until the new one's has, its reset to 0 is not the moment to carry on from.
  const lastSrc = useRef('')
  const srcRef = useRef(src)
  useEffect(() => {
    srcRef.current = src
  }, [src])

  const ratio = measured?.src === src ? measured.ratio : nominal
  const portrait = ratio < 1

  useEffect(() => {
    const el = frameRef.current
    if (!el) return
    const soon = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '50% 0px' })
    const seen = new IntersectionObserver(
      ([e]) => {
        inViewRef.current = e.isIntersecting
        setInView(e.isIntersecting)
      },
      { threshold: 0.4 },
    )
    soon.observe(el)
    seen.observe(el)
    return () => {
      soon.disconnect()
      seen.disconnect()
    }
  }, [])

  const start = useCallback(() => {
    const v = ref.current
    if (!v) return
    v.muted = !wantsSound.current
    v.play().catch((err: DOMException) => {
      // Anything but a refusal (e.g. a pause or a new file interrupting the start) is not a reason to change course.
      if (err?.name !== 'NotAllowedError' || v.muted || !inViewRef.current) return
      // Refused with sound: play muted; the first interaction turns the sound on. If that is refused too, the play
      // button waits for the visitor.
      v.muted = true
      void v.play().catch(() => undefined)
    })
  }, [])

  // Play while on screen (on its own, or once the visitor has started it), pause when scrolled away.
  useEffect(() => {
    const v = ref.current
    if (!v || !near || !src) return
    if (inView && (auto || chosen.current) && !userPaused.current) start()
    else if (!v.paused) v.pause()
  }, [inView, near, src, auto, start])

  // Sound refused until the visitor interacts: their first click or key press elsewhere on the page turns it on (and,
  // if the browser refused to play at all, starts the film). The film's own controls decide for themselves.
  useEffect(() => {
    if (!auto) return
    const on = (e: Event) => {
      const v = ref.current
      if (!v || !wantsSound.current || userPaused.current || figureRef.current?.contains(e.target as Node)) return
      // Unmuting without the browser counting this as an interaction would make it pause the film instead.
      if (navigator.userActivation && !navigator.userActivation.isActive) return
      if (!v.paused && v.muted) v.muted = false
      else if (v.paused && inViewRef.current) start()
    }
    document.addEventListener('click', on, true)
    document.addEventListener('keydown', on, true)
    return () => {
      document.removeEventListener('click', on, true)
      document.removeEventListener('keydown', on, true)
    }
  }, [auto, start])

  const togglePlay = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) {
      chosen.current = true
      userPaused.current = false
      wantsSound.current = wantsSound.current || v.muted === false
      start()
    } else {
      userPaused.current = true
      v.pause()
    }
  }
  const toggleSound = () => {
    const v = ref.current
    if (!v) return
    wantsSound.current = v.muted
    v.muted = !v.muted
  }
  const seek = (to: number) => {
    const v = ref.current
    if (!v || !v.duration) return
    v.currentTime = Math.min(Math.max(0, to), v.duration - 0.05)
  }
  const skip = (by: number) => seek((ref.current?.currentTime ?? 0) + by)

  if (!src) return null
  const ready = failed !== src
  // Room for the rail beside a portrait film (2.75rem buttons and the gap), and for the row under a landscape one. A
  // portrait film (sticky below the header) ends well above the screen's bottom edge, so its lowest button never sits
  // under the fixed Ask AU button in the corner.
  const width = portrait
    ? `min(calc(100cqw - 3.5rem), calc((100svh - 13rem) * ${ratio}), ${(60 * ratio).toFixed(3)}rem)`
    : `min(100cqw, calc((100svh - 14rem) * ${ratio}), ${(60 * ratio).toFixed(3)}rem)`

  const playBtn = (
    <button type="button" onClick={togglePlay} aria-label={playing ? 'Pause the film' : 'Play the film'} className={roundBtn}>
      <Glyph>{playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}</Glyph>
    </button>
  )
  const backBtn = (
    <button type="button" onClick={() => skip(-SKIP)} aria-label="Back 10 seconds" className={roundBtn}>
      <SkipGlyph />
    </button>
  )
  const forwardBtn = (
    <button type="button" onClick={() => skip(SKIP)} aria-label="Forward 10 seconds" className={roundBtn}>
      <SkipGlyph forward />
    </button>
  )
  const soundBtn = (
    <button type="button" onClick={toggleSound} aria-label="Sound" aria-pressed={!muted} title={muted ? 'Sound off' : 'Sound on'} className={roundBtn}>
      <Glyph>
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
        {muted ? (
          <path d="m15.5 9.5 5 5m0-5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        ) : (
          <path d="M15.5 8.8a4.5 4.5 0 0 1 0 6.4M18 6.5a8 8 0 0 1 0 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        )}
      </Glyph>
    </button>
  )
  const frame = (
    <div
      ref={frameRef}
      className="relative overflow-hidden rounded-[18px] bg-arl-bg lg:rounded-[28px]"
      style={{ aspectRatio: ratio, width }}
    >
      <video
        ref={ref}
        src={near ? src : undefined}
        poster={version.poster || undefined}
        preload={near ? 'metadata' : 'none'}
        playsInline
        loop
        aria-label={f.title}
        onLoadedMetadata={(e) => {
          const v = e.currentTarget
          if (v.videoWidth && v.videoHeight) setMeasured({ src, ratio: v.videoWidth / v.videoHeight })
          // The other version of the same film: carry on from the same moment.
          if (lastSrc.current && lastSrc.current !== src && time.current < v.duration) v.currentTime = time.current
          lastSrc.current = src
        }}
        onTimeUpdate={(e) => {
          // Not the reset to 0 while a new file loads: that would lose the moment to carry on from.
          if (e.currentTarget.readyState > 0 && lastSrc.current === srcRef.current) time.current = e.currentTarget.currentTime
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        onError={() => setFailed(src)}
        className="absolute inset-0 size-full object-contain"
      />
    </div>
  )

  // Widths are worked out from the figure's own width (container units), so the frame and its controls line up.
  return (
    <figure ref={figureRef} className="@container m-0">
      {portrait ? (
        <div className="grid grid-cols-[auto_auto] items-end justify-center gap-3 lg:justify-end">
          {frame}
          {ready && (
            <div role="group" aria-label="Film controls" className="flex flex-col gap-2">
              {playBtn}
              {backBtn}
              {forwardBtn}
              {soundBtn}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 lg:items-end">
          {frame}
          {ready && (
            <div className="flex justify-end" style={{ width }}>
              <div role="group" aria-label="Film controls" className="flex items-center gap-2">
                {playBtn}
                {backBtn}
                {forwardBtn}
                {soundBtn}
              </div>
            </div>
          )}
        </div>
      )}
    </figure>
  )
}
