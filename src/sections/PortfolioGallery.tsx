import { useEffect, useRef } from 'react'
import { AurelQuote } from '../components/AurelQuote'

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

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const easeOut = (t: number) => 1 - (1 - t) ** 3

// Restrained navy-to-lilac tints; each placeholder carries one as a faint glow on deep navy.
const TINTS = ['#001858', '#010172', '#1d2a6b', '#2b2f8f', '#3c3f9e', '#5a5cc0']

type Project = {
  /** Video file for the panel; until it is set, the panel shows the "coming soon" placeholder. */
  video?: string
  /** Still frame shown while the video loads. */
  poster?: string
}

// One entry per panel. Add `video` (and optionally `poster`) here to fill a slot.
const PROJECTS: Project[] = Array.from({ length: PANEL_COUNT }, () => ({}))

/** Minimal play glyph: a thin ring with a solid triangle, nudged right to sit optically centred. */
function PlayIcon() {
  return (
    <svg aria-hidden viewBox="0 0 56 56" className="size-12 sm:size-14">
      <circle cx="28" cy="28" r="27" fill="none" stroke="currentColor" strokeOpacity="0.35" />
      <path d="M24 20.5v15l12-7.5z" fill="currentColor" />
    </svg>
  )
}

/** Project panel: the project's video when it has one, otherwise an editorial video placeholder. */
function Panel({ index, hidden }: { index: number; hidden: boolean }) {
  const n = String(index + 1).padStart(2, '0')
  const { video, poster } = PROJECTS[index]
  return (
    <figure data-panel aria-hidden={hidden || undefined} className="relative m-0 w-(--pw) shrink-0">
      <div
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#000a2e]"
        style={{ backgroundImage: `radial-gradient(120% 90% at 85% 0%, ${TINTS[index % TINTS.length]}99, transparent 60%)` }}
      >
        {video ? (
          // Decorative and non-interactive, so dragging the gallery still works over it.
          <video src={video} poster={poster} autoPlay muted loop playsInline className="pointer-events-none absolute inset-0 size-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-white/85">
            <PlayIcon />
            <span className="text-[10px] leading-none font-medium tracking-[0.24em] text-white/40 uppercase sm:text-[11px]">Video coming soon</span>
          </div>
        )}
        <div aria-hidden className="pointer-events-none absolute inset-[6%] border border-white/12" />
        <span aria-hidden className="absolute top-[6%] left-[6%] translate-x-3 translate-y-2.5 font-mono text-[11px] leading-none tracking-[0.08em] text-white/45">
          {n}
        </span>
      </div>
      <figcaption className="mt-3 flex items-center justify-between text-[14px] leading-[1.4] text-text-sub-1">
        <span>Project {n}</span>
        <span className="text-text-sub-2">Coming soon</span>
      </figcaption>
    </figure>
  )
}

/**
 * Portfolio gallery that follows the hero.
 * - Entrance (from `lg`, motion allowed): as the hero scrolls away, the panel at the centre surfaces
 *   just beneath it, small, and grows to full size while its neighbours reveal outward in turn.
 *   The row is already drifting throughout.
 * - Drift: the row loops right to left on its own, slows while hovered, and can be dragged
 *   (mouse or touch; vertical page scrolling stays native). Releasing hands the drag's speed
 *   back to the drift smoothly. With reduced motion the row is still and only drags.
 */
export function PortfolioGallery() {
  const sectionRef = useRef<HTMLElement>(null)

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
    let drag: { id: number; x: number; t: number; v: number } | null = null
    let entering = false // panel styles currently carry entrance reveals
    let revealOffset = 0 // drift offset when the current entrance began
    let started = false // the first frame starts at full drift speed, with no ramp-up
    let visible = false
    let raf = 0
    let last = 0

    const baseSpeed = () => (reducedMotion.matches ? 0 : Math.max(24, vw * DRIFT))

    const render = (now: number) => {
      raf = 0
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now

      // Entrance progress: 0 when the section reaches the viewport bottom, 1 when its top reaches the top.
      // Snapped to 1 within a px or two, so subpixel scroll positions don't leave it just short.
      const raw = entrance ? clamp01((vh - section.getBoundingClientRect().top) / vh) : 1
      const e = raw > 0.997 ? 1 : easeOut(raw)

      if (!drag) {
        // The row drifts from the moment it surfaces, entrance included; hover eases it down.
        const target = baseSpeed() * (hovering ? HOVER_SPEED : 1)
        if (!started) speed = target
        speed += (target - speed) * (1 - Math.exp(-dt * EASE_RATE))
        offset += speed * dt
      }
      started = true
      const o = ((offset % setW) + setW) % setW
      const t = vw / 2 - pw / 2 - setW - o // copy 2's first panel sits at the centre when o = 0
      strip.style.transform = `translate3d(${t}px, 0, 0)`

      if (entrance && e < 1) {
        const y = lerp(SURFACE_GAP - stageTop, 0, e)
        stage.style.transform = `translate3d(0, ${y}px, 0) scale(${lerp(START_SCALE, 1, e)})`
        if (!entering) revealOffset = offset
        // Reveal by distance from the centre: the centre panel opens downward from a sliver,
        // its neighbours open outward one after another. Distance is measured where each panel
        // was when the entrance began (its position plus the drift since), so roles stay fixed
        // while the row moves, and across loop wraps.
        panels.forEach((p, j) => {
          const d = (t + j * step + pw / 2 - vw / 2 + offset - revealOffset) / step
          const s = surfaces[j]
          if (Math.abs(d) < 0.5) {
            p.style.opacity = ''
            s.style.clipPath = `inset(0 0 ${(1 - clamp01(e / 0.45)) * 100}% 0)`
          } else {
            const r = clamp01((e - 0.2 - (Math.abs(d) - 1) * 0.2) / 0.35)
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

    // Dragging: horizontal only, so touch keeps vertical scrolling (touch-action: pan-y).
    const onDown = (ev: PointerEvent) => {
      if (ev.button !== 0 || drag) return
      drag = { id: ev.pointerId, x: ev.clientX, t: ev.timeStamp, v: 0 }
      strip.setPointerCapture(ev.pointerId)
      section.dataset.dragging = 'true'
      speed = 0
    }
    const onMove = (ev: PointerEvent) => {
      if (!drag || ev.pointerId !== drag.id) return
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
    const onEnter = (ev: PointerEvent) => {
      if (ev.pointerType === 'mouse') hovering = true
    }
    const onLeave = () => {
      hovering = false
    }
    const noDrag = (ev: Event) => ev.preventDefault()

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      start()
    })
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
      strip.removeEventListener('dragstart', noDrag)
    }
  }, [])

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
            <Panel key={j} index={j % PANEL_COUNT} hidden={Math.floor(j / PANEL_COUNT) !== 1} />
          ))}
        </div>
      </div>

      <AurelQuote
        source="technologies"
        className="mt-14 lg:mt-20"
        lines={["Good ideas rarely fail because they weren't ambitious enough,", 'sometimes they fail because nobody stopped', 'to ask the right questions']}
      />
    </section>
  )
}
