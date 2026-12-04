import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { Button } from '../components/Button'
import { text } from '../components/PageKit'
import { DISCIPLINES, stageLabel, type Discipline, type Project } from '../content/projects'
import { SwipeDeck, type DeckPeek } from '../components/SwipeDeck'
import { Enter } from '../components/Motion'
import { featuredFor, type PortfolioProject } from '../content/portfolio'
import { FILM_PLAYBACK, playback, type FilmMedia } from '../content/media'
import { embedOf, embedUrl, isVideoSrc } from '../cms/media'

const DIVISIONS: Discipline[] = ['studio', 'engineering']

type Feature = Project & { film?: FilmMedia; caseStudy: boolean }

/**
 * A featured project as the player shows it, from its portfolio record (content/portfolio.ts): its film, still and
 * whether its case study is published. A case-study image that is not wide enough for the 16:9 player is shown whole,
 * on the project's tint.
 */
function feature(x: PortfolioProject): Feature {
  const p = x.project
  const narrow = x.study && p.image.width / p.image.height < 1.2
  return { ...p, image: narrow ? { ...p.image, fit: 'contain' as const, bg: x.study!.theme.tint } : p.image, film: x.film, caseStudy: x.caseStudy }
}

/** Each division's Featured Work, in the order set in the admin (content/featured.ts). */
const FEATURED: Record<Discipline, Feature[]> = {
  studio: featuredFor('studio').map(feature),
  engineering: featuredFor('engineering').map(feature),
}
const pad = (n: number) => String(n + 1).padStart(2, '0')
/** The kind of work, followed by the project's stage when it is still in development. */
const typeLine = (p: Project) => [p.type, stageLabel(p.stage)].filter(Boolean).join(' · ')

/** Phones get the swipeable deck instead of the player with previews beneath it. */
const PHONE = '(max-width: 767px)'
function usePhone() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(PHONE)
      m.addEventListener('change', cb)
      return () => m.removeEventListener('change', cb)
    },
    () => window.matchMedia(PHONE).matches,
  )
}

/** A project's picture for a neighbouring card in the phone deck (the film's poster when it has one). */
const peekOf = (p: Feature): DeckPeek =>
  p.film?.poster ? { src: p.film.poster, contain: false, bg: '#000' } : { src: p.image.src, contain: p.image.fit === 'contain', bg: p.image.bg ?? '#ffffff' }

