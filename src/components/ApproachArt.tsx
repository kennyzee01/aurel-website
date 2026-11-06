import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import {
  Box,
  Cylinder,
  Dot,
  FaceY,
  Flat,
  LAV,
  LAV_DEEP,
  LAV_TINT,
  LAVENDER,
  MONO,
  NAVY,
  NAVY_FILL,
  NEUTRAL,
  PLATE,
  Seg,
  arcXY,
  hair,
  line,
  pathOf,
  poly,
  pt,
  trace,
  type V3,
} from './iso'

/*
  "The ascent": the hero illustration of The way we build (/approach).

  Four plinths rise as a flight of steps, one stage of the work on each, read from the front up to the back:
    01 Explore    the idea (a lavender sphere) on open ground, with survey stakes marking the directions considered:
                  two explored and left, one flagged lavender, where the route sets off.
    02 Design     a drafting sheet: a dashed layout with one decision filled in lavender, and a set square.
    03 Build      a gantry lowers the one lavender module into the last empty slot of an assembly.
    04 Refine     the finished screen, with the earlier versions behind it as fading outlines, each a different shape.
  One dashed lavender route climbs the steps, along each top and up each riser, and the idea travels it: from the
  sphere on the first step to the button on the finished screen. Lavender is only ever the idea, at every stage.

  Same isometric kit, palette and line rules as the Studio hero and the homepage drawings (see iso.tsx).
  Motion (see "Approach ascent" in index.css): the plinths step up in order on load, then the route and the
  travelling idea appear. Reduced motion shows the finished drawing, still.
*/

/** Plinths: each 70 x 70, 80 apart going back (y), each one step higher. */
const W = 70
const STEP = 80
const TOPS = [18, 36, 54, 72]
const Y0 = [0, 1, 2, 3].map((k) => -k * STEP)
/** The route runs straight up the flight at x = 56. */
const RX = 56

/** A point on plinth k's top surface, in that plinth's own coordinates (u across, v front-to-back from its back edge). */
const on = (k: number, u: number, v: number, dz = 0): V3 => [u, Y0[k] + v, TOPS[k] + dz]

const ROUTE: V3[] = [
  on(0, 20, 50),
  on(0, RX, 50),
  [RX, Y0[0], TOPS[0]],
  [RX, Y0[1] + W, TOPS[0]],
  [RX, Y0[1] + W, TOPS[1]],
  [RX, Y0[1], TOPS[1]],
  [RX, Y0[2] + W, TOPS[1]],
  [RX, Y0[2] + W, TOPS[2]],
  [RX, Y0[2], TOPS[2]],
  [RX, Y0[3] + W, TOPS[2]],
  [RX, Y0[3] + W, TOPS[3]],
  on(3, RX, 42),
  on(3, 42, 42),
]

