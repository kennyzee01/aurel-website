import { useEffect, useRef, useState } from 'react'

/*
  A case study's film (a video file; YouTube and Vimeo keep their own player).

  - It plays by itself, muted, while it is on screen, and pauses when scrolled away. Coming back resumes it with the
    sound as the visitor left it: their choice holds for as long as this film is on the page. The website's sound
    switch (header) is separate and never changes it.
  - One small round sound button sits in its lower right corner, over the picture: a speaker with its waves struck
    through while muted, with its waves when the sound is on. Nothing else is drawn over the film: no bar, no progress,
    no frame. Clicking or tapping the film itself (or Space/Enter when it has focus) pauses and resumes it, so a film
    that starts by itself can still be stopped.
  - Where it can't start by itself (the visitor prefers reduced motion or saves data, or the browser refuses even muted
    playback), it waits behind the "Play the film" button; pressing that is a deliberate choice, so it plays with sound.
  - A film without a soundtrack has nothing to unmute: the sound button appears once the film is known to have sound
    (at once in Safari and Firefox; in Chromium, as soon as it decodes any audio, which it does while muted).
*/

const quiet = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData

type Media = HTMLVideoElement & { audioTracks?: { length: number }; mozHasAudio?: boolean; webkitAudioDecodedByteCount?: number }

/** Whether the film has sound: true, false, or undefined while it can't be told yet. */
function soundtrack(v: Media): boolean | undefined {
  if (v.audioTracks) return v.audioTracks.length > 0
  if (typeof v.mozHasAudio === 'boolean') return v.mozHasAudio
  // Chromium decodes the audio of a muted film too; after a second of playback, nothing decoded means none.
  if (typeof v.webkitAudioDecodedByteCount === 'number') return v.webkitAudioDecodedByteCount > 0 ? true : v.currentTime > 1 ? false : undefined
  // No way to tell: offer the button.
  return true
}

const roundBtn =
  'grid size-11 cursor-pointer place-items-center rounded-full bg-black/40 text-white backdrop-blur-md transition-[background-color,scale,opacity] duration-200 hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.94] md:size-10'

/** A speaker with its sound waves; muted, the waves are struck through. */
function Speaker({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 9.5h3l4.5-4v13l-4.5-4h-3z" fill="currentColor" stroke="none" />
      <path d="M14.5 9a4 4 0 0 1 0 6M17 6.5a7.5 7.5 0 0 1 0 11" opacity={muted ? 0.55 : 1} />
      {muted && <path d="M13 6.5 20.5 18" />}
    </svg>
  )
}

export function CaseFilm({
  src,
  poster,
  label,
  duration,
  pill = { circle: 'bg-[var(--accent)]', text: 'text-[var(--ink)]' },
}: {
  src: string
  poster?: string
  /** What the film is, for screen readers. */
  label: string
  /** Running time shown on the play button, e.g. "0:53". */
  duration?: string
  /** The play button's colours: its circle and its words. */
  pill?: { circle: string; text: string }
}) {
  const ref = useRef<Media>(null)
  const [muted, setMuted] = useState(true)
  const [paused, setPaused] = useState(true)
  // Waiting for the visitor: no autoplay here, or the browser refused it.
  const [waiting, setWaiting] = useState(false)
  const [sound, setSound] = useState<boolean | undefined>(undefined)
  const userPaused = useRef(false)
  const inView = useRef(false)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    v.muted = true
    const still = quiet()
    if (still) setWaiting(true)
    const io = new IntersectionObserver(
      ([e]) => {
        inView.current = e.isIntersecting
        if (!e.isIntersecting) {
          if (!v.paused) v.pause()
          return
        }
        if (userPaused.current || (still && v.currentTime === 0)) return
        v.play().catch((err: DOMException) => {
          if (err?.name !== 'NotAllowedError' || !inView.current) return
          if (!v.muted) {
            // Refused with sound (the visitor's choice): keep it muted rather than not at all.
            v.muted = true
            void v.play().catch(() => setWaiting(true))
          } else setWaiting(true)
        })
      },
      { threshold: 0.35 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [src])

  const start = () => {
    const v = ref.current
    if (!v) return
    userPaused.current = false
    setWaiting(false)
    v.muted = false
    void v.play().catch(() => {
      v.muted = true
      void v.play().catch(() => setWaiting(true))
    })
  }
  const toggleSound = () => {
    const v = ref.current
    if (!v) return
    v.muted = !v.muted
    // A deliberate press is a user gesture: if the film was held back, it can start now.
    if (v.paused && !userPaused.current) void v.play().catch(() => undefined)
  }
  const togglePlay = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) {
      userPaused.current = false
      void v.play().catch(() => setWaiting(true))
    } else {
      userPaused.current = true
      v.pause()
    }
  }
  const check = () => {
    const v = ref.current
    if (!v || sound !== undefined) return
    setSound(soundtrack(v))
  }

  return (
    <>
      <video
        ref={ref}
        className="absolute inset-0 size-full cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
        poster={poster || undefined}
        tabIndex={0}
        onClick={togglePlay}
        onKeyDown={(e) => {
          if (e.key !== ' ' && e.key !== 'Enter') return
          e.preventDefault()
          togglePlay()
        }}
        preload="none"
        playsInline
        loop
        muted
        aria-label={`${label}. ${paused ? 'Paused; press to play.' : 'Playing; press to pause.'}`}
        onPlay={() => {
          setPaused(false)
          setWaiting(false)
        }}
        onPause={() => setPaused(true)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        onLoadedMetadata={check}
        onTimeUpdate={check}
      >
        <source src={src} type="video/mp4" />
      </video>
      {waiting && paused ? (
        <button
          type="button"
          onClick={start}
          className="group absolute inset-0 flex cursor-pointer items-end justify-start bg-gradient-to-t from-black/55 via-transparent to-transparent p-5 focus-visible:outline-none sm:p-8"
        >
          <span className={`flex items-center gap-4 rounded-full bg-white py-2 pr-6 pl-2 ${pill.text} transition-transform duration-200 group-hover:-translate-y-0.5 group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-white`}>
            <span aria-hidden className={`grid size-11 place-items-center rounded-full ${pill.circle}`}>
              <svg viewBox="0 0 24 24" className="ml-0.5 size-4 fill-white">
                <path d="M7 4.5v15l13-7.5z" />
              </svg>
            </span>
            <span className="text-[15px] font-semibold">Play the film</span>
            {duration && <span className="font-mono text-[12px] opacity-60">{duration}</span>}
          </span>
        </button>
      ) : (
        sound && (
          // A press here never reaches the film (it would pause it) or anything around it.
          <div
            role="group"
            aria-label="Film controls"
            className="absolute right-3 bottom-3 sm:right-5 sm:bottom-5"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <button type="button" onClick={toggleSound} aria-label="Film sound" aria-pressed={!muted} title={muted ? 'Unmute' : 'Mute'} className={roundBtn}>
              <Speaker muted={muted} />
            </button>
          </div>
        )
      )}
    </>
  )
}
