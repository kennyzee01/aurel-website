import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import {
  Box,
  Cylinder,
  Dot,
  FaceX,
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

  type V3,
} from './iso'

/*
  "One foundation": the About page hero illustration.

  A navy core stands at the back, carrying the Aurel mark. Two platforms reach forward from it on navy bridges:
    Studio (left, lavender)       an interface screen, a vector curve being drawn with its handles, a swatch deck.
    Engineering (right, green)    a distribution board, a pendant light with its pool of light, a floor plan sheet.
  From each platform a dashed line runs back across its bridge and up the core, the two side by side, and they
  meet in one hub on top: two disciplines, one way of thinking. Lavender only marks the design side, green only
  the engineering side; navy is what holds them together.

  Same isometric kit, palette and line rules as the Studio hero, the homepage drawings and The way we build
  (see iso.tsx). Motion (see "About foundation" in index.css): on load the ground settles, the core rises, the
  platforms rise either side, then the two lines appear and a point travels each one into the hub. Reduced motion
  shows the finished drawing, still.
*/

const GREEN = 'var(--iso-green)'
const GREEN_TINT = 'var(--iso-green-tint)'

/** Platform and core heights. */
const T = 22
const CORE_H = 66

/* Footprints (x, y, w, d). The core sits at the back; the platforms are in front of it, left and right. */
const CORE = { x: 80, y: 80, w: 40, d: 40 }
const STUDIO = { x: 68, y: 136, w: 64, d: 64 }
const ENG = { x: 136, y: 68, w: 64, d: 64 }

/** The two routes back to the core: across each bridge, up the core's front faces, into the hub on top. */
const HUB: V3 = [100, 100, CORE_H + 3]
const LAV_ROUTE: V3[] = [
  [81, 147, T],
  [81, 141, T],
  [112, 141, T],
  [112, 120, T],
  [112, 120, CORE_H],
  HUB,
]
const GREEN_ROUTE: V3[] = [
  [145, 80, T],
  [140, 80, T],
  [140, 112, T],
  [120, 112, T],
  [120, 112, CORE_H],
  HUB,
]

/** The Aurel mark's two shapes (public/assets/logo-mark.svg), 42.3 x 38.9. */
const MARK = [
  'M26.5176 9.78703C26.9243 10.1408 30.0825 16.1793 30.5412 17.0272L42.3073 38.8434C38.3787 38.8846 34.3904 38.8422 30.4569 38.8485C38.6404 36.3778 39.4618 26.1314 30.007 26.2632C25.555 26.3252 21.7529 29.6036 18.8177 32.7543C18.3594 33.2314 17.8961 33.7035 17.4277 34.1705C15.0907 36.4979 12.5868 38.4128 9.17938 38.7853C8.15127 38.8977 6.92055 38.8608 5.87323 38.8599L0 38.8501C2.65834 35.1553 4.95284 31.5916 8.66566 28.8925C13.8847 25.0986 18.1006 25.2853 24.2151 25.3795C26.9204 25.4212 29.1435 25.2757 31.8948 25.7112C27.1439 24.1286 24.7268 22.851 21.9039 18.5332C23.4721 15.6731 24.9601 12.6789 26.5176 9.78703Z',
  'M21.2805 0C21.9304 0.660214 25.4002 7.5152 26.1294 8.85131C23.4526 13.8193 20.4571 19.6433 17.9413 24.7164C13.8853 24.7178 9.38289 27.3883 6.34767 29.9109C5.53647 30.5427 4.35183 31.8147 3.60944 32.5898L21.2805 0Z',
]

const COS = Math.cos(Math.PI / 6)
const f2 = (n: number) => n.toFixed(2)

/** Something drawn flat on an upright face. `plane` y: the face looks left (runs along x); x: it looks right (runs along y, reading towards -y). */
function OnFace({ plane, at, scale = 1, children }: { plane: 'x' | 'y'; at: V3; scale?: number; children: ReactNode }) {
  const [ex, ey] = pt(at)
  const m = plane === 'y' ? [COS * scale, 0.5 * scale, 0, scale] : [COS * scale, -0.5 * scale, 0, scale]
  return <g transform={`matrix(${m.map(f2).join(' ')} ${f2(ex)} ${f2(ey)})`}>{children}</g>
}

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

