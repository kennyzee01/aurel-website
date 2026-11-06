import { useEffect, useState, type CSSProperties } from 'react'
import { BODY, PEAK } from './markPaths'

/**
 * Opening sequence, "good thinking changes everything" (the choreography lives in index.css, under "Preloader").
 * index.html decides before first paint that it plays (`html[data-intro="wait"]`: every load of the homepage) and draws
 * its first frame. When the build has finished AND the critical assets are ready (or have timed out) twelve panels grow
 * over the composition and break apart onto the hero, whose entrance is held until then. Internal navigation never
 * replays it.
 */

const BUILD_MS = 2800 // statement read, mark drawn, locked and held: the earliest the panels may open
const BUILD_REDUCED_MS = 300
const READY_TIMEOUT_MS = 3500 // never wait longer than this for assets
const HERO_RELEASE_MS = 700 // hero starts as the first panels open (they cover until ~530ms, part from ~540ms)
const EXIT_MS = 1600 // last panel clears (740 + 800, plus slack)


const root = () => document.documentElement
const settle = (p: Promise<unknown> | undefined) => (p ?? Promise.resolve()).catch(() => undefined)

/** Resolves when the fonts and hero artwork are ready, or after `READY_TIMEOUT_MS`; never rejects. */
function criticalAssets(): Promise<void> {
  const fonts = document.fonts
    ? Promise.all([settle(document.fonts.load('600 16px Geist')), settle(document.fonts.load('400 16px "Geist Mono"'))])
    : Promise.resolve()
  const art = new Image()
  art.src = root().getAttribute('data-theme') === 'dark' ? '/assets/hero-hands-dark.png?v=3' : '/assets/hero-hands.png'
  const loaded = Promise.all([fonts, settle(art.decode?.())]).then(() => undefined)
  const timeout = new Promise<void>((r) => window.setTimeout(r, READY_TIMEOUT_MS))
  return Promise.race([loaded, timeout])
}

export function Preloader() {
  // Decided once, before first paint, by the inline script in index.html.
  const [active] = useState(() => root().getAttribute('data-intro') === 'wait')
  const [phase, setPhase] = useState<'build' | 'exit'>('build')
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!active) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timers: number[] = []
    let cancelled = false
    root().setAttribute('data-intro', 'build')

    const built = new Promise<void>((r) => timers.push(window.setTimeout(r, reduced ? BUILD_REDUCED_MS : BUILD_MS)))
    void Promise.all([built, criticalAssets()]).then(() => {
      if (cancelled) return
      setPhase('exit')
      const exitMs = reduced ? 300 : EXIT_MS
      // Release the held hero entrance as the panels part, so the two read as one movement.
      timers.push(
        window.setTimeout(
          () => {
            root().setAttribute('data-intro', 'go')
          },
          reduced ? 0 : HERO_RELEASE_MS,
        ),
        window.setTimeout(() => {
          root().removeAttribute('data-intro')
          setDone(true)
        }, exitMs),
      )
    })
    return () => {
      cancelled = true
      timers.forEach(window.clearTimeout)
    }
  }, [active])

  if (!active || done) return null

  return (
    <div className="pl-root" data-phase={phase} role="status" aria-label="Loading Aurel">
      <div className="pl-canvas">
        <i className="pl-axis pl-axis-h" />
        <i className="pl-axis pl-axis-v" />
        <i className="pl-dot" />
        <p className="pl-line" aria-hidden>
          {STATEMENT.map((w, i) => (
            <span key={w} className="pl-w">
              <span style={{ '--i': i } as CSSProperties}>{w}</span>
            </span>
          ))}
        </p>
        <div className="pl-stage" aria-hidden>
          <i className="pl-fr pl-fr-t" />
          <i className="pl-fr pl-fr-r" />
          <i className="pl-fr pl-fr-b" />
          <i className="pl-fr pl-fr-l" />
          {/* Studio: the mark's peak, trailing layered copies of itself. */}
          <div className="pl-sys pl-stu">
            {ECHOES.map(([e, o]) => (
              <Piece key={e} d={PEAK} className="pl-echo" style={{ '--e': e, '--eo': o } as CSSProperties} />
            ))}
            <Piece d={PEAK} className="pl-peak" />
            <span className="pl-label" style={{ '--c': '#cfa3da' } as CSSProperties}>
              STUDIO
            </span>
          </div>
          {/* Engineering: the mark's body, running on fine rails. */}
          <div className="pl-sys pl-eng">
            {[0, 1, 2].map((r) => (
              <i key={r} className="pl-rail" data-g={r === 1 ? '' : undefined} style={{ '--r': r } as CSSProperties} />
            ))}
            <Piece d={BODY} />
            <span className="pl-label" style={{ '--c': '#06b211' } as CSSProperties}>
              ENGINEERING
            </span>
          </div>
        </div>
      </div>
      {PANELS.map((p, i) => (
        <div
          key={i}
          className={`pl-sheet ${i < 6 ? 'pl-l' : 'pl-r'}`}
          data-k={p.shrink ? 'shrink' : undefined}
          style={
            {
              '--m': p.m,
              '--mw': p.mw,
              '--c': p.c,
              '--ch': p.ch,
              '--o': `${p.o}%`,
              '--cd': `${p.cd}ms`,
              '--pd': `${p.pd}ms`,
              '--tm': p.tm ?? 0,
              '--tc': p.tc ?? 0,
            } as CSSProperties
          }
        />
      ))}
      <i className="pl-seam" />
    </div>
  )
}

