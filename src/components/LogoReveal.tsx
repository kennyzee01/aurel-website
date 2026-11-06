import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Scroll distance, in viewport heights, the reveal takes while the stage is pinned. */
const TRAVEL = 1.1
/** Share of that distance spent expanding; the rest holds the finished reveal before the pin releases. */
const EXPAND = 0.85
/** Starting size of the reveal triangle, relative to the logo's own outline. */
const START_SCALE = 0.04
/** Starting radius, in px, of the circular reveal. */
const START_RADIUS = 28

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const strokeOpacity = (e: number) => String(clamp(1 - (e - 0.55) / 0.4, 0, 1))
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

type Pt = [number, number]

/** A five-point star with gently rounded corners, outer radius 100, centred on (cx, cy). */
function starPoints(cx: number, cy: number): Pt[] {
  const n = 5
  const v: Pt[] = Array.from({ length: n * 2 }, (_, i) => {
    const rad = i % 2 === 0 ? 100 : 52
    const ang = -Math.PI / 2 + (i * Math.PI) / n
    return [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)]
  })
  const out: Pt[] = []
  v.forEach((p, i) => {
    const a = v[(i + v.length - 1) % v.length]
    const b = v[(i + 1) % v.length]
    const t = i % 2 === 0 ? 0.3 : 0.22 // how far along each edge the rounding starts
    const A: Pt = [p[0] + (a[0] - p[0]) * t, p[1] + (a[1] - p[1]) * t]
    const B: Pt = [p[0] + (b[0] - p[0]) * t, p[1] + (b[1] - p[1]) * t]
    for (let k = 0; k <= 8; k++) {
      const u = k / 8
      out.push([(1 - u) ** 2 * A[0] + 2 * (1 - u) * u * p[0] + u * u * B[0], (1 - u) ** 2 * A[1] + 2 * (1 - u) * u * p[1] + u * u * B[1]])
    }
  })
  return out
}
// Radius of the circle that fits inside that star (its inner edges), used to size the cover scale.
const STAR_INNER = 45

/** Centroid, and the scale at which the triangle (scaled about it) first covers the whole w × h box. */
function coverScale([a, b, c]: [Pt, Pt, Pt], w: number, h: number) {
  const g: Pt = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]
  let need = 1
  for (const [p, q] of [[a, b], [b, c], [c, a]] as const) {
    let nx = q[1] - p[1]
    let ny = p[0] - q[0]
    const len = Math.hypot(nx, ny)
    nx /= len
    ny /= len
    // Face the normal away from the centroid.
    if (nx * (p[0] - g[0]) + ny * (p[1] - g[1]) < 0) {
      nx = -nx
      ny = -ny
    }
    const d = nx * (p[0] - g[0]) + ny * (p[1] - g[1])
    for (const corner of [[0, 0], [w, 0], [0, h], [w, h]]) {
      need = Math.max(need, (nx * (corner[0] - g[0]) + ny * (corner[1] - g[1])) / d)
    }
  }
  return { g, scale: need * 1.04 }
}

type LogoRevealProps = {
  /** The pinned section. For the triangle it must contain a `[data-logo-anchor]` box covering the triangular logo. */
  intro: ReactNode
  /** The section that grows out of the logo (or out of the centre, for the circle). */
  next: ReactNode
  /** `triangle` grows from the logo; `circle` and `star` grow from the centre of the stage. */
  shape?: 'triangle' | 'circle' | 'star'
  /** Id placed at the finished state, so a nav link lands on the revealed section. */
  anchorId?: string
  /** Background classes of the pinned stage (behind `intro`). */
  stageClassName?: string
  /** Colour of the thin stroke that rides the reveal's edge (circle or triangle). */
  ringColor?: string
}

/**
 * Pins `intro` at the end of its scroll, then reveals `next` through a triangle that grows from the logo's
 * rendered position until it covers the viewport; the pin then releases and normal scrolling continues.
 * Progress follows the scroll position, so scrolling back up reverses it.
 * Below 1280px, or with reduced motion, nothing pins: the two sections simply stack.
 * `#studio` is anchored to the finished state, so the nav link lands on the revealed section.
 */