/** A block's shadow on the ground, falling to the right (as in The way we build). */
function shadow(b: { x: number; y: number; w: number; d: number }, h: number) {
  const [sx, sy] = [h * 0.62, h * 0.12]
  const x = b.x + b.w
  return poly([[x, b.y, 0], [x + sx, b.y + sy, 0], [x + sx, b.y + b.d + sy, 0], [x, b.y + b.d, 0]])
}

/** Rises into place on load, in order. */
const Rise = ({ i, children }: { i: number; children: ReactNode }) => (
  <g className="ab-rise" style={{ '--i': i } as CSSProperties}>
    {children}
  </g>
)

/* ------------------------------------------------------------------------------------------------------------ */

function Core() {
  const { x, y, w, d } = CORE
  const top = CORE_H
  return (
    <>
      <Box x={x} y={y} z={0} w={w} d={d} h={top} fill={NAVY_FILL} />
      {/* A plinth line near the base, and a rim at the top: a building, not a block. */}
      <g stroke="var(--iso-paper)" strokeOpacity={0.22} strokeWidth={0.8} vectorEffect="non-scaling-stroke">
        <Seg a={[x, y + d, 6]} b={[x + w, y + d, 6]} />
        <Seg a={[x + w, y, 6]} b={[x + w, y + d, 6]} />
        <Seg a={[x, y + d, top - 5]} b={[x + w, y + d, top - 5]} />
        <Seg a={[x + w, y, top - 5]} b={[x + w, y + d, top - 5]} />
      </g>
      {/* The Aurel mark, set into the left face. */}
      <OnFace plane="y" at={[x + 5, y + d, top - 14]} scale={0.56}>
        {MARK.map((p) => (
          <path key={p.slice(0, 12)} d={p} fill="var(--iso-paper)" />
        ))}
      </OnFace>
      {/* Its name along the right face. */}
      <OnFace plane="x" at={[x + w, y + d - 13, top - 12]}>
        <text fontFamily={MONO} fontSize={5.4} letterSpacing={1.4} fill="var(--iso-paper)" fillOpacity={0.7}>
          AUREL
        </text>
      </OnFace>
    </>
  )
}

/* ------------------------------------------------------------------------------------------------------------ */