function useMotionOK() {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setOk(!mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  return ok
}

/** A stage name engraved along a plinth's right-hand face, reading up the flight. */
function Engraving({ k, n, label }: { k: number; n: string; label: string }) {
  const [x, y] = pt([W, Y0[k] + W - 7, Math.min(6.5, TOPS[k] / 2 - 2.5)])
  return (
    <text transform={`matrix(0.866 -0.5 0 1 ${x.toFixed(2)} ${y.toFixed(2)})`} fontFamily={MONO} fontSize={6.2} letterSpacing={1.1} fill={NAVY}>
      <tspan fillOpacity={0.45}>{n} </tspan>
      <tspan fillOpacity={0.85}>{label}</tspan>
    </text>
  )
}

/** A plinth, its shadow on the ground, and what stands on it. Steps in on load, in order. */
function Step({ k, children }: { k: number; children?: ReactNode }) {
  return (
    <g className="wb-step" style={{ '--i': k } as CSSProperties}>
      <Box x={0} y={Y0[k]} z={0} w={W} d={W} h={TOPS[k]} fill={NEUTRAL} />
      {children}
    </g>
  )
}

/** The plank across the gap between plinth k and the next one up. */
const Bridge = ({ k }: { k: number }) => <Box x={RX - 5} y={Y0[k] - (STEP - W)} z={TOPS[k] - 2} w={10} d={STEP - W} h={2} fill={PLATE} className="wb-step" style={{ '--i': k + 0.5 } as CSSProperties} />

/** A survey stake with a small flag. */
function Stake({ u, v, chosen = false }: { u: number; v: number; chosen?: boolean }) {
  const [x, y, z] = on(0, u, v)
  return (
    <g>
      <Box x={x - 0.8} y={y - 0.8} z={z} w={1.6} d={1.6} h={13} />
      <FaceY x={x + 0.8} y={y} z={z + 8} w={7} h={4.5} fill={chosen ? LAV : 'var(--iso-paper)'} {...line} />
    </g>
  )
}

function Explore() {
  const sphere = pt(on(0, 20, 50, 7.5))
  return (
    <>
      {/* The ground being looked over: faint rings around the idea. */}
      <g fill="none" {...hair} strokeOpacity={0.14}>
        {[8, 13, 18].map((r) => (
          <path key={r} d={pathOf(arcXY(20, 50, TOPS[0], r, 180, 360 + 45, 40))} />
        ))}
      </g>
      {/* Directions considered and left. */}
      <g {...hair} strokeOpacity={0.4} strokeDasharray="2 2.5">
        <Seg a={on(0, 20, 50)} b={on(0, 10, 14)} />
        <Seg a={on(0, 20, 50)} b={on(0, 33, 10)} />
      </g>
      <Stake u={10} v={14} />
      <Stake u={33} v={10} />
      <Stake u={62} v={30} chosen />
      <Cylinder cx={20} cy={50} z={TOPS[0]} r={4} h={2.5} fill={NEUTRAL} />
      <circle cx={sphere[0]} cy={sphere[1]} r={5} fill={LAV} {...line} />
    </>
  )
}

function Design() {
  const k = 1
  const R = (u0: number, u1: number, v0: number, v1: number) => ({ x: u0, y: Y0[k] + v0, z: TOPS[k], w: u1 - u0, d: v1 - v0 })
  // The set square: a thin right-angled plate, its long edge facing us.
  const sq = { a: on(k, 33, 41, 2), b: on(k, 49, 41, 2), c: on(k, 33, 61, 2) }
  const low = (p: V3): V3 => [p[0], p[1], p[2] - 2]
  return (
    <>
      <Flat {...R(6, 46, 8, 62)} fill="var(--iso-paper)" {...line} />
      <g {...hair} strokeOpacity={0.1}>
        {[14, 22, 30, 38].map((u) => (
          <Seg key={u} a={on(k, u, 8)} b={on(k, u, 62)} />
        ))}
      </g>
      <g fill="none" {...line} strokeWidth={0.9} strokeDasharray="3 2.5" strokeOpacity={0.8}>
        <Flat {...R(10, 42, 12, 18)} />
        <Flat {...R(10, 42, 22, 38)} />
        <Flat {...R(26, 42, 43, 49)} />
      </g>
      <Flat {...R(10, 22, 43, 49)} fill={LAV} {...line} />
      <g {...line}>
        <polygon points={poly([sq.b, sq.c, low(sq.c), low(sq.b)])} fill={NAVY} />
        <polygon points={poly([sq.a, sq.b, sq.c])} fill={NEUTRAL.right} />
        <polygon points={poly([on(k, 37, 45, 2), on(k, 41.5, 45, 2), on(k, 37, 50.5, 2)])} fill="var(--iso-paper)" />
      </g>
    </>
  )
}

function Build() {
  const k = 2
  const T = TOPS[k]
  const mod = (u: number, v: number) => <Box x={u} y={Y0[k] + v} z={T} w={14} d={16} h={8} />
  return (
    <>
      <Box x={30.5} y={Y0[k] + 6} z={T} w={3} d={3} h={40} />
      {mod(10, 16)}
      {mod(10, 34)}
      <Flat x={25} y={Y0[k] + 16} z={T} w={14} d={16} fill="none" {...line} strokeDasharray="2 2" strokeOpacity={0.55} />
      {mod(25, 34)}
      <Box x={25} y={Y0[k] + 16} z={T + 20} w={14} d={16} h={8} fill={LAVENDER} />
      <Seg a={on(k, 32, 24, 28)} b={on(k, 32, 24, 40)} {...line} />
      <Box x={30} y={Y0[k] + 22} z={T + 37} w={4} d={4} h={3} fill={NAVY_FILL} />
      <Box x={30.5} y={Y0[k] + 6} z={T + 40} w={3} d={58} h={3} />
      <Box x={30.5} y={Y0[k] + 61} z={T} w={3} d={3} h={40} />
    </>
  )
}

function Refine() {
  const k = 3
  const T = TOPS[k]
  const face = Y0[k] + 34
  return (
    <>
      {/* Earlier versions, fading back: each a different proportion. */}
      <g fill="none" {...line} strokeDasharray="3 3">
        <FaceY x={16} y={Y0[k] + 12} z={T} w={30} h={30} strokeOpacity={0.22} />
        <FaceY x={10} y={Y0[k] + 19} z={T} w={44} h={34} strokeOpacity={0.35} />
        <FaceY x={14} y={Y0[k] + 26} z={T} w={36} h={46} strokeOpacity={0.5} />
      </g>
      {/* The finished screen. */}
      <Box x={12} y={face - 4} z={T} w={40} d={4} h={40} fill={{ top: 'var(--iso-paper)', right: NEUTRAL.right, left: 'var(--iso-paper)' }} />
      <FaceY x={15} y={face} z={T + 31} w={34} h={6} fill={NAVY} {...line} />
      <FaceY x={15} y={face} z={T + 16} w={34} h={12} fill={LAV_TINT} {...line} />
      <g {...hair} strokeOpacity={0.45} strokeWidth={1}>
        <Seg a={[19, face, T + 24]} b={[42, face, T + 24]} />
        <Seg a={[19, face, T + 20]} b={[36, face, T + 20]} />
      </g>
      <Seg a={[15, face, T + 9]} b={[28, face, T + 9]} {...line} strokeOpacity={0.5} />
      <Box x={33} y={face} z={T + 6} w={15} d={2} h={6} fill={LAVENDER} />
    </>
  )
}

export function ApproachArt({ className = '' }: { className?: string }) {
  const motion = useMotionOK()
  const route = pathOf(ROUTE)
  // Shadows on the ground, falling to the right: each plinth's footprint swept by its height.
  const shadow = (k: number) => {
    const [sx, sy] = [TOPS[k] * 0.62, TOPS[k] * 0.12]
    const [y0, y1] = [Y0[k], Y0[k] + W]
    return poly([[W, y0, 0], [W + sx, y0 + sy, 0], [W + sx, y1 + sy, 0], [W, y1, 0]])
  }
  return (
    <div className={`wb-ascent ${className}`}>
      <svg
        viewBox="-88 -252 416 364"
        role="img"
        aria-label="An isometric flight of four plinths, one stage of the work on each: explore, where an idea sits among survey stakes marking the directions considered; design, a drafting sheet with one decision filled in; build, a gantry lowering the last module into place; and refine, a finished screen with earlier versions fading behind it. A dashed lavender route climbs the steps from the idea to the finished screen."
        className="block size-full overflow-visible"
      >
        {/* The ground, and the plinths' shadows on it. */}
        <Box x={-8} y={Y0[3] - 8} z={-3} w={W + 58} d={3 * STEP + W + 16} h={3} fill={PLATE} className="wb-ground" />
        <g className="wb-ground" fill={NAVY} fillOpacity={0.06}>
          {[3, 2, 1, 0].map((k) => (
            <polygon key={k} points={shadow(k)} />
          ))}
        </g>

        {/* Back to front, so each step stands in front of the one above it. */}
        <Step k={3}>
          <Refine />
          <Engraving k={3} n="04" label="REFINE" />
        </Step>
        <Bridge k={2} />
        <Step k={2}>
          <Build />
          <Engraving k={2} n="03" label="BUILD" />
        </Step>
        <Bridge k={1} />
        <Step k={1}>
          <Design />
          <Engraving k={1} n="02" label="DESIGN" />
        </Step>
        <Bridge k={0} />
        <Step k={0}>
          <Explore />
          <Engraving k={0} n="01" label="EXPLORE" />
        </Step>

        {/* The route the idea takes, and the idea taking it. */}
        <g className="wb-route">
          <path d={route} {...trace} strokeWidth={1.6} />
          <Dot at={ROUTE[ROUTE.length - 1]} r={2.4} fill={LAV_DEEP} />
          <Seg a={ROUTE[ROUTE.length - 1]} b={[40.5, Y0[3] + 36, TOPS[3] + 6]} stroke={LAV_DEEP} strokeWidth={1} strokeDasharray="1.5 2" vectorEffect="non-scaling-stroke" />
          {motion && (
            <circle r={3} fill={LAV} {...line} opacity={0}>
              <animateMotion path={route} dur="9s" begin="2.4s" repeatCount="indefinite" calcMode="paced" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.06;0.92;1" dur="9s" begin="2.4s" repeatCount="indefinite" />
            </circle>
          )}
        </g>
      </svg>
    </div>
  )
}