interface Panel {
  m: number // start along the approach axis, % of the screen
  mw: number // size along it
  c: number // start across it, %
  ch: number // size across it
  o: number // cross-axis edge it grows from (and retracts to): 0, 50 or 100
  cd: number // ms: when it grows over the composition (centre first)
  pd: number // ms: when it leaves
  tm?: number // slide along the axis, % of its own size
  tc?: number // slide across it, % of its own size
  shrink?: boolean // retract instead of sliding
}

/**
 * Twelve panels: the first six tile the near half (0-50), the last six the far half (50-100). Both halves have the same
 * rhythm, a split pair beside a full-height strip, but with their own proportions, so they balance without mirroring.
 * Near half, from the outside in: full 14, split 12 (38/62), full 8, split 16 (60/40).
 * Far half, from the centre out: split 15 (45/55), full 9, split 12 (65/35), full 14.
 */
const PANELS: Panel[] = [
  { m: 0, mw: 14, c: 0, ch: 100, o: 50, cd: 150, pd: 700, tm: -101 },
  { m: 14, mw: 12, c: 0, ch: 38, o: 0, cd: 100, pd: 620, tc: -101 },
  { m: 14, mw: 12, c: 38, ch: 62, o: 100, cd: 100, pd: 660, tc: 101 },
  { m: 26, mw: 8, c: 0, ch: 100, o: 0, cd: 50, pd: 580, shrink: true },
  { m: 34, mw: 16, c: 0, ch: 60, o: 100, cd: 0, pd: 540, tc: -101 },
  { m: 34, mw: 16, c: 60, ch: 40, o: 0, cd: 0, pd: 560, tc: 101 },
  { m: 50, mw: 15, c: 0, ch: 45, o: 100, cd: 0, pd: 560, tc: -101 },
  { m: 50, mw: 15, c: 45, ch: 55, o: 0, cd: 0, pd: 580, tc: 101 },
  { m: 65, mw: 9, c: 0, ch: 100, o: 100, cd: 50, pd: 620, shrink: true },
  { m: 74, mw: 12, c: 0, ch: 65, o: 0, cd: 100, pd: 700, tc: -101 },
  { m: 74, mw: 12, c: 65, ch: 35, o: 100, cd: 100, pd: 640, tc: 101 },
  { m: 86, mw: 14, c: 0, ch: 100, o: 50, cd: 150, pd: 740, tm: 101 },
]

const STATEMENT = ['Good', 'thinking', 'changes', 'everything.']

/** Echo copies of the peak: [distance in gaps, peak opacity]. */
const ECHOES: [number, number][] = [
  [1, 0.55],
  [2, 0.32],
  [3, 0.16],
]

/**
 * One of the mark's two paths, drawn in the mark's own coordinate space in the current colour: a hairline outline that
 * traces itself (`.pl-ol`), then the solid fill that sweeps in over it (`.pl-fl`). Echoes are fill only.
 */
function Piece({ d, className = '', style, lines = true }: { d: string; className?: string; style?: CSSProperties; lines?: boolean }) {
  const box = '0 0 42.3073 38.8664'
  return (
    <span className={`pl-pc ${className}`} style={style}>
      {lines && (
        <svg className="pl-piece pl-ol" viewBox={box}>
          <path d={d} pathLength={1} />
        </svg>
      )}
      <svg className="pl-piece pl-fl" viewBox={box} fill="currentColor">
        <path d={d} />
      </svg>
    </span>
  )
}
