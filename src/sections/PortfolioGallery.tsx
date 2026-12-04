import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AurelQuote } from '../components/AurelQuote'
import { embedOf, isVideoSrc } from '../cms/media'
import { PORTFOLIO_PANELS, panelName, type GalleryPanel } from '../content/gallery'
import { findPortfolio } from '../content/portfolio'

// The expanded player is its own chunk, fetched when a visitor first points at (or focuses) a video.
const loadPlayer = () => import('../components/ProjectVideoPlayer')
const ProjectVideoPlayer = lazy(loadPlayer)

const PANEL_COUNT = 6
/** Three copies of the set, so the loop always has panels on both sides of the viewport. */
const COPIES = 3
/** Gap below the hero where the first panel surfaces, in px. */
const SURFACE_GAP = 32
/** Panel scale when it first surfaces. */
const START_SCALE = 0.4
/** Drift speed as a fraction of the viewport width per second (min 24px/s). */
const DRIFT = 0.025
/** Share of the drift kept while the pointer is over the gallery. */
const HOVER_SPEED = 0.15
/** How quickly speed eases towards its target (per second); lower is gentler. */
const EASE_RATE = 2.5
/** Pointer travel (px) before a press becomes a drag; less than this is a click, which opens the video. */
const DRAG_SLOP = 6
/** How far beyond the viewport a panel's video is prepared, as a share of the viewport: sideways, and vertically. */
const NEAR_X = 0.5
const NEAR_Y = 0.25
/** Extra sideways distance, as a share of the viewport, before a panel that has its video lets it go. */
const KEEP_X = 0.5

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const easeOut = (t: number) => 1 - (1 - t) ** 3

// Restrained navy-to-lilac tints; each placeholder carries one as a faint glow on deep navy.
const TINTS = ['#001858', '#010172', '#1d2a6b', '#2b2f8f', '#3c3f9e', '#5a5cc0']

/**
 * Where a panel is, as the drift loop sees it: 0 far away (no video element at all), 1 approaching (video element
 * mounted, fetching only its metadata), 2 on screen (playing).
 */
type Zone = 0 | 1 | 2

/** Whether previews may play on their own: not with reduced motion, nor with the browser's data saver on. */
function previewsMayPlay() {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !conn?.saveData
}

/** The preview's sources, lightest suitable first; the full film is the last resort. */
function previewSources(panel: GalleryPanel) {
  const p = panel.preview ?? {}
  const list: Array<{ src: string; type?: string }> = []
  if (p.mobile && window.matchMedia('(max-width: 767px)').matches) list.push({ src: p.mobile, type: 'video/mp4' })
  if (p.webm) list.push({ src: p.webm, type: 'video/webm' })
  if (p.mp4) list.push({ src: p.mp4, type: 'video/mp4' })
  list.push({ src: panel.src })
  return list
}

/** Minimal play glyph: a thin ring with a solid triangle, nudged right to sit optically centred. */
function PlayIcon() {
  return (
    <svg aria-hidden viewBox="0 0 56 56" className="size-12 sm:size-14">
      <circle cx="28" cy="28" r="27" fill="none" stroke="currentColor" strokeOpacity="0.35" />
      <path d="M24 20.5v15l12-7.5z" fill="currentColor" />
    </svg>
  )
}

/**
 * The living preview inside a panel: its poster at once, then, when the panel comes near and previews may play, a
 * muted, looping, inline video that fades in once it is actually playing. Each panel loops on its own. A YouTube or
 * Vimeo slot shows its poster (or the platform's thumbnail) and plays only in the expanded player.
 */