function Chevron({ dir }: { dir: 'prev' | 'next' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-[1.5]">
      <path d={dir === 'prev' ? 'm14.5 5-7 7 7 7' : 'm9.5 5 7 7-7 7'} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Featured-work player, video first: the division selectors on top, then the selected project's film as the largest
 * element (about three quarters of the width from lg up), its "Now playing" details and an always-visible
 * "View case study" button directly beneath, and the division's projects as small previews beside it (below it on
 * smaller screens).
 *
 * - Choosing a division filters the list and loads its first project. The division never changes on its own.
 * - When a film reaches its real end (`ended`), the next project in the same division loads, wrapping to the first.
 * - Projects without a film (or whose film fails to load) show their still image and wait for the visitor:
 *   nothing advances on a timer.
 * - Films play muted once the player is on screen (not with reduced motion), pause when it leaves, and never
 *   resume after the visitor pauses them. Project data comes from `FEATURED` above (content/portfolio.ts).
 * - Each film's playback is set in the admin. By default it autoplays muted and loops without controls (a looping film
 *   doesn't end, so the visitor moves on with the selectors); a small play/pause button stands in for the controls.
 *   GIFs show as images; YouTube and Vimeo films play in their own player.
 */
function FeaturedPlayer() {
  const rootRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const fillRef = useRef<HTMLSpanElement>(null)
  const [division, setDivision] = useState<Discipline>('studio')
  const [at, setAt] = useState(0)
  // Bumped on every load, so even a one-project division restarts cleanly with a fresh element.
  const [run, setRun] = useState(0)
  const [failed, setFailed] = useState<Set<string>>(() => new Set())
  const [inView, setInView] = useState(false)
  const reduced = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches).current
  const userPaused = useRef(false)
  const ourPause = useRef(false)
  const muted = useRef(true)
  const advancing = useRef(false)
  const phone = usePhone()
  // While the phone deck is being dragged, a film that ends waits: it advances on release unless the visitor moved on.
  const dragging = useRef(false)
  const endedDuringDrag = useRef(false)

  const list = FEATURED[division]
  const p = list[Math.min(at, list.length - 1)]
  const d = DISCIPLINES[division]
  const film = p.film && !failed.has(p.film.src) ? p.film : undefined
  const pb = playback(film, FILM_PLAYBACK)
  const embed = film ? embedOf(film.src) : null
  const isVideo = !!film && !embed && isVideoSrc(film.src)
  const autoplay = pb.autoplay && inView && !reduced && !userPaused.current
  const [playing, setPlaying] = useState(false)

  // Positions are worked out from the latest state, so quick repeated clicks each count.
  const n = list.length
  const load = (to: (current: number) => number) => {
    advancing.current = false
    setAt((a) => ((to(a) % n) + n) % n)
    setRun((r) => r + 1)
    if (fillRef.current) fillRef.current.style.width = '0%'
  }
  const choose = (to: (current: number) => number) => {
    userPaused.current = false
    load(to)
  }
  const chooseDivision = (key: Discipline) => {
    if (key === division) return
    userPaused.current = false
    advancing.current = false
    setDivision(key)
    setAt(0)
    setRun((r) => r + 1)
  }

  // Play while on screen, pause when scrolled away (a pause we caused, so it is not taken as the visitor's).
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.45,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (inView && !reduced && !userPaused.current && pb.autoplay)
      v.play().catch(() => {
        // Browsers refuse autoplay with sound: start muted instead.
        if (v.muted) return
        v.muted = true
        void v.play().catch(() => undefined)
      })
    else if (!inView && !v.paused) {
      ourPause.current = true
      v.pause()
    }
  }, [inView, reduced, run, pb.autoplay])

  // A new film starts out paused until it actually plays.
  useEffect(() => setPlaying(false), [run])

  const onEnded = () => {
    if (dragging.current) return void (endedDuringDrag.current = true)
    if (advancing.current) return // one advance per ending
    advancing.current = true
    load((a) => a + 1)
  }

  return (
    <div ref={rootRef} style={{ '--accent': d.accent } as CSSProperties}>
      {/* Top: the section label and the two division selectors. */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
        {/* The homepage eyebrow, as on Independent explorations. */}
        <Enter as="p" className={`m-0 ${text.mono} text-text-sub-1`}>
          <span className="hero-rise inline-block">Featured work</span>
        </Enter>
        <div role="tablist" aria-label="Choose a division" className="-mb-px flex gap-6 sm:gap-10">
          {DIVISIONS.map((key) => {
            const on = key === division
            const dv = DISCIPLINES[key]
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="featured-player"
                    data-sound="select"
                onClick={() => chooseDivision(key)}
                className="group flex min-h-11 cursor-pointer items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo"
              >
                <span
                  aria-hidden
                  className={`h-[2px] shrink-0 rounded-full transition-[width,background-color] duration-500 ease-[cubic-bezier(0.2,0,0,1)] ${on ? 'w-6' : 'w-2.5 bg-fg/20'}`}
                  style={on ? { background: dv.accent } : undefined}
                />
                <span
                  className={`text-[15px] leading-[1.2] tracking-[-0.01em] whitespace-nowrap transition-colors md:text-[16px] lg:text-[17px] ${on ? 'font-medium text-text-main' : 'text-text-sub-2 group-hover:text-text-main'}`}
                >
                  {dv.name}
                </span>
                <span className="font-mono text-[10.5px] text-text-sub-2">{String(FEATURED[key].length).padStart(2, '0')}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* The film leads; the project choices sit beside it from lg up, and below it on smaller screens. */}
      <div className="mt-6 grid gap-y-10 border-t border-fg/10 pt-6 md:mt-8 md:pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,17.5rem)] lg:gap-x-10 xl:gap-x-12">
        <div className="min-w-0">
          {/* Phones: the player is the middle card of a swipeable deck, with the neighbouring projects just showing. */}
          {/* The film, or the project's still when there is no film. 16:9, the films' own shape, so nothing is cropped or stretched. */}
          {(() => {
            const player = (
              <div
                id="featured-player"
                role="tabpanel"
                aria-label={`${d.name}: ${p.title}`}
                className="relative aspect-video w-full overflow-hidden rounded-[16px] border-2 border-navy bg-black shadow-[0_40px_80px_-52px_rgba(0,0,16,0.6)] lg:rounded-[20px]"
              >
                <div key={`${division}-${p.slug}-${run}`} className="fp-feature absolute inset-0">
                  {film && embed ? (
                    // A YouTube or Vimeo film: the platform's player, with the film's playback (autoplay only muted).
                    <iframe
                      src={embedUrl(embed, { ...pb, autoplay: pb.autoplay && inView && !reduced })}
                      title={`${p.title} film`}
                      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      className="absolute inset-0 size-full border-0"
                    />
                  ) : film && !isVideo ? (
                    // A GIF (or other animated image) film.
                    <img src={film.src} alt={`${p.title} film`} draggable={false} className="absolute inset-0 size-full bg-black object-contain" />
                  ) : film ? (
                    <video
                      ref={(v) => {
                        videoRef.current = v
                        if (v) v.muted = pb.muted
                      }}
                      src={film.src}
                      poster={film.poster}
                      controls={pb.controls}
                      loop={pb.loop}
                      playsInline
                      autoPlay={autoplay}
                      preload="metadata"
                      aria-label={`${p.title} film`}
                      onEnded={onEnded}
                      onError={() => setFailed((f) => new Set(f).add(film.src))}
                      onPlay={() => {
                        userPaused.current = false
                        advancing.current = false
                        setPlaying(true)
                      }}
                      onPause={(e) => {
                        if (!ourPause.current && !e.currentTarget.ended) userPaused.current = true
                        ourPause.current = false
                        setPlaying(false)
                      }}
                      onVolumeChange={(e) => (muted.current = e.currentTarget.muted)}
                      onTimeUpdate={(e) => {
                        const v = e.currentTarget
                        if (fillRef.current && v.duration) fillRef.current.style.width = `${(v.currentTime / v.duration) * 100}%`
                      }}
                      className="absolute inset-0 size-full bg-black object-contain"
                    />
                  ) : (
                    <img
                      src={p.image.src}
                      alt={p.image.alt}
                      draggable={false}
                      className={`absolute inset-0 size-full ${p.image.fit === 'contain' ? 'object-contain p-[6%]' : 'object-cover'}`}
                      style={{ background: p.image.bg ?? '#ffffff' }}
                    />
                  )}
                </div>
                {/* Without the browser's controls, a quiet play/pause stands in for them. */}
                {isVideo && !pb.controls && (
                  <button
                    type="button"
                    aria-label={playing ? `Pause the ${p.title} film` : `Play the ${p.title} film`}
                    onClick={() => {
                      const v = videoRef.current
                      if (!v) return
                      if (v.paused) {
                        userPaused.current = false
                        void v.play().catch(() => undefined)
                      } else v.pause()
                    }}
                    className="absolute right-3 bottom-3 z-10 grid size-9 cursor-pointer place-items-center rounded-full bg-black/45 text-white/90 opacity-70 backdrop-blur-sm transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 fill-current">
                      {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}
                    </svg>
                  </button>
                )}
              </div>
            )
            if (!phone || n < 2) return player
            return (
              <SwipeDeck
                prev={peekOf(list[(at - 1 + n) % n])}
                next={peekOf(list[(at + 1) % n])}
                stepKey={`${division}-${p.slug}-${run}`}
                reduced={reduced}
                onStep={(dir) => {
                  endedDuringDrag.current = false
                  choose((a) => a + dir)
                }}
                onDragging={(on) => {
                  dragging.current = on
                  if (on || !endedDuringDrag.current) return
                  endedDuringDrag.current = false
                  // Released without moving to another project: the film that ended moves on now, as it would have.
                  window.setTimeout(onEnded, 0)
                }}
              >
                {player}
              </SwipeDeck>
            )
          })()}

          {/* Directly under the film: what is playing and its progress, with the case study always in view beside them. */}
          <div className="mt-5 md:mt-6">
            <span className="block text-[11px] leading-none font-medium tracking-[0.14em] text-text-main/60 uppercase">Now playing</span>
            {/* Title left, case study right on the title's line; the type sits under the title. On phones the button follows the type.
                Only the text is re-keyed (to fade in per project), so the button never fades out between projects. */}
            <div className="mt-2.5 grid gap-y-1.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-8">
              <span key={`${division}-${p.slug}-title`} className="np-caption block min-w-0 text-[clamp(1.5rem,1.15rem+1.1vw,2.125rem)] leading-[1.05] font-semibold tracking-[-0.03em]" aria-live="polite">
                {p.title}
              </span>
              <span key={`${division}-${p.slug}-type`} className="np-caption block min-w-0 text-[14px] leading-[1.4] text-text-sub-1 sm:col-start-1 sm:text-[15px]">
                {typeLine(p)}
              </span>
              {/* The site's secondary button (as "Explore our works" / "Explore our approach"). From sm up it is centred on the
                  title's line; the negative margin keeps its height from pushing the type further down. */}
              {p.caseStudy && (
              <Button
                href={p.href}
                label="View case study"
                flat
                borderClassName="border-fg/30"
                arrow={false}
                className="mt-3.5 w-fit px-6 py-3 sm:col-start-2 sm:row-start-1 sm:-my-2 sm:self-center"
                labelClassName="text-[16px]"
              />
              )}
            </div>
          </div>
          <div className="mt-4">
            <div className="-ml-2 flex items-center">
              <button
                type="button"
                aria-label="Previous project"
                onClick={() => choose((a) => a - 1)}
                disabled={list.length < 2}
                className="flex size-11 cursor-pointer items-center justify-center text-text-sub-1 transition-colors hover:text-text-main disabled:cursor-default disabled:opacity-30"
              >
                <Chevron dir="prev" />
              </button>
              {list.map((item, i) => (
                <button
                  key={item.slug}
                  type="button"
                  aria-label={`Play ${item.title}`}
                  aria-current={i === at || undefined}
                  onClick={() => choose(() => i)}
                  className="flex h-11 cursor-pointer items-center px-1"
                >
                  <span className="relative block h-[3px] w-8 overflow-hidden rounded-full bg-fg/15 sm:w-10">
                    {i < at && <span className="absolute inset-0 bg-fg" />}
                    {i === at && <span ref={fillRef} className={`absolute inset-y-0 left-0 bg-fg ${isVideo ? '' : 'w-full'}`} style={isVideo ? { width: '0%' } : undefined} />}
                  </span>
                </button>
              ))}
              <button
                type="button"
                aria-label="Next project"
                onClick={() => choose((a) => a + 1)}
                disabled={list.length < 2}
                className="flex size-11 cursor-pointer items-center justify-center text-text-sub-1 transition-colors hover:text-text-main disabled:cursor-default disabled:opacity-30"
              >
                <Chevron dir="next" />
              </button>
            </div>
          </div>
        </div>

        {/* Supporting navigation: small previews. The active one is outlined; the rest stay quiet until hovered. */}
        <nav aria-label={`${d.name} projects`} className="min-w-0 max-md:hidden">
          <p className="flex items-baseline justify-between font-mono text-[10.5px] leading-none tracking-[0.2em] text-text-sub-2 uppercase">
            <span>Projects</span>
            <span className="tracking-normal">
              {pad(at)} / {String(list.length).padStart(2, '0')}
            </span>
          </p>
          <ol key={division} className="fp-swap mt-4 grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-1 lg:gap-2">
            {list.map((item, i) => {
              const on = i === at
              return (
                <li key={item.slug} className="min-w-0">
                  <button
                    type="button"
                    aria-current={on || undefined}
                    aria-controls="featured-player"
                    data-sound="select"
                    onClick={() => choose(() => i)}
                    className={`group flex w-full cursor-pointer flex-col gap-2 rounded-[12px] text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo lg:grid lg:grid-cols-[6.5rem_minmax(0,1fr)] lg:items-center lg:gap-3 lg:p-2 ${on ? 'lg:bg-black/[0.04]' : 'lg:hover:bg-black/[0.025]'}`}
                  >
                    <span
                      className={`relative block aspect-video w-full overflow-hidden rounded-[8px] border transition-[opacity,filter,border-color] duration-500 ease-[cubic-bezier(0.2,0,0,1)] ${
                        on ? 'border-navy opacity-100' : 'border-fg/10 opacity-55 grayscale-[40%] group-hover:opacity-90 group-hover:grayscale-0'
                      }`}
                      style={{ background: item.image.bg ?? '#f0f0f0' }}
                    >
                      <img
                        src={item.film?.poster ?? item.image.src}
                        alt=""
                        decoding="async"
                        draggable={false}
                        className={`absolute inset-0 size-full ${!item.film?.poster && item.image.fit === 'contain' ? 'object-contain p-[6%]' : 'object-cover'}`}
                      />
                    </span>
                    <span className="min-w-0">
                      <span className={`flex items-center gap-1.5 font-mono text-[10px] leading-none ${on ? 'text-text-main' : 'text-text-sub-2'}`}>
                        {pad(i)}
                        {on && <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ background: d.accent }} />}
                        {on && <span className="sr-only">(now playing)</span>}
                      </span>
                      <span
                        className={`mt-1 line-clamp-2 block text-[13px] leading-[1.25] tracking-[-0.01em] transition-colors sm:text-[14px] lg:text-[15px] ${on ? 'font-medium text-text-main' : 'text-text-sub-1 group-hover:text-text-main'}`}
                      >
                        {item.title}
                      </span>
                      <span className="mt-0.5 hidden truncate text-[12px] leading-[1.35] text-text-sub-2 lg:block">{typeLine(item)}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>
      </div>
    </div>
  )
}

/** The featured-work section that follows the homepage gallery. */
export function Showreel() {
  return (
    <section id="about" aria-label="Featured work" className="relative bg-surface">
      {/* Plain white throughout: no blobs, glows or fades. */}
      <div className="relative mx-auto max-w-[1440px] px-4 pt-12 pb-20 sm:px-6 md:px-10 md:pt-16 md:pb-24 xl:px-[100px] xl:pt-[110px] xl:pb-[130px]">
        <FeaturedPlayer />
      </div>
    </section>
  )
}
