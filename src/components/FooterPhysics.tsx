import { useEffect, useRef } from 'react'

const KINDS = [
  { src: '/assets/footer-pen.png', ratio: 480 / 417 },
  { src: '/assets/footer-helmet.png', ratio: 480 / 351 },
]
const PER_KIND = 6

// World, in px and seconds.
const GRAVITY = 1800
const STEP = 1 / 120
const FLOOR_BOUNCE = 0.42
const WALL_BOUNCE = 0.4
const PAIR_BOUNCE = 0.32

type Body = {
  el: HTMLImageElement
  ratio: number
  scale: number // size relative to the base size
  light: number // how strongly it reacts to the cursor
  spin: number // which way it likes to turn
  delay: number // seconds before it is released
  x: number
  y: number
  vx: number
  vy: number
  a: number // rotation, radians
  w: number // angular velocity
  r: number // collision radius against other objects
  rb: number // radius against the walls and floor (a little larger, so the picture is not cut off)
  width: number
  height: number
  active: boolean
  entered: boolean // has been fully inside the area (the ceiling only applies after that)
}

const rng = (seed: number) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/**
 * The footer's playful floor: 12 illustrations (6 pens, 6 helmets) fall in when it scrolls into view, bounce, and
 * settle into piles. The cursor acts like a force field: nearby objects are lifted and pushed, more strongly the
 * closer and the faster it moves. A small custom simulation (circle bodies: gravity, bounce, friction, spin,
 * pairwise collisions, floor and walls) writes straight to each element's transform; it sleeps when everything has
 * settled and pauses when off screen. With reduced motion it only settles the objects once and shows them still.
 */