function Studio() {
  const { x, y, w, d } = STUDIO
  // The screen stands along the platform's back-left edge, facing the core.
  const SX = x + 9
  const Y0 = y + 10
  const Y1 = y + 54
  const face = (y0: number, y1: number, z0: number, z1: number, props: Record<string, unknown>) => <FaceX x={SX} y={y0} z={T + z0} d={y1 - y0} h={z1 - z0} {...props} />
  // The curve being drawn: a cubic on the floor, with its two anchors and their handles.
  const P0: V3 = [x + 20, y + 54, T]
  const C0: V3 = [x + 20, y + 34, T]
  const C1: V3 = [x + 34, y + 40, T]
  const P1: V3 = [x + 46, y + 20, T]
  const bez = (t: number): V3 => {
    const u = 1 - t
    return [0, 1, 2].map((k) => u * u * u * P0[k] + 3 * u * u * t * C0[k] + 3 * u * t * t * C1[k] + t * t * t * P1[k]) as V3
  }
  const curvePts = Array.from({ length: 33 }, (_, i) => bez(i / 32))
  const Anchor = ({ at, on = false }: { at: V3; on?: boolean }) => <Flat x={at[0] - 2} y={at[1] - 2} z={T} w={4} d={4} fill={on ? LAV : 'var(--iso-paper)'} {...line} strokeWidth={0.9} />
  const Handle = ({ a, b }: { a: V3; b: V3 }) => (
    <g>
      <Seg a={a} b={b} {...hair} strokeOpacity={0.5} />
      <Dot at={b} r={1.6} fill="var(--iso-paper)" {...line} strokeWidth={0.8} />
    </g>
  )

  return (
    <>
      <Box x={x} y={y} z={0} w={w} d={d} h={T} fill={{ top: LAV_TINT, right: NEUTRAL.right, left: NEUTRAL.left }} />
      <OnFace plane="y" at={[x + 6, y + d, 9.5]}>
        <text fontFamily={MONO} fontSize={5.6} letterSpacing={0.7} fill={NAVY}>
          <tspan fillOpacity={0.45}>01 </tspan>
          <tspan fillOpacity={0.85}>STUDIO</tspan>
        </text>
      </OnFace>

      {/* The curve. */}
      <Handle a={P0} b={C0} />
      <Handle a={P1} b={C1} />
      <path d={pathOf(curvePts)} fill="none" {...line} strokeWidth={1.4} />
      <Anchor at={P0} />
      <Anchor at={P1} on />

      {/* The screen: a header, an image, a few lines, one lavender action. */}
      <Box x={SX - 3} y={Y0} z={T} w={3} d={Y1 - Y0} h={40} fill={{ top: 'var(--iso-paper)', right: 'var(--iso-paper)', left: NEUTRAL.left }} />
      {face(Y0 + 3, Y1 - 3, 33, 37, { fill: NAVY, ...line })}
      {face(Y0 + 22, Y1 - 3, 13, 29, { fill: LAV_TINT, ...line })}
      <path d={pathOf([[SX, Y1 - 5, T + 15], [SX, Y1 - 12, T + 23], [SX, Y1 - 16, T + 19], [SX, Y1 - 20, T + 25], [SX, Y0 + 24, T + 15]])} fill="none" {...hair} strokeOpacity={0.5} />
      <g {...hair} strokeOpacity={0.5} strokeWidth={1}>
        {[27, 23, 19].map((z, i) => (
          <Seg key={z} a={[SX, Y0 + 18, T + z]} b={[SX, Y0 + 18 - [13, 10, 12][i], T + z]} />
        ))}
      </g>
      <Box x={SX} y={Y0 + 4} z={T + 7} w={1.8} d={14} h={5} fill={LAVENDER} />

      {/* A swatch deck, fanned. */}
      {[
        { c: { top: NAVY, right: NAVY, left: NAVY }, o: 0 },
        { c: LAVENDER, o: 1 },
        { c: { top: LAV_TINT, right: NEUTRAL.right, left: NEUTRAL.left }, o: 2 },
        { c: NEUTRAL, o: 3 },
      ].map(({ c, o }) => (
        <Box key={o} x={x + 46 - o * 2.2} y={y + 49 - o * 2.2} z={T + o * 1.6} w={13} d={9} h={1.6} fill={c} />
      ))}
    </>
  )
}

/* ------------------------------------------------------------------------------------------------------------ */

