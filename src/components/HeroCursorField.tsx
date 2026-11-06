import { useEffect, useRef } from 'react'
import { HERO_MESSAGES } from '../content/heroMessages'

/*
  Cursor interaction for the hero's open areas (desktop, fine pointer only).

  - A faint field of horizontal lines bends in a soft ripple around the cursor,
    drawn on one canvas. The animation loop only runs while the ripple is visible.
  - One short message is revealed near the cursor at a time.
  - Nothing happens over the badge, heading, paragraph or buttons: elements marked
    [data-hero-protect] get a generous padded no-go zone. The area where the
    illustration's puzzle strips begin ([data-hero-art]) is also excluded.
  - Pointer moves only store coordinates; all reads and drawing happen once per frame.
  - prefers-reduced-motion: no ripple, messages simply fade in and out.
*/

const PROTECT_PAD = 56 // px around each protected element
const EDGE_PAD = 40 // px from the hero's left/right edges
const RIPPLE_RADIUS = 210
const LINE_GAP = 12
const AMPLITUDE = 3 // px, maximum line displacement
const SWITCH_DISTANCE = 280 // px the cursor must travel before the message changes
const SWITCH_MIN_MS = 2200 // minimum time a message stays up
const REVEAL_DWELL_MS = 260 // time in an open area before the first message appears
const HIDE_DELAY_MS = 420 // grace period after leaving an open area
const FADE_MS = 360

type Rect = { l: number; t: number; r: number; b: number }

function shuffle<T>(list: readonly T[], avoidFirst?: T): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  if (a.length > 1 && a[0] === avoidFirst) [a[0], a[1]] = [a[1], a[0]]
  return a
}

const hit = (r: Rect, x: number, y: number) => x >= r.l && x <= r.r && y >= r.t && y <= r.b
const overlaps = (a: Rect, b: Rect) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t