export function FooterPhysics() {
  const areaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const area = areaRef.current
    if (!area) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const rand = rng(11)
    const imgs = Array.from(area.querySelectorAll<HTMLImageElement>('img'))

    let W = area.clientWidth
    let H = area.clientHeight
    const bodies: Body[] = imgs.map((el, i) => ({
      el,
      ratio: KINDS[i % KINDS.length].ratio,
      scale: 0.78 + rand() * 0.5,
      light: 0.8 + rand() * 0.5,
      spin: rand() < 0.5 ? -1 : 1,
      delay: i * 0.1 + rand() * 0.3,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      a: (rand() - 0.5) * 2,
      w: (rand() - 0.5) * 5,
      r: 0,
      rb: 0,
      width: 0,
      height: 0,
      active: false,
      entered: false,
    }))

    const layout = () => {
      const base = Math.min(150, Math.max(58, W / 9.5))
      for (const b of bodies) {
        b.width = base * b.scale * (b.ratio > 1.3 ? 1.08 : 1)
        b.height = b.width / b.ratio
        b.r = 0.37 * Math.max(b.width, b.height)
        b.rb = 0.45 * Math.max(b.width, b.height)
        b.el.style.width = `${b.width}px`
        b.el.style.height = `${b.height}px`
      }
    }
    const spawn = () => {
      bodies.forEach((b) => {
        b.x = b.rb + rand() * Math.max(1, W - 2 * b.rb)
        b.y = -b.rb - 30 - rand() * H * 0.5
        b.vx = (rand() - 0.5) * 60
        b.vy = rand() * 120
        b.active = false
        b.entered = false
      })
    }
    const render = () => {
      for (const b of bodies) b.el.style.transform = `translate3d(${(b.x - b.width / 2).toFixed(1)}px, ${(b.y - b.height / 2).toFixed(1)}px, 0) rotate(${b.a.toFixed(3)}rad)`
    }

    // Cursor: position, smoothed velocity, and whether it is in the area.
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, on: false, last: 0, pulse: 0 }

    const step = (dt: number) => {
      const reach0 = 175
      const speed = Math.hypot(pointer.vx, pointer.vy)
      const s = Math.min(1, Math.max(speed / 1500, pointer.pulse > 0 ? 0.55 : 0))
      const live = pointer.on || pointer.pulse > 0
      if (pointer.pulse > 0) pointer.pulse -= dt
      pointer.vx *= Math.exp(-7 * dt)
      pointer.vy *= Math.exp(-7 * dt)

      for (const b of bodies) {
        if (!b.active) continue
        b.vy += GRAVITY * dt

        if (live) {
          const dx = b.x - pointer.x
          const dy = b.y - pointer.y
          const dist = Math.hypot(dx, dy) || 1
          const reach = reach0 + b.r * 0.6
          if (dist < reach) {
            const f = (1 - dist / reach) ** 1.6 * b.light
            const nx = dx / dist
            b.vy -= f * (1800 + 3000 + 5000 * s) * dt // lift: enough to beat gravity, more when the cursor is quick
            b.vx += nx * f * (1500 + 4000 * s) * dt
            b.vx += pointer.vx * f * 1.6 * dt
            b.vy += pointer.vy * f * 0.6 * dt
            b.w += (nx * 60 + b.spin * 30) * f * (1 + 3 * s) * dt
          }
        }

        // Air and spin damping, stronger once nearly still so piles settle instead of jittering.
        const sp = Math.hypot(b.vx, b.vy)
        const air = sp < 40 ? 5 : 0.35
        b.vx *= Math.max(0, 1 - air * dt)
        b.w *= Math.max(0, 1 - (sp < 40 ? 6 : 0.6) * dt)

        b.x += b.vx * dt
        b.y += b.vy * dt
        b.a += b.w * dt

        if (b.x - b.rb < 0) {
          b.x = b.rb
          b.vx = Math.abs(b.vx) * WALL_BOUNCE
        } else if (b.x + b.rb > W) {
          b.x = W - b.rb
          b.vx = -Math.abs(b.vx) * WALL_BOUNCE
        }
        if (b.y - b.rb >= 0) b.entered = true
        if (b.entered && b.y - b.rb < 0) {
          b.y = b.rb
          b.vy = Math.abs(b.vy) * 0.35
        }
        if (b.y + b.rb > H) {
          b.y = H - b.rb
          if (b.vy > 0) b.vy = b.vy > 70 ? -b.vy * FLOOR_BOUNCE : 0
          // rolling friction on the floor: slide slows, spin follows the roll
          b.vx *= Math.max(0, 1 - 2.4 * dt)
          b.w += (b.vx / b.rb - b.w) * Math.min(1, 6 * dt)
        }
      }

      // Pairwise collisions (a couple of passes keep small piles stable).
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < bodies.length; i++) {
          const A = bodies[i]
          if (!A.active) continue
          for (let j = i + 1; j < bodies.length; j++) {
            const B = bodies[j]
            if (!B.active) continue
            const dx = B.x - A.x
            const dy = B.y - A.y
            const min = A.r + B.r
            const d2 = dx * dx + dy * dy
            if (d2 >= min * min) continue
            const d = Math.sqrt(d2) || 0.001
            const nx = dx / d
            const ny = dy / d
            const ma = A.r * A.r
            const mb = B.r * B.r
            const push = (min - d) / (ma + mb)
            A.x -= nx * push * mb
            A.y -= ny * push * mb
            B.x += nx * push * ma
            B.y += ny * push * ma
            const rvx = B.vx - A.vx
            const rvy = B.vy - A.vy
            const vn = rvx * nx + rvy * ny
            if (vn < 0) {
              const j2 = (-(1 + PAIR_BOUNCE) * vn) / (1 / ma + 1 / mb)
              A.vx -= (j2 / ma) * nx
              A.vy -= (j2 / ma) * ny
              B.vx += (j2 / mb) * nx
              B.vy += (j2 / mb) * ny
              // a little tangential friction turns into spin
              const vt = rvx * -ny + rvy * nx
              A.w += (vt * 0.5) / A.r
              B.w += (vt * 0.5) / B.r
            }
          }
        }
      }
    }

    const release = (t: number) => {
      for (const b of bodies) if (!b.active && t >= b.delay) b.active = true
    }

    layout()
    spawn()

    // Reduced motion: settle everything once, off screen, and show it still.
    if (reduced) {
      bodies.forEach((b) => {
        b.active = true
        b.y = H * 0.3 + rand() * H * 0.3
        b.entered = true
      })
      for (let i = 0; i < 120 * 6; i++) step(STEP)
      render()
      const ro = new ResizeObserver(() => {
        W = area.clientWidth
        H = area.clientHeight
        layout()
        bodies.forEach((b) => ((b.x = Math.min(Math.max(b.x, b.rb), W - b.rb)), (b.y = Math.min(b.y, H - b.rb))))
        for (let i = 0; i < 120 * 3; i++) step(STEP)
        render()
      })
      ro.observe(area)
      return () => ro.disconnect()
    }

    render()

    let started = false
    let visible = false
    let raf = 0
    let last = 0
    let acc = 0
    let clock = 0
    let calm = 0

    const frame = (now: number) => {
      raf = 0
      acc += Math.min(0.033, (now - last) / 1000)
      last = now
      while (acc >= STEP) {
        clock += STEP
        release(clock)
        step(STEP)
        acc -= STEP
      }
      render()

      let moving = 0
      for (const b of bodies) moving = Math.max(moving, Math.hypot(b.vx, b.vy) + Math.abs(b.w) * b.r * 0.3, b.active ? 0 : 1e3)
      calm = moving < 14 && !pointer.on && pointer.pulse <= 0 ? calm + 1 : 0
      if (calm > 40) return // everything has settled: stop drawing until something disturbs it
      raf = requestAnimationFrame(frame)
    }
    const wake = () => {
      calm = 0
      if (raf || !started || !visible) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting
        if (visible && e.intersectionRatio >= 0.3) started = true
        if (!visible) {
          cancelAnimationFrame(raf)
          raf = 0
        } else wake()
      },
      { threshold: [0, 0.3] },
    )
    io.observe(area)

    const ro = new ResizeObserver(() => {
      W = area.clientWidth
      H = area.clientHeight
      layout()
      bodies.forEach((b) => {
        b.x = Math.min(Math.max(b.x, b.rb), Math.max(b.rb, W - b.rb))
        if (b.entered) b.y = Math.min(b.y, H - b.rb)
      })
      render()
      wake()
    })
    ro.observe(area)

    const local = (e: PointerEvent) => {
      const r = area.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const onMove = (e: PointerEvent) => {
      const p = local(e)
      const now = performance.now()
      if (pointer.on && now > pointer.last) {
        const dt = Math.max(8, now - pointer.last)
        pointer.vx += ((p.x - pointer.x) / dt) * 1000 * 0.5 - pointer.vx * 0.5
        pointer.vy += ((p.y - pointer.y) / dt) * 1000 * 0.5 - pointer.vy * 0.5
      }
      pointer.x = p.x
      pointer.y = p.y
      pointer.last = now
      pointer.on = true
      wake()
    }
    const onLeave = () => {
      pointer.on = false
      wake()
    }
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return
      const p = local(e)
      pointer.x = p.x
      pointer.y = p.y
      pointer.vx = 0
      pointer.vy = -500
      pointer.pulse = 0.3 // a tap tosses the objects around it
      pointer.on = false
      wake()
    }
    area.addEventListener('pointermove', onMove)
    area.addEventListener('pointerleave', onLeave)
    area.addEventListener('pointerdown', onDown)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerleave', onLeave)
      area.removeEventListener('pointerdown', onDown)
    }
  }, [])

  return (
    <div ref={areaRef} aria-hidden className="relative h-[270px] touch-pan-y overflow-hidden select-none md:h-[360px]">
      {Array.from({ length: PER_KIND * KINDS.length }, (_, i) => (
        <img
          key={i}
          alt=""
          src={KINDS[i % KINDS.length].src}
          draggable={false}
          className="pointer-events-none absolute top-0 left-0 max-w-none will-change-transform"
          style={{ transform: 'translate3d(0,-400px,0)' }}
        />
      ))}
    </div>
  )
}