function Engineering() {
  const { x, y, w, d } = ENG
  // The distribution board against the back edge, its door facing us.
  const DB = { x: x + 8, y: y + 2, w: 28, d: 8, h: 36 }
  const door = DB.y + DB.d
  // The pendant: a post at the back right, an arm, a shade, and the light it throws on the floor.
  const post: V3 = [x + w - 8, y + 6, T]
  const lamp: V3 = [x + w - 8, y + 30, T]
  const ARM = 44
  // The plan sheet on the floor, in front.
  const S = { x: x + 10, y: y + 26, w: 38, d: 32 }
  const sp = (u: number, v: number): V3 => [S.x + u, S.y + v, T]

  return (
    <>
      <Box x={x} y={y} z={0} w={w} d={d} h={T} fill={{ top: GREEN_TINT, right: NEUTRAL.right, left: NEUTRAL.left }} />
      <OnFace plane="x" at={[x + w, y + d - 5, 9.5]}>
        <text fontFamily={MONO} fontSize={5.6} letterSpacing={0.7} fill={NAVY}>
          <tspan fillOpacity={0.45}>02 </tspan>
          <tspan fillOpacity={0.85}>ENGINEERING</tspan>
        </text>
      </OnFace>

      {/* The light's pool on the floor, under where the shade will hang. */}
      <path d={pathOf(arcXY(lamp[0], lamp[1], T, 13), true)} fill={GREEN} fillOpacity={0.16} />
      <path d={pathOf(arcXY(lamp[0], lamp[1], T, 7), true)} fill={GREEN} fillOpacity={0.16} />

      {/* The distribution board: a door with a row of breakers, one circuit live. */}
      <Box x={DB.x} y={DB.y} z={T} w={DB.w} d={DB.d} h={DB.h} />
      <FaceY x={DB.x + 3} y={door} z={T + 4} w={DB.w - 6} h={DB.h - 8} fill="var(--iso-paper)" {...line} strokeWidth={0.9} />
      <FaceY x={DB.x + 6} y={door} z={T + 17} w={DB.w - 12} h={7} fill={NEUTRAL.right} {...line} strokeWidth={0.8} />
      {[0, 1, 2, 3, 4].map((i) => (
        <FaceY key={i} x={DB.x + 7.5 + i * 3} y={door} z={T + 18.5} w={1.6} h={4} fill={i === 3 ? GREEN : NAVY} />
      ))}
      <Dot at={[DB.x + DB.w - 6, door, T + 28]} r={1.3} fill={GREEN} />
      <g {...hair} strokeOpacity={0.4}>
        <Seg a={[DB.x + 6, door, T + 11]} b={[DB.x + 18, door, T + 11]} />
        <Seg a={[DB.x + 6, door, T + 8]} b={[DB.x + 14, door, T + 8]} />
      </g>

      {/* The plan sheet: walls in navy, one circuit in green from its board to three fittings. */}
      <Flat x={S.x} y={S.y} z={T} w={S.w} d={S.d} fill="var(--iso-paper)" {...line} />
      <g fill="none" stroke={NAVY} strokeWidth={1.8} strokeLinecap="square" vectorEffect="non-scaling-stroke">
        <path d={pathOf([sp(4, 4), sp(34, 4), sp(34, 28), sp(4, 28)], true)} />
        <path d={pathOf([sp(19, 4), sp(19, 13)])} />
        <path d={pathOf([sp(19, 19), sp(19, 28)])} />
        <path d={pathOf([sp(19, 16), sp(34, 16)])} />
      </g>
      <path d={pathOf([sp(7, 24), sp(11, 24), sp(11, 10), sp(27, 10), sp(27, 22)])} fill="none" stroke={GREEN} strokeWidth={1} strokeDasharray="2 1.6" vectorEffect="non-scaling-stroke" />
      <Flat x={S.x + 5} y={S.y + 22.5} z={T} w={3} d={3} fill={NAVY} />
      {[sp(11, 10), sp(27, 10), sp(27, 22)].map((p) => (
        <path key={p.join()} d={pathOf(arcXY(p[0], p[1], T, 1.8), true)} fill="var(--iso-paper)" stroke={GREEN} strokeWidth={1} vectorEffect="non-scaling-stroke" />
      ))}

      {/* The pendant. */}
      <Box x={post[0] - 1.2} y={post[1] - 1.2} z={T} w={2.4} d={2.4} h={ARM} />
      <Box x={post[0] - 1} y={post[1]} z={T + ARM} w={2} d={lamp[1] - post[1]} h={2} />
      <Seg a={[lamp[0], lamp[1], T + ARM]} b={[lamp[0], lamp[1], T + 26]} {...line} />
      <g {...hair} stroke={GREEN} strokeOpacity={0.55} strokeDasharray="1.5 2">
        <Seg a={[lamp[0] - 4, lamp[1], T + 21]} b={[lamp[0] - 13, lamp[1], T]} />
        <Seg a={[lamp[0], lamp[1] + 4, T + 21]} b={[lamp[0], lamp[1] + 13, T]} />
      </g>
      <Cylinder cx={lamp[0]} cy={lamp[1]} z={T + 21} r={5} h={5} fill={{ top: 'var(--iso-paper)', right: NEUTRAL.right, left: NEUTRAL.left }} />
      <path d={pathOf(arcXY(lamp[0], lamp[1], T + 21, 3.4), true)} fill={GREEN} />
    </>
  )
}