export function HeroCursorField() {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const msgRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const msg = msgRef.current
    const section = root?.closest('section')
    if (!root || !canvas || !msg || !section) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Layout, in root-relative px. Refreshed on enter and on resize.
    let width = 0
    let height = 0
    let zones: Rect[] = []
    let openBottom = 0 // open areas stop where the puzzle strips begin
    let dpr = 1

    const measure = () => {
      const box = root.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = box.width
      height = box.height
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
      }
      zones = [...section.querySelectorAll<HTMLElement>('[data-hero-protect]')].map((el) => {
        const r = el.getBoundingClientRect()
        return { l: r.left - box.left - PROTECT_PAD, t: r.top - box.top - PROTECT_PAD, r: r.right - box.left + PROTECT_PAD, b: r.bottom - box.top + PROTECT_PAD }
      })
      const art = section.querySelector<HTMLElement>('[data-hero-art]')?.getBoundingClientRect()
      openBottom = art ? art.top - box.top + art.width * 0.16 : height
    }

    const isOpen = (x: number, y: number) =>
      x > EDGE_PAD && x < width - EDGE_PAD && y > 24 && y < openBottom && !zones.some((z) => hit(z, x, y))

    // Messages: a shuffled deck, never the same one twice in a row.
    let deck = shuffle(HERO_MESSAGES)
    let lastMessage: string | undefined
    const nextMessage = () => {
      if (deck.length === 0) deck = shuffle(HERO_MESSAGES, lastMessage)
      lastMessage = deck.shift()
      return lastMessage ?? ''
    }

    // Pointer state, written by events and read once per frame.
    let pointerX = -1
    let pointerY = -1
    let pointerInside = false

    // Animation state.
    let raf = 0
    let smoothX = 0
    let smoothY = 0
    let intensity = 0
    let lastDrawn: Rect | null = null
    let openSince = 0
    let closedSince = 0
    let shown = false
    let shownAt = 0
    let shownX = 0
    let shownY = 0
    let swapTimer = 0

    // Messages keep at least MSG_CLEAR px from protected elements.
    const MSG_CLEAR = 32
    const placeMessage = (x: number, y: number): { left: number; top: number } | null => {
      const w = msg.offsetWidth
      const h = msg.offsetHeight
      const gap = 18
      const clamp = (left: number) => Math.min(Math.max(left, EDGE_PAD), width - EDGE_PAD - w)
      const lefts = [x + gap, x - w - gap, x - w / 2].map(clamp)
      const tops = [y - h - gap, y + gap]
      const shrink = PROTECT_PAD - MSG_CLEAR
      for (const top of tops) {
        for (const left of lefts) {
          const box = { l: left, t: top, r: left + w, b: top + h }
          if (box.t < 24 || box.b > openBottom) continue
          if (!zones.some((z) => overlaps({ l: z.l + shrink, t: z.t + shrink, r: z.r - shrink, b: z.b - shrink }, box))) return { left, top }
        }
      }
      return null
    }

    const reveal = (x: number, y: number) => {
      msg.textContent = nextMessage()
      const spot = placeMessage(x, y)
      if (!spot) {
        // No room here; put the message back so it is used next time.
        if (lastMessage) deck.unshift(lastMessage)
        return false
      }
      msg.style.left = `${spot.left}px`
      msg.style.top = `${spot.top}px`
      msg.dataset.state = 'shown'
      shown = true
      shownAt = performance.now()
      shownX = x
      shownY = y
      return true
    }

    const dismiss = () => {
      msg.dataset.state = 'hidden'
      shown = false
    }

    const swap = (x: number, y: number) => {
      dismiss()
      window.clearTimeout(swapTimer)
      swapTimer = window.setTimeout(() => {
        swapTimer = 0
        if (pointerInside && isOpen(pointerX, pointerY)) reveal(pointerX, pointerY)
      }, FADE_MS)
      shownX = x
      shownY = y
    }

    const updateMessage = (now: number, open: boolean) => {
      if (open) {
        closedSince = 0
        if (!openSince) openSince = now
        if (!shown) {
          // No room at this spot: wait another dwell period before trying again.
          if (now - openSince > REVEAL_DWELL_MS && !swapTimer && !reveal(pointerX, pointerY)) openSince = now
        } else if (now - shownAt > SWITCH_MIN_MS && Math.hypot(pointerX - shownX, pointerY - shownY) > SWITCH_DISTANCE) {
          shownAt = now
          swap(pointerX, pointerY)
        }
      } else {
        openSince = 0
        if (!closedSince) closedSince = now
        if (shown && now - closedSince > HIDE_DELAY_MS) dismiss()
      }
    }

    const drawRipple = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (lastDrawn) ctx.clearRect(lastDrawn.l, lastDrawn.t, lastDrawn.r - lastDrawn.l, lastDrawn.b - lastDrawn.t)
      lastDrawn = null
      if (intensity < 0.01) return

      const R = RIPPLE_RADIUS
      const cx = smoothX
      const cy = smoothY
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R)
      grad.addColorStop(0, `rgba(0, 0, 16, ${0.085 * intensity})`)
      grad.addColorStop(0.6, `rgba(0, 0, 16, ${0.035 * intensity})`)
      grad.addColorStop(1, 'rgba(0, 0, 16, 0)')
      ctx.strokeStyle = grad
      ctx.lineWidth = 1
      ctx.beginPath()
      const t = now * 0.0022
      const first = Math.ceil((cy - R) / LINE_GAP) * LINE_GAP
      for (let ly = first; ly <= cy + R; ly += LINE_GAP) {
        const dy = ly - cy
        const span = Math.sqrt(Math.max(R * R - dy * dy, 0))
        for (let x = cx - span, i = 0; x <= cx + span; x += 6, i++) {
          const d = Math.hypot(x - cx, dy)
          const fall = 1 - d / R
          const y = ly + AMPLITUDE * intensity * fall * fall * Math.sin(d * 0.055 - t)
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
      }
      ctx.stroke()
      const pad = AMPLITUDE + 2
      lastDrawn = { l: cx - R - pad, t: cy - R - pad, r: cx + R + pad, b: cy + R + pad }

      // Fade the ripple out of the protected zones and the illustration with a soft edge.
      const SOFT = 20
      const cutouts = [...zones, { l: -1e4, t: openBottom, r: 1e4, b: 1e4 }].filter((z) => overlaps(z, lastDrawn!))
      if (cutouts.length) {
        ctx.save()
        ctx.globalCompositeOperation = 'destination-out'
        ctx.filter = `blur(${SOFT}px)`
        ctx.fillStyle = '#000'
        for (const z of cutouts) ctx.fillRect(z.l + SOFT, z.t + SOFT, z.r - z.l - SOFT * 2, z.b - z.t - SOFT * 2)
        ctx.filter = 'none'
        for (const z of cutouts) ctx.fillRect(z.l + SOFT * 2, z.t + SOFT * 2, z.r - z.l - SOFT * 4, z.b - z.t - SOFT * 4)
        ctx.restore()
      }
    }

    const frame = (now: number) => {
      raf = 0
      const open = pointerInside && isOpen(pointerX, pointerY)
      updateMessage(now, open)

      if (!reducedMotion.matches) {
        smoothX += (pointerX - smoothX) * 0.14
        smoothY += (pointerY - smoothY) * 0.14
        intensity += ((open ? 1 : 0) - intensity) * 0.07
        drawRipple(now)
      }

      // Keep running while something is still settling or visible.
      if (pointerInside || intensity > 0.01 || lastDrawn) raf = requestAnimationFrame(frame)
    }

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const box = root.getBoundingClientRect()
      pointerX = e.clientX - box.left
      pointerY = e.clientY - box.top
      kick()
    }
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      measure()
      onMove(e)
      smoothX = pointerX
      smoothY = pointerY
      pointerInside = true
      kick()
    }
    const onLeave = () => {
      pointerInside = false
      kick()
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(section)
    section.addEventListener('pointerenter', onEnter)
    section.addEventListener('pointermove', onMove, { passive: true })
    section.addEventListener('pointerleave', onLeave)

    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(swapTimer)
      ro.disconnect()
      section.removeEventListener('pointerenter', onEnter)
      section.removeEventListener('pointermove', onMove)
      section.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    // Spans the full viewport width (the parent stage is capped at 1440px); the section clips it.
    <div ref={rootRef} aria-hidden className="pointer-events-none absolute inset-y-0 left-[calc(50%-50vw)] z-[5] w-screen">
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      <p ref={msgRef} data-state="hidden" className="hero-msg absolute top-0 left-0 m-0 w-max max-w-[200px] font-sans text-[10px] leading-[1.5] tracking-[0.04em] text-balance text-text-sub-2" />
    </div>
  )
}