function PanelPreview({ panel, zone, held }: { panel: GalleryPanel; zone: Zone; held: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const [mayPlay] = useState(previewsMayPlay)
  const [failed, setFailed] = useState(false)
  const [playing, setPlaying] = useState(false)
  useEffect(() => setFailed(false), [panel.src])
  const embed = embedOf(panel.src)
  const direct = !embed && isVideoSrc(panel.src)
  const still = panel.poster || embed?.thumb || ''
  const mounted = direct && mayPlay && !failed && zone > 0
  const sources = useMemo(() => (direct ? previewSources(panel) : []), [direct, panel])
  const wantPlay = zone === 2 && !held
  const want = useRef(wantPlay)
  want.current = wantPlay

  // Muted is set on the element itself before every play, as autoplay policies check the live state.
  const play = useCallback(() => {
    const v = video.current
    if (!v || !want.current || !v.paused) return
    v.muted = v.defaultMuted = true
    void v.play().catch(() => undefined) // refused (e.g. low-power mode): the poster stays; `canplay` tries again
  }, [])
  useEffect(() => {
    const v = video.current
    if (!v) return
    if (wantPlay) play()
    else if (!v.paused) v.pause()
  }, [wantPlay, mounted, play])
  // Leaving: a removed <video> keeps its player, buffer and connection until garbage collection, so each pass of the
  // loop left another behind and the panels arriving later (Projects 5 and 6 first among them) waited on the rest.
  // Emptying it releases them at once. A failed video gets another try the next time its panel comes near.
  useEffect(() => {
    if (!mounted) {
      setPlaying(false)
      return
    }
    const v = video.current
    return () => {
      if (!v) return
      v.pause()
      v.replaceChildren()
      v.removeAttribute('src')
      v.load()
    }
  }, [mounted])
  useEffect(() => {
    if (zone === 0) setFailed(false)
  }, [zone])

  return (
    <>
      {still && <img src={still} alt="" decoding="async" draggable={false} className="pointer-events-none absolute inset-0 size-full object-cover" />}
      {mounted && (
        <video
          ref={video}
          muted
          loop
          playsInline
          disablePictureInPicture
          preload="metadata"
          aria-hidden
          tabIndex={-1}
          data-playing={playing || undefined}
          onPlaying={() => setPlaying(true)}
          onCanPlay={play}
          onError={() => setFailed(true)}
          className="panel-video pointer-events-none absolute inset-0 size-full object-cover"
        >
          {sources.map((s, i) => (
            <source key={s.src} src={s.src} type={s.type} onError={i === sources.length - 1 ? () => setFailed(true) : undefined} />
          ))}
        </video>
      )}
      {(embed || (!still && !mounted)) && (
        <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center text-white/85">
          <PlayIcon />
        </span>
      )}
    </>
  )
}

/** One project slot: its preview, number and name. Clicking it (without dragging) opens the expanded player. */
function Panel({ index, hidden, zone, held, onOpen }: { index: number; hidden: boolean; zone: Zone; held: boolean; onOpen: (i: number) => void }) {
  const n = String(index + 1).padStart(2, '0')
  // The slots come from content/gallery.ts (managed in the admin: Project Videos › Homepage gallery).
  const panel = PORTFOLIO_PANELS[index] ?? { src: '' }
  const name = panelName(panel, index, panel.project ? findPortfolio(panel.project)?.title : '')
  const surface = 'relative block aspect-[16/10] w-full overflow-hidden bg-[#000a2e]'
  const style = { backgroundImage: `radial-gradient(120% 90% at 85% 0%, ${TINTS[index % TINTS.length]}99, transparent 60%)` }
  const frame = (
    <>
      <span aria-hidden className="pointer-events-none absolute inset-[6%] border border-white/12" />
      <span aria-hidden className="absolute top-[6%] left-[6%] translate-x-3 translate-y-2.5 font-mono text-[11px] leading-none tracking-[0.08em] text-white/45">
        {n}
      </span>
    </>
  )
  return (
    <figure data-panel aria-hidden={hidden || undefined} className="relative m-0 w-(--pw) shrink-0">
      {panel.src ? (
        <button
          type="button"
          tabIndex={hidden ? -1 : undefined}
          onClick={() => onOpen(index)}
          onPointerEnter={() => void loadPlayer()}
          onFocus={() => void loadPlayer()}
          aria-label={`Play the ${name} video`}
          aria-haspopup="dialog"
          className={`${surface} cursor-pointer border-0 p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06B211] group-data-dragging:cursor-grabbing`}
          style={style}
        >
          <PanelPreview panel={panel} zone={zone} held={held} />
          {frame}
        </button>
      ) : (
        <div className={surface} style={style}>
          {panel.poster ? (
            <img src={panel.poster} alt={panel.alt ?? ''} decoding="async" draggable={false} className="absolute inset-0 size-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-white/85">
              <PlayIcon />
              <span className="text-[10px] leading-none font-medium tracking-[0.24em] text-white/40 uppercase sm:text-[11px]">Video coming soon</span>
            </div>
          )}
          {frame}
        </div>
      )}
      <figcaption className="mt-3 flex items-center justify-between text-[14px] leading-[1.4] text-text-sub-1">
        <span>{name}</span>
        {!panel.src && <span className="text-text-sub-2">Coming soon</span>}
      </figcaption>
    </figure>
  )
}

/**
 * Portfolio gallery that follows the hero: the six homepage project videos.
 * - Entrance (from `lg`, motion allowed): as the hero scrolls away, the panel at the centre surfaces
 *   just beneath it, small, and grows to full size while its neighbours reveal outward in turn.
 *   The row is already drifting throughout.
 * - Drift: the row loops right to left on its own, slows while hovered, and can be dragged
 *   (mouse or touch; vertical page scrolling stays native). Releasing hands the drag's speed
 *   back to the drift smoothly. With reduced motion the row is still and only drags.
 * - Videos: the drift loop knows where every panel is, so it also tells each one its zone (far, near, on screen).
 *   Only panels near the viewport get a video element, and only those on screen play; the rest show their poster.
 *   A click (a press that didn't turn into a drag) opens the expanded player, which pauses the row's videos.
 */
export function PortfolioGallery() {
  const sectionRef = useRef<HTMLElement>(null)
  const [zones, setZones] = useState<Zone[]>(() => Array(PANEL_COUNT * COPIES).fill(0))
  const [open, setOpen] = useState<number | null>(null)
  const close = useCallback(() => setOpen(null), [])

  useEffect(() => {
    const section = sectionRef.current
    const stage = section?.querySelector<HTMLElement>('[data-stage]')
    const strip = section?.querySelector<HTMLElement>('[data-strip]')
    if (!section || !stage || !strip) return
    const panels = [...strip.querySelectorAll<HTMLElement>('[data-panel]')]
    const surfaces = panels.map((p) => p.firstElementChild as HTMLElement)

    const wide = window.matchMedia('(min-width: 1024px)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let entrance = false
    let vw = 0
    let vh = 0
    let pw = 0 // panel width
    let step = 0 // panel width + gap
    let setW = 0 // width of one full set of panels
    let stageTop = 0 // stage offset within the section

    let offset = 0 // px the row has drifted
    let speed = 0 // current px/s (positive moves content left)
    let hovering = false
    let focused = false
    // A press: it becomes a drag (`live`) once it has travelled DRAG_SLOP px; `dragged` then swallows the click.
    let drag: { id: number; x: number; t: number; v: number; x0: number; live: boolean } | null = null
    let dragged = false
    let entering = false // panel styles currently carry entrance reveals
    let revealOffset = 0 // drift offset when the current entrance began
    let started = false // the first frame starts at full drift speed, with no ramp-up
    let visible = false
    let raf = 0
    let last = 0
    let zoneKey = '' // the zones last handed to React, so it only re-renders when one changes
    let placed: Zone[] = panels.map(() => 0) // the zones as of the last frame

    const baseSpeed = () => (reducedMotion.matches ? 0 : Math.max(24, vw * DRIFT))

    const publishZones = (next: Zone[]) => {
      placed = next
      const key = next.join('')
      if (key === zoneKey) return
      zoneKey = key
      setZones(next)
    }

    const render = (now: number) => {
      raf = 0
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      const rect = section.getBoundingClientRect()

      // Entrance progress: 0 when the section reaches the viewport bottom, 1 when its top reaches the top.
      // Snapped to 1 within a px or two, so subpixel scroll positions don't leave it just short.
      const raw = entrance ? clamp01((vh - rect.top) / vh) : 1
      const e = raw > 0.997 ? 1 : easeOut(raw)

      if (!drag?.live) {
        // The row drifts from the moment it surfaces, entrance included; hover or focus eases it down.
        const target = baseSpeed() * (hovering || focused ? HOVER_SPEED : 1)
        if (!started) speed = target
        speed += (target - speed) * (1 - Math.exp(-dt * EASE_RATE))
        offset += speed * dt
      }
      started = true
      const o = ((offset % setW) + setW) % setW
      const t = vw / 2 - pw / 2 - setW - o // copy 2's first panel sits at the centre when o = 0
      strip.style.transform = `translate3d(${t}px, 0, 0)`

      // Each panel's zone, from where the drift (and the entrance's scale, about the centre) has put it on screen.
      // A panel that already has its video keeps it until it is KEEP_X further out, so one lingering at the edge of
      // the near band (or dragged back and forth across it) doesn't create and discard its video again and again.
      const scale = entrance && e < 1 ? lerp(START_SCALE, 1, e) : 1
      const nearY = rect.top < vh * (1 + NEAR_Y) && rect.bottom > -vh * NEAR_Y
      const onY = rect.top < vh && rect.bottom > 0
      publishZones(
        panels.map((_, j) => {
          const x = vw / 2 + (t + j * step - vw / 2) * scale
          const right = x + pw * scale
          const near = NEAR_X + (placed[j] ? KEEP_X : 0)
          if (!nearY || right < -vw * near || x > vw * (1 + near)) return 0
          return onY && right > 0 && x < vw ? 2 : 1
        }),
      )

      if (entrance && e < 1) {
        const y = lerp(SURFACE_GAP - stageTop, 0, e)
        stage.style.transform = `translate3d(0, ${y}px, 0) scale(${lerp(START_SCALE, 1, e)})`
        if (!entering) revealOffset = offset
        // Reveal by distance from the centre: the centre panel opens downward from a sliver,
        // its neighbours open outward one after another. Distance is measured where each panel
        // was when the entrance began (its position plus the drift since), so roles stay fixed
        // while the row moves, and across loop wraps. A panel the drift or a drag has since brought nearer the centre
        // reveals as its new place asks (never less than a first neighbour), so no panel sits hidden on screen.
        panels.forEach((p, j) => {
          const now = (t + j * step + pw / 2 - vw / 2) / step
          const d = now + (offset - revealOffset) / step
          const s = surfaces[j]
          if (Math.abs(d) < 0.5) {
            p.style.opacity = ''
            s.style.clipPath = `inset(0 0 ${(1 - clamp01(e / 0.45)) * 100}% 0)`
          } else {
            const dist = Math.min(Math.abs(d), Math.max(1, Math.abs(now)))
            const r = clamp01((e - 0.2 - (dist - 1) * 0.2) / 0.35)
            p.style.opacity = String(r)
            s.style.clipPath = d > 0 ? `inset(0 ${(1 - r) * 100}% 0 0)` : `inset(0 0 0 ${(1 - r) * 100}%)`
          }
        })
        entering = true
      } else if (entering) {
        stage.style.transform = ''
        for (const el of [...panels, ...surfaces]) {
          el.style.opacity = ''
          el.style.clipPath = ''
        }
        entering = false
      }

      if (visible) raf = requestAnimationFrame(render)
    }

    const start = () => {
      if (!raf && visible) {
        last = 0
        raf = requestAnimationFrame(render)
      }
    }

    const measure = () => {
      entrance = wide.matches && !reducedMotion.matches
      vw = document.documentElement.clientWidth
      vh = window.innerHeight
      pw = panels[0].offsetWidth
      step = panels[1].offsetLeft - panels[0].offsetLeft
      setW = step * PANEL_COUNT
      stageTop = stage.offsetTop
      stage.style.transformOrigin = `${vw / 2}px 0`
      if (!entrance && entering) {
        stage.style.transform = ''
        for (const el of [...panels, ...surfaces]) {
          el.style.opacity = ''
          el.style.clipPath = ''
        }
        entering = false
      }
      start()
    }

    // Dragging: horizontal only, so touch keeps vertical scrolling (touch-action: pan-y). The pointer is only captured
    // once a press has moved, so a plain click still reaches the panel under it.
    const onDown = (ev: PointerEvent) => {
      if (ev.button !== 0 || drag?.live) return
      drag = { id: ev.pointerId, x: ev.clientX, t: ev.timeStamp, v: 0, x0: ev.clientX, live: false }
      dragged = false
      speed = 0
    }
    const onMove = (ev: PointerEvent) => {
      if (!drag || ev.pointerId !== drag.id) return
      if (!drag.live) {
        if (Math.abs(ev.clientX - drag.x0) < DRAG_SLOP) return
        drag.live = dragged = true
        strip.setPointerCapture(ev.pointerId)
        section.dataset.dragging = 'true'
      }
      const dx = ev.clientX - drag.x
      const dtMs = Math.max(1, ev.timeStamp - drag.t)
      offset -= dx
      drag.v = lerp(drag.v, (-dx / dtMs) * 1000, 0.4) // smoothed release velocity, px/s
      drag.x = ev.clientX
      drag.t = ev.timeStamp
    }
    const onUp = (ev: PointerEvent) => {
      if (!drag || ev.pointerId !== drag.id) return
      // Carry the throw into the drift, which then eases back to its normal pace.
      speed = reducedMotion.matches ? 0 : Math.max(-3000, Math.min(3000, drag.v))
      drag = null
      delete section.dataset.dragging
    }
    // A drag ends in a click on whatever is under the pointer: swallow it so it doesn't open a video.
    const onClick = (ev: MouseEvent) => {
      if (!dragged) return
      dragged = false
      ev.preventDefault()
      ev.stopPropagation()
    }
    const onEnter = (ev: PointerEvent) => {
      if (ev.pointerType === 'mouse') hovering = true
    }
    const onLeave = () => {
      hovering = false
      if (drag && !drag.live) drag = null
    }
    const onFocus = () => (focused = strip.contains(document.activeElement))
    const noDrag = (ev: Event) => ev.preventDefault()

    // Running a little before the section arrives lets the nearest videos get ready.
    const io = new IntersectionObserver(
      (entries) => {
        // A fast scroll can deliver several changes at once: the last is the current one.
        visible = entries[entries.length - 1].isIntersecting
        if (!visible) publishZones(panels.map(() => 0))
        start()
      },
      { rootMargin: `${NEAR_Y * 100}% 0px` },
    )
    io.observe(section)

    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(panels[0])
    window.addEventListener('resize', measure)
    wide.addEventListener('change', measure)
    reducedMotion.addEventListener('change', measure)
    strip.addEventListener('pointerdown', onDown)
    strip.addEventListener('pointermove', onMove)
    strip.addEventListener('pointerup', onUp)
    strip.addEventListener('pointercancel', onUp)
    strip.addEventListener('pointerenter', onEnter)
    strip.addEventListener('pointerleave', onLeave)
    strip.addEventListener('click', onClick, true)
    strip.addEventListener('focusin', onFocus)
    strip.addEventListener('focusout', onFocus)
    strip.addEventListener('dragstart', noDrag)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      resize.disconnect()
      window.removeEventListener('resize', measure)
      wide.removeEventListener('change', measure)
      reducedMotion.removeEventListener('change', measure)
      strip.removeEventListener('pointerdown', onDown)
      strip.removeEventListener('pointermove', onMove)
      strip.removeEventListener('pointerup', onUp)
      strip.removeEventListener('pointercancel', onUp)
      strip.removeEventListener('pointerenter', onEnter)
      strip.removeEventListener('pointerleave', onLeave)
      strip.removeEventListener('click', onClick, true)
      strip.removeEventListener('focusin', onFocus)
      strip.removeEventListener('focusout', onFocus)
      strip.removeEventListener('dragstart', noDrag)
    }
  }, [])

  const current = open === null ? null : PORTFOLIO_PANELS[open]
  const record = current?.project ? findPortfolio(current.project) : undefined

  return (
    <section
      ref={sectionRef}
      id="work-gallery"
      aria-label="Selected work"
      className="group relative flex flex-col justify-center overflow-x-clip bg-page py-12 [--pw:78vw] sm:[--pw:52vw] lg:min-h-screen lg:py-24 lg:[--pw:min(40vw,66vh)]"
    >
      <div data-stage>
        <div
          data-strip
          className="flex w-max cursor-grab touch-pan-y gap-6 select-none will-change-transform group-data-dragging:cursor-grabbing lg:gap-[4vw]"
        >
          {Array.from({ length: PANEL_COUNT * COPIES }, (_, j) => (
            <Panel key={j} index={j % PANEL_COUNT} hidden={Math.floor(j / PANEL_COUNT) !== 1} zone={zones[j]} held={open !== null} onOpen={setOpen} />
          ))}
        </div>
      </div>

      <AurelQuote
        source="technologies"
        className="mt-14 lg:mt-20"
        lines={["Good ideas rarely fail because they weren't ambitious enough,", 'sometimes they fail because nobody stopped', 'to ask the right questions']}
      />

      {current?.src && (
        <Suspense fallback={null}>
          <ProjectVideoPlayer
            key={open}
            src={current.src}
            poster={current.poster}
            title={panelName(current, open!, record?.title)}
            href={record && record.caseStudy && !record.hidden ? record.href : undefined}
            onClose={close}
          />
        </Suspense>
      )}
    </section>
  )
}