/* ------------------------------------------------------------------------------------------------------------ */

const LABEL =
  'An isometric drawing of Aurel Technologies. A navy core building carrying the Aurel mark stands at the back. Two platforms reach forward from it on navy bridges. On the left, Aurel Studio, in lavender: an interface screen, a vector curve being drawn with its handles, and a fanned swatch deck. On the right, Aurel Engineering, in green: a distribution board with one circuit live, a pendant light casting a pool of light, and a floor plan with a green circuit. A dashed lavender line and a dashed green line run back from each platform, across its bridge and up the core side by side, and meet in a single hub on top.'

export function AboutArt({ className = '' }: { className?: string }) {
  const motion = useMotionOK()
  const lavPath = pathOf(LAV_ROUTE)
  const greenPath = pathOf(GREEN_ROUTE)
  const route = { fill: 'none', strokeWidth: 1.7, strokeDasharray: '5 3', strokeLinecap: 'round', vectorEffect: 'non-scaling-stroke' } as const

  return (
    <div className={`ab-hero ${className}`}>
      <svg viewBox="-142 -10 284 226" role="img" aria-label={LABEL} className="block size-full overflow-visible">
        {/* Ground, faint grid, shadows. */}
        <g className="ab-ground">
          <Box x={56} y={56} z={-3} w={154} d={154} h={3} fill={PLATE} />
          <g {...hair} strokeOpacity={0.07}>
            {[76, 96, 116, 136, 156, 176, 196].map((k) => (
              <g key={k}>
                <Seg a={[k, 56, 0]} b={[k, 210, 0]} />
                <Seg a={[56, k, 0]} b={[210, k, 0]} />
              </g>
            ))}
          </g>
          <g fill={NAVY} fillOpacity={0.06}>
            <polygon points={shadow(CORE, CORE_H)} />
            <polygon points={shadow(STUDIO, T)} />
            <polygon points={shadow(ENG, T)} />
          </g>
        </g>

        <Rise i={0}>
          <Core />
        </Rise>

        {/* The bridges, in navy: what joins each practice to the core. */}
        <Rise i={1}>
          <Box x={106} y={120} z={T - 3} w={12} d={16} h={3} fill={NAVY_FILL} />
          <Box x={120} y={106} z={T - 3} w={16} d={12} h={3} fill={NAVY_FILL} />
        </Rise>

        <Rise i={1.6}>
          <Studio />
        </Rise>
        <Rise i={2.2}>
          <Engineering />
        </Rise>

        {/* The two lines, side by side up the core, into one hub. */}
        <g className="ab-route">
          <path d={lavPath} stroke={LAV_DEEP} {...route} />
          <path d={greenPath} stroke={GREEN} {...route} />
          <Dot at={LAV_ROUTE[0]} r={2.3} fill={LAV_DEEP} />
          <Dot at={GREEN_ROUTE[0]} r={2.3} fill={GREEN} />
          <Box x={HUB[0] - 6} y={HUB[1] - 6} z={CORE_H} w={12} d={12} h={3} />
          <Dot at={HUB} r={2.2} fill={NAVY} />
          {motion && (
            <>
              <circle r={2.6} fill={LAV} {...line} opacity={0}>
                <animateMotion path={lavPath} dur="6s" begin="2.6s" repeatCount="indefinite" calcMode="paced" />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.9;1" dur="6s" begin="2.6s" repeatCount="indefinite" />
              </circle>
              <circle r={2.6} fill={GREEN} {...line} opacity={0}>
                <animateMotion path={greenPath} dur="6s" begin="2.6s" repeatCount="indefinite" calcMode="paced" />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.9;1" dur="6s" begin="2.6s" repeatCount="indefinite" />
              </circle>
            </>
          )}
        </g>
      </svg>
    </div>
  )
}