export function LogoReveal({ intro, next, shape = 'triangle', anchorId = 'studio', stageClassName = 'bg-tint', ringColor = '#CFA3DA' }: LogoRevealProps) {
  const circle = shape === 'circle'
  const star = shape === 'star'
  const ringRef = useRef<HTMLDivElement>(null)
  const outlineRef = useRef<SVGSVGElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(
    () => window.matchMedia('(min-width: 1280px)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1280px)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setOn(wide.matches && !reduced.matches)
    wide.addEventListener('change', update)
    reduced.addEventListener('change', update)
    return () => {
      wide.removeEventListener('change', update)
      reduced.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    const wrap = wrapRef.current
    const stage = stageRef.current
    const overlay = overlayRef.current
    const anchor = stage?.querySelector<HTMLElement>('[data-logo-anchor]')
    // The stroke: a ring for the circle, an outlined polygon for the triangle. Both fade out the same way.
    const ring = ringRef.current ?? outlineRef.current
    const poly = outlineRef.current?.querySelector('polygon')
    if (!on || !wrap || !stage || !overlay || (!anchor && shape === 'triangle')) return

    let stageH = 0
    let travel = 1
    let tri: Pt[] = []
    let g: Pt = [0, 0]
    let maxScale = 1
    let cx = 0
    let cy = 0
    let maxR = 1
    let target = 0
    let current = 0
    let raf = 0

    const paint = (e: number) => {
      // Lets the section inside know the reveal has fully landed (e.g. to start its own entrance).
      if (e >= 0.9995) overlay.dataset.revealed = ''
      else delete overlay.dataset.revealed
      if (e <= 0.0005) {
        overlay.style.visibility = 'hidden'
        if (ring) ring.style.visibility = 'hidden'
        return
      }
      overlay.style.visibility = 'visible'
      if (e >= 0.9995) {
        overlay.style.clipPath = 'none'
        if (ring) ring.style.visibility = 'hidden'
        return
      }
      if (circle) {
        // Same exponential growth as the triangle, but a circle about the stage centre.
        const r = START_RADIUS * (maxR / START_RADIUS) ** e
        overlay.style.clipPath = `circle(${r.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`
        if (ring) {
          ring.style.visibility = 'visible'
          ring.style.width = ring.style.height = `${(r * 2).toFixed(1)}px`
          ring.style.opacity = strokeOpacity(e)
        }
        return
      }
      const s0 = star ? START_RADIUS / 100 : START_SCALE
      const s = s0 * (maxScale / s0) ** e
      const xy = tri.map(([x, y]) => [g[0] + s * (x - g[0]), g[1] + s * (y - g[1])])
      overlay.style.clipPath = `polygon(${xy.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ')})`
      if (ring && poly) {
        ring.style.visibility = 'visible'
        ring.style.opacity = strokeOpacity(e)
        poly.setAttribute('points', xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '))
      }
    }

    const frame = () => {
      raf = 0
      current += (target - current) * 0.2
      if (Math.abs(target - current) < 0.0005) current = target
      paint(current)
      if (current !== target) raf = requestAnimationFrame(frame)
    }

    const onScroll = () => {
      // Read the wrapper's position live: content above (images loading) can shift the page after measuring.
      const startY = wrap.getBoundingClientRect().top + window.scrollY + stageH - window.innerHeight
      const p = clamp((window.scrollY - startY) / travel, 0, 1)
      target = easeInOut(clamp(p / EXPAND, 0, 1))
      if (!raf) raf = requestAnimationFrame(frame)
    }

    const measure = () => {
      const vh = window.innerHeight
      const introH = (stage.firstElementChild as HTMLElement).offsetHeight
      const nextH = (overlay.firstElementChild as HTMLElement).offsetHeight
      stageH = Math.max(vh, introH, nextH)
      travel = vh * TRAVEL
      stage.style.height = `${stageH}px`
      // Pin once the stage's bottom meets the viewport bottom (its top when the stage fits the screen).
      stage.style.top = `${Math.min(0, vh - stageH)}px`
      wrap.style.height = `${stageH + travel}px`
      wrap.style.setProperty('--stage-h', `${stageH}px`)

      if (circle) {
        cx = stage.clientWidth / 2
        cy = stageH / 2
        maxR = Math.hypot(cx, cy) * 1.04
        if (ring) {
          ring.style.left = `${cx}px`
          ring.style.top = `${cy}px`
        }
        onScroll()
        return
      }
      if (star) {
        const sx = stage.clientWidth / 2
        const sy = stageH / 2
        tri = starPoints(sx, sy)
        g = [sx, sy]
        maxScale = (Math.hypot(sx, sy) / STAR_INNER) * 1.04
        onScroll()
        return
      }
      // Triangle from the logo's rendered box, relative to the stage (both rects share one frame).
      const s = stage.getBoundingClientRect()
      const a = anchor!.getBoundingClientRect()
      const x = a.left - s.left
      const y = a.top - s.top
      const corners: [Pt, Pt, Pt] = [[x + a.width / 2, y], [x, y + a.height], [x + a.width, y + a.height]]
      tri = corners
      const cover = coverScale(corners, stage.clientWidth, stageH)
      g = cover.g
      maxScale = cover.scale
      onScroll()
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stage)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', onScroll)
      for (const el of [wrap, stage, overlay]) el.removeAttribute('style')
      ring?.removeAttribute('style')
      delete overlay.dataset.revealed
    }
  }, [on, circle, star])

  return (
    <div ref={wrapRef} className="relative">
      <div ref={stageRef} className={on ? `sticky overflow-hidden ${stageClassName}` : ''}>
        {intro}
        {!on && <div id={anchorId} />}
        <div ref={overlayRef} data-reveal-overlay={on ? '' : undefined} className={on ? 'absolute inset-0 z-20 bg-surface' : ''} style={on ? { visibility: 'hidden' } : undefined}>
          {next}
        </div>
        {on && !circle && (
          <svg ref={outlineRef} aria-hidden className="pointer-events-none absolute inset-0 z-30 size-full overflow-visible" style={{ visibility: 'hidden' }}>
            <polygon fill="none" stroke={ringColor} strokeWidth={2} strokeLinejoin="round" />
          </svg>
        )}
        {on && circle && (
          <div
            ref={ringRef}
            aria-hidden
            className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
            style={{ borderColor: ringColor, visibility: 'hidden' }}
          />
        )}
      </div>
      {/* Pinned: the finished reveal sits where the stage releases, so #studio jumps there. */}
      {on && <div id={anchorId} aria-hidden className="pointer-events-none absolute bottom-(--stage-h) left-0 h-px w-px" />}
    </div>
  )
}
