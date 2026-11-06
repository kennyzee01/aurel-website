import { createContext, useContext, useId, type CSSProperties, type ReactNode } from 'react'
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
  arcXZ,
  arcYZ,
  curve,
  hair,
  line,
  pathOf,
  poly,
  pt,
  trace,
  type V3,
} from './iso'

/*
  "What it could be": five drawings for the homepage bento (Sketches.tsx). One collection, drawn to the same rules
  as the Studio hero (see iso.tsx): one isometric projection, navy outlines, white structure, and lavender only for
  the one thing each drawing is about.

    A product   an interface pulled apart into its layers, with the component it was built from waiting on a tray.
    A space     a room cut open: a tall window lays a block of lavender light across the floor, onto a plinth.
    A system    a sorting line: a gate reads each piece and routes it, lavender one way, white the other.
    A business  a working model on a turntable: make, serve, customers, and the money coming back around.
    An Idea     the same form four times: a note on paper, a few points, a structure, and finally the real thing.

  Motion is opt-in from the page: `ArtMotion` carries whether moving parts may move (reduced motion turns it off,
  and the pieces are then drawn at rest).
*/

const MotionCtx = createContext(false)
export const ArtMotion = MotionCtx.Provider

type XY = [number, number]
const fmt = (p: XY) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`

/**
 * A small piece that travels. Drawn at the origin and moved with SMIL (path motion inside an SVG is what SMIL is
 * for). Without motion it simply sits at `rest`. The page pauses every drawing's clock while it is off screen.
 */
export function Mover({ path, values, times, opacity, dur, begin, rest, children }: { path?: string; values?: XY[]; times: number[]; opacity: number[]; dur: number; begin: number; rest: XY; children: ReactNode }) {
  const live = useContext(MotionCtx)
  if (!live) return <g transform={`translate(${fmt(rest)})`}>{children}</g>
  const kt = times.join(';')
  return (
    <g opacity={0}>
      {path ? (
        <animateMotion path={path} dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" calcMode="linear" />
      ) : (
        <animateMotion values={values!.map(fmt).join(';')} keyTimes={kt} dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" calcMode="linear" />
      )}
      <animate attributeName="opacity" values={opacity.join(';')} keyTimes={kt} dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" />
      {children}
    </g>
  )
}

const safeId = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, '')

export function Art({ viewBox, label, className = '', children }: { viewBox: string; label: string; className?: string; children: ReactNode }) {
  return (
    <svg viewBox={viewBox} role="img" aria-label={label} className={`block size-full overflow-visible ${className}`}>
      {children}
    </svg>
  )
}

/* ------------------------------------------------------------------------------------------------------------ */
/* A product                                                                                                      */
/* ------------------------------------------------------------------------------------------------------------ */

const SCREEN: { top: string; right: string; left: string } = { top: 'var(--iso-paper)', right: 'var(--iso-n-right)', left: 'var(--iso-paper)' }

export function ProductArt() {
  // The interface: 110 wide, 66 tall, standing at y = 0. Its three layers float in front of it at y = 22, 40, 58.
  const Z0 = 14
  const H = 66
  const W = 110
  const zt = (v: number) => Z0 + H - v // v is measured down from the top edge of the screen
  const R = (y: number, u0: number, u1: number, v0: number, v1: number) => ({ x: u0, y, z: zt(v1), w: u1 - u0, h: v1 - v0 })
  const L = [22, 40, 58]
  const tap: V3 = [97, 61, 24]
  const [tx, ty] = pt(tap)
  const from: V3 = [136, -50, 7]
  const to: V3 = [90, 61, 26]

  return (
    <Art
      viewBox="-68 -96 286 188"
      label="An interface pulled apart into three layers: its layout, its content, and the one button people press. On a tray beside it sit the components it was built from; a dashed lavender line carries the lavender button from the tray into the interface."
    >
      {/* The screen itself, with its window controls. */}
      <Box x={0} y={0} z={Z0} w={W} d={4} h={H} fill={SCREEN} />
      <g fill={NAVY} fillOpacity={0.35}>
        {[6, 10.5, 15].map((x) => (
          <Dot key={x} at={[x, 4, zt(5)]} r={1.3} />
        ))}
      </g>
      <Seg a={[0, 4, zt(10)]} b={[W, 4, zt(10)]} {...hair} strokeOpacity={0.18} />

      {/* Guides from the screen's corners out through the layers. */}
      <g {...hair} strokeOpacity={0.22} strokeDasharray="2 4">
        {[
          [0, zt(0)],
          [W, zt(0)],
          [0, Z0],
          [W, Z0],
        ].map(([x, z]) => (
          <Seg key={`${x}-${z}`} a={[x, 4, z]} b={[x, L[2], z]} />
        ))}
      </g>

      {/* 01 Layout: dashed regions. */}
      <g className="pa-layer" style={{ '--n': 1 } as CSSProperties}>
        <FaceY x={0} y={L[0]} z={Z0} w={W} h={H} fill="var(--iso-paper)" fillOpacity={0.62} {...line} strokeOpacity={0.5} />
        <g fill="none" {...line} strokeWidth={0.9} strokeDasharray="3 2.5" strokeOpacity={0.75}>
          <FaceY {...R(L[0], 6, 104, 6, 14)} />
          <FaceY {...R(L[0], 6, 28, 20, 60)} />
          <FaceY {...R(L[0], 34, 104, 20, 42)} />
          <FaceY {...R(L[0], 34, 70, 48, 60)} />
          <FaceY {...R(L[0], 76, 104, 50, 58)} />
        </g>
      </g>

      {/* 02 Content: header, navigation, a content block, some text. */}
      <g className="pa-layer" style={{ '--n': 2 } as CSSProperties}>
        <FaceY x={0} y={L[1]} z={Z0} w={W} h={H} fill="var(--iso-paper)" fillOpacity={0.8} {...line} strokeOpacity={0.55} />
        <FaceY {...R(L[1], 6, 104, 6, 14)} fill={NAVY} {...line} />
        <FaceY {...R(L[1], 34, 104, 20, 42)} fill={LAV_TINT} {...line} />
        <g {...hair} strokeWidth={1} strokeOpacity={0.45}>
          {[24, 30, 36, 42].map((v, i) => (
            <Seg key={v} a={[10, L[1], zt(v)]} b={[[24, 20, 22, 17][i], L[1], zt(v)]} />
          ))}
          {[27, 31, 35].map((v, i) => (
            <Seg key={v} a={[40, L[1], zt(v)]} b={[[84, 94, 72][i], L[1], zt(v)]} />
          ))}
        </g>
        <g {...hair} strokeWidth={1.2}>
          <Seg a={[34, L[1], zt(51)]} b={[62, L[1], zt(51)]} />
          <Seg a={[34, L[1], zt(56)]} b={[52, L[1], zt(56)]} strokeOpacity={0.45} />
        </g>
        <FaceY {...R(L[1], 76, 104, 50, 58)} fill="none" {...line} strokeDasharray="2 2.5" strokeOpacity={0.35} />
      </g>

      {/* 03 Interaction: only what responds to a touch. Glass, so the layers behind show through. */}
      <g className="pa-layer" style={{ '--n': 3 } as CSSProperties}>
        <FaceY x={0} y={L[2]} z={Z0} w={W} h={H} fill="var(--iso-paper)" fillOpacity={0.28} {...line} strokeOpacity={0.4} strokeDasharray="4 3" />
        <FaceY {...R(L[2], 87, 101, 7.5, 12.5)} fill="var(--iso-paper)" {...line} />
        <Dot at={[97.5, L[2], zt(10)]} r={1.7} fill={NAVY} />
        <g className="pa-btn">
          <Box x={76} y={L[2]} z={zt(58)} w={28} d={3} h={8} fill={LAVENDER} />
          <Seg a={[84, L[2] + 3, zt(54)]} b={[96, L[2] + 3, zt(54)]} stroke="var(--iso-paper)" strokeWidth={1.3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </g>
        <g fill="none" stroke={LAV_DEEP} strokeWidth={1} vectorEffect="non-scaling-stroke">
          <path className="pa-ring" d={pathOf(arcXZ(tap[0], tap[1] + 0.5, tap[2], 5), true)} strokeOpacity={0.8} />
          <path className="pa-ring pa-ring--2" d={pathOf(arcXZ(tap[0], tap[1] + 0.5, tap[2], 9), true)} strokeOpacity={0.45} />
        </g>
        {/* The pointer, pressing. */}
        <path
          d={`M${tx},${ty} l0,13 l3.4,-3 l2.4,5.4 l2.2,-1 l-2.3,-5.2 l4.6,-0.2 Z`}
          fill="var(--iso-paper)"
          {...line}
          strokeWidth={1}
        />
      </g>

      {/* The tray of components, at the back right. */}
      <g>
        <Box x={120} y={-60} z={0} w={56} d={40} h={3} fill={PLATE} />
        <Box x={126} y={-54} z={3} w={20} d={8} h={4} fill={LAVENDER} />
        <Box x={152} y={-54} z={3} w={14} d={8} h={4} />
        <Dot at={[162, -50, 7]} r={1.5} fill={NAVY} />
        <Box x={126} y={-40} z={3} w={20} d={14} h={3} />
        <g {...hair} strokeOpacity={0.45}>
          <Seg a={[129, -36, 6]} b={[143, -36, 6]} />
          <Seg a={[129, -32, 6]} b={[139, -32, 6]} />
        </g>
        <Box x={152} y={-40} z={3} w={8} d={8} h={6} />
        <Box x={163} y={-40} z={3} w={8} d={8} h={6} />
        <Cylinder cx={158} cy={-26} z={3} r={3.6} h={3} />
      </g>

      {/* The lavender button, carried from the tray into the interface. */}
      <Dot at={from} r={2.4} fill={LAV_DEEP} />
      <path className="pa-trace" d={curve(from, to, 34)} {...trace} />
      <Dot at={to} r={2.4} fill={LAV_DEEP} />
    </Art>
  )
}

/* ------------------------------------------------------------------------------------------------------------ */
/* A space                                                                                                        */
/* ------------------------------------------------------------------------------------------------------------ */

export function SpaceArt() {
  const clip = safeId(useId())
  // A window in the back wall (x 50..84, z 14..58) throws light into the room along (-0.25, 1, -0.8).
  const hit = (x: number, z: number): V3 => {
    const t = (z - 4) / 0.8
    return [x - 0.25 * t, 4 + t, 4]
  }
  const patch = [hit(50, 14), hit(84, 14), hit(84, 58), hit(50, 58)]
  const orb = pt([56, 50, 29])
  const door: V3[] = [[4, 22, 4], ...arcYZ(4, 33, 30, 11, 180, 0, 24), [4, 44, 4]]
  const [dx, dy] = pt([50, 113, 0])

  return (
    <Art
      viewBox="-104 -74 206 192"
      label="A room cut open in isometric view. A tall window in the back wall lays a block of lavender light across the tiled floor and onto a white plinth holding a lavender sphere. An arched doorway opens into darkness; a low bench runs along the wall."
    >
      {/* Floor, with its tiles. */}
      <Box x={0} y={0} z={0} w={100} d={100} h={4} fill={PLATE} />
      <g {...hair} strokeOpacity={0.1}>
        {[20, 40, 60, 80].map((k) => (
          <g key={k}>
            <Seg a={[k, 4, 4]} b={[k, 100, 4]} />
            <Seg a={[4, k, 4]} b={[100, k, 4]} />
          </g>
        ))}
      </g>

      {/* The light, with the window frame's shadow left in it. */}
      <g className="sa-light">
        <polygon points={poly(patch)} fill={LAV} fillOpacity={0.62} />
        <g stroke="var(--iso-paper)" strokeWidth={1.6} vectorEffect="non-scaling-stroke">
          <Seg a={hit(67, 14)} b={hit(67, 58)} />
          <Seg a={hit(50, 36)} b={hit(84, 36)} />
        </g>
      </g>

      {/* Back wall, with the window. */}
      <Box x={0} y={0} z={4} w={100} d={4} h={56} />
      <FaceY x={50} y={4} z={14} w={34} h={44} fill={LAV_TINT} {...line} />
      <FaceX x={50} y={0} z={14} d={4} h={44} fill={NEUTRAL.right} {...line} />
      <Flat x={50} y={0} z={14} w={34} d={4} fill="var(--iso-paper)" {...line} />
      <g {...line}>
        <Seg a={[50, 0, 58]} b={[84, 0, 58]} />
        <Seg a={[84, 0, 14]} b={[84, 0, 58]} />
        <Seg a={[67, 2, 14]} b={[67, 2, 58]} />
        <Seg a={[50, 2, 36]} b={[84, 2, 36]} />
      </g>

      {/* Side wall, with an arched doorway into the dark. */}
      <Box x={0} y={4} z={4} w={4} d={96} h={56} />
      <path d={pathOf(door, true)} fill={NAVY} {...line} />
      <FaceY x={0} y={22} z={4} w={4} h={26} fill={NEUTRAL.left} {...line} />

      {/* A bench along the wall, and the plinth in the light. */}
      <Box x={4} y={58} z={4} w={12} d={32} h={7} />
      <Box x={46} y={40} z={4} w={20} d={20} h={16} fill={{ top: LAV_TINT, right: NEUTRAL.right, left: NEUTRAL.left }} />

      {/* The sphere: flat lavender, with its shade on the side away from the window. */}
      <g className="sa-orb">
        <defs>
          <clipPath id={clip}>
            <circle cx={orb[0]} cy={orb[1]} r={9} />
          </clipPath>
        </defs>
        <circle cx={orb[0]} cy={orb[1]} r={9} fill={LAV} />
        <circle cx={orb[0] - 4.2} cy={orb[1] + 3.2} r={9} fill={LAVENDER.left} clipPath={`url(#${clip})`} />
        <circle cx={orb[0] + 1.2} cy={orb[1] - 1.4} r={7.4} fill={LAV} clipPath={`url(#${clip})`} />
        <circle cx={orb[0]} cy={orb[1]} r={9} fill="none" {...line} />
      </g>

      {/* A dimension along the front edge. */}
      <g {...hair} strokeOpacity={0.45}>
        <Seg a={[0, 107, 0]} b={[100, 107, 0]} />
        <Seg a={[0, 104, 0]} b={[0, 110, 0]} />
        <Seg a={[100, 104, 0]} b={[100, 110, 0]} />
      </g>
      <text x={dx} y={dy} transform={`rotate(30 ${dx} ${dy})`} textAnchor="middle" fontFamily={MONO} fontSize={6.5} letterSpacing={0.8} fill={NAVY} fillOpacity={0.55}>
        6 000
      </text>
    </Art>
  )
}

/* ------------------------------------------------------------------------------------------------------------ */
/* A system                                                                                                       */
/* ------------------------------------------------------------------------------------------------------------ */

const BED = { top: 'var(--iso-n-right)', right: 'var(--iso-p-right)', left: 'var(--iso-p-left)' }

export function SystemArt() {
  const C = (x: number, y: number): XY => pt([x, y, 6])
  const times = [0, 0.06, 0.36, 0.4, 0.5, 0.54, 0.9, 0.94, 1]
  const opacity = [0, 1, 1, 0, 0, 1, 1, 0, 0]
  const route = (lav: boolean): XY[] =>
    lav
      ? [C(24, 20), C(27, 20), C(42, 20), C(44, 20), C(71, 34), C(71, 37), C(71, 64), C(71, 67), C(71, 67)]
      : [C(24, 20), C(27, 20), C(42, 20), C(44, 20), C(82, 20), C(85, 20), C(110, 20), C(113, 20), C(113, 20)]
  const pieces = [
    { lav: true, begin: 0, rest: C(30, 20) },
    { lav: false, begin: -2, rest: C(38, 20) },
    { lav: true, begin: -4, rest: C(71, 52) },
    { lav: false, begin: -6, rest: C(98, 20) },
  ]
  const Piece = ({ lav }: { lav: boolean }) => <Box x={-3} y={-3} z={0} w={6} d={6} h={6} fill={lav ? LAVENDER : NEUTRAL} />

  return (
    <Art
      viewBox="-92 -30 226 160"
      label="A sorting line in isometric view. Pieces leave a navy hopper along a track; a gate with a lavender sensor reads each one and sends the lavender pieces down one lane and the white pieces down another, into two bins. A navy controller is wired to the gate and the bins."
    >
      <Box x={0} y={0} z={0} w={144} d={96} h={4} fill={PLATE} />
      <g {...hair} strokeOpacity={0.08}>
        {[24, 48, 72, 96, 120].map((k) => (
          <Seg key={k} a={[k, 0, 4]} b={[k, 96, 4]} />
        ))}
        {[24, 48, 72].map((k) => (
          <Seg key={k} a={[0, k, 4]} b={[144, k, 4]} />
        ))}
      </g>

      {/* Hopper: where pieces enter. */}
      <Box x={6} y={10} z={4} w={16} d={20} h={22} fill={NAVY_FILL} />
      <Flat x={9} y={13} z={26} w={10} d={14} fill={NAVY} stroke={NAVY} />

      {/* A sensor post reading the input track. */}
      <Box x={44} y={8} z={4} w={3} d={3} h={14} />
      <Flat x={44} y={8} z={18} w={3} d={3} fill={LAV} {...line} />
      <Seg a={[45.5, 11, 12]} b={[45.5, 26, 12]} stroke={LAV_DEEP} strokeWidth={1} strokeDasharray="1.5 2" vectorEffect="non-scaling-stroke" />

      <Box x={22} y={16} z={4} w={40} d={8} h={2} fill={BED} />
      <Seg a={[22, 20, 6]} b={[62, 20, 6]} {...hair} strokeOpacity={0.25} />

      {/* Wiring: gate to controller, controller to the white bin. */}
      <g fill="none" {...hair} strokeOpacity={0.45} strokeDasharray="2 2.5">
        <path d={pathOf([[80, 30, 4], [92, 30, 4], [92, 63, 4], [100, 63, 4]])} />
        <path d={pathOf([[109, 56, 4], [109, 40, 4], [128, 40, 4], [128, 32, 4]])} />
      </g>

      {/* The gate: it reads each piece (lavender sensor) and decides where it goes. */}
      <Box x={62} y={8} z={4} w={18} d={24} h={16} />
      <Flat x={65} y={12} z={20} w={12} d={4} fill={LAV} {...line} className="sy-led" />
      <path d={pathOf([[68, 22, 20], [73, 25, 20], [68, 28, 20]])} fill="none" {...line} strokeOpacity={0.6} />

      <Box x={80} y={16} z={4} w={38} d={8} h={2} fill={BED} />
      <Seg a={[80, 20, 6]} b={[118, 20, 6]} {...hair} strokeOpacity={0.25} />
      <Box x={67} y={32} z={4} w={8} d={40} h={2} fill={BED} />
      <Seg a={[71, 32, 6]} b={[71, 72, 6]} {...hair} strokeOpacity={0.25} />

      {/* Controller. */}
      <Box x={100} y={56} z={4} w={18} d={14} h={9} fill={NAVY_FILL} />
      <Dot at={[113, 60, 13]} r={1.6} fill={LAV} />
      <g {...hair} stroke="var(--iso-paper)" strokeOpacity={0.55}>
        <Seg a={[103, 61, 13]} b={[103, 67, 13]} />
        <Seg a={[106, 61, 13]} b={[106, 67, 13]} />
      </g>

      {pieces.map((p, i) => (
        <Mover key={i} values={route(p.lav)} times={times} opacity={opacity} dur={8} begin={p.begin} rest={p.rest}>
          <Piece lav={p.lav} />
        </Mover>
      ))}

      {/* Bins, each already holding a few of its own. */}
      <Box x={118} y={8} z={4} w={20} d={24} h={12} />
      <Flat x={121} y={11} z={16} w={14} d={18} fill={NEUTRAL.left} {...line} />
      <g {...line}>
        <Flat x={123} y={14} z={16} w={6} d={6} fill="var(--iso-paper)" />
        <Flat x={127} y={21} z={16} w={6} d={6} fill="var(--iso-paper)" />
      </g>
      <Box x={58} y={72} z={4} w={26} d={18} h={12} />
      <Flat x={61} y={75} z={16} w={20} d={12} fill={NEUTRAL.left} {...line} />
      <g {...line}>
        <Flat x={64} y={77} z={16} w={6} d={6} fill={LAV} />
        <Flat x={72} y={79} z={16} w={6} d={6} fill={LAV} />
      </g>
    </Art>
  )
}

/* ------------------------------------------------------------------------------------------------------------ */
/* A business                                                                                                     */
/* ------------------------------------------------------------------------------------------------------------ */

export function BusinessArt() {
  const Z = 6
  const ring = (a0: number, a1: number) => {
    const pts = arcXY(0, 0, Z, 52, a0, a1, 40).map((p) => pt(p))
    return `M${pts.map(fmt).join('L')}`
  }
  const at = (deg: number): XY => pt(arcXY(0, 0, Z, 52, deg, deg, 1)[0])
  const fade = { times: [0, 0.12, 0.88, 1], opacity: [0, 1, 1, 0] }
  const Parcel = () => <Box x={-2.5} y={-2.5} z={0} w={5} d={5} h={5} />
  const Coin = () => <Cylinder cx={0} cy={0} z={0} r={3.6} h={1.6} fill={LAVENDER} />
  // Sawtooth roof on the workshop: three teeth rising towards +x, each with a glazed upright face.
  const teeth = [0, 1, 2].map((i) => {
    const a = -90 + (i * 30) / 3
    return { a, b: a + 30 / 3 }
  })
  const [y0, y1] = [-12, 12]
  const stripes = [0, 1, 2, 3].map((i) => -14 + i * 7)
  const Figure = ({ x, y, lav = false }: { x: number; y: number; lav?: boolean }) => {
    const [hx, hy] = pt([x, y, Z + 17])
    return (
      <g>
        <Cylinder cx={x} cy={y} z={Z} r={4} h={13} fill={lav ? LAVENDER : NEUTRAL} />
        <circle cx={hx} cy={hy} r={3.5} fill="var(--iso-paper)" {...line} />
      </g>
    )
  }

  return (
    <Art
      viewBox="-120 -98 240 172"
      label="A business as a working model on a round platform. Parcels travel a ring road from a sawtooth-roofed workshop to a shop with a lavender awning, and on to a group of customers; lavender coins travel back around the ring to the workshop. A stack of lavender coins sits at the centre."
    >
      <Cylinder cx={0} cy={0} z={0} r={90} h={Z} fill={PLATE} />

      {/* The ring road, with its centre line. */}
      <path d={`${pathOf(arcXY(0, 0, Z, 58, 0, 360, 72), true)} ${pathOf(arcXY(0, 0, Z, 46, 360, 0, 72), true)}`} fill="var(--iso-n-right)" fillRule="evenodd" {...line} />
      <path d={pathOf(arcXY(0, 0, Z, 52, 0, 360, 72), true)} fill="none" {...hair} strokeOpacity={0.3} strokeDasharray="2 3" />

      {/* Make: a workshop with a sawtooth roof. */}
      <Box x={-90} y={y0} z={Z} w={30} d={24} h={14} />
      {teeth.map(({ a, b }) => (
        <g key={a} {...line}>
          <polygon points={poly([[a, y0, 20], [b, y0, 28], [b, y1, 28], [a, y1, 20]])} fill="var(--iso-paper)" />
          <polygon points={poly([[b, y0, 20], [b, y1, 20], [b, y1, 28], [b, y0, 28]])} fill={LAV_TINT} />
          <polygon points={poly([[a, y1, 20], [b, y1, 20], [b, y1, 28]])} fill={NEUTRAL.left} />
        </g>
      ))}
      <FaceY x={-78} y={y1} z={Z} w={8} h={9} fill={NAVY} {...line} />

      {/* Serve: a shop with a counter and a striped lavender awning. */}
      <Box x={-14} y={-88} z={Z} w={28} d={26} h={20} />
      <FaceY x={-10} y={-62} z={13} w={20} h={8} fill={NAVY} {...line} />
      <Box x={-12} y={-62} z={12} w={24} d={3} h={1.5} />
      {stripes.map((x, i) => (
        <polygon key={x} points={poly([[x, -62, 24], [x + 7, -62, 24], [x + 7, -54, 19.5], [x, -54, 19.5]])} fill={i % 2 ? 'var(--iso-paper)' : LAV} {...line} />
      ))}

      {/* Parcels going from workshop to shop, behind the centre. */}
      {[0, -2.5].map((b) => (
        <Mover key={b} path={ring(192, 262)} {...fade} dur={5} begin={b} rest={at(228)}>
          <Parcel />
        </Mover>
      ))}

      {/* The takings, at the centre. */}
      {[0, 1, 2, 3].map((i) => (
        <Cylinder key={i} cx={i === 3 ? 1.5 : 0} cy={i === 3 ? -1 : 0} z={Z + i * 3} r={15} h={3} fill={LAVENDER} />
      ))}

      {/* Parcels on to the customers; coins back to the workshop. */}
      {[0, -3].map((b) => (
        <Mover key={b} path={ring(280, 392)} {...fade} dur={6} begin={b} rest={at(330)}>
          <Parcel />
        </Mover>
      ))}
      {[0, -2, -4].map((b, i) => (
        <Mover key={b} path={ring(58, 170)} {...fade} dur={6} begin={b} rest={at([90, 125, 160][i])}>
          <Coin />
        </Mover>
      ))}

      {/* Customers. */}
      <Figure x={56} y={48} />
      <Figure x={68} y={58} lav />
      <Figure x={50} y={64} />
    </Art>
  )
}

/* ------------------------------------------------------------------------------------------------------------ */
/* An Idea                                                                                                        */
/* ------------------------------------------------------------------------------------------------------------ */

/** The form every stage is working towards: a block with a raised back half. */
const S = 18
const LOW = { x: -S, y: -S, z: 0, w: 2 * S, d: 2 * S, h: 14 }
const HIGH = { x: -S, y: -S, z: 14, w: 2 * S, d: S, h: 16 }
/** The corner the idea's thread runs through, at every stage. */
const KEY: V3 = [S, 0, 30]

const boxEdges = (b: typeof LOW): [V3, V3][] => {
  const [x0, x1, y0, y1, z0, z1] = [b.x, b.x + b.w, b.y, b.y + b.d, b.z, b.z + b.h]
  const c = (x: number, y: number, z: number): V3 => [x, y, z]
  return [
    [c(x0, y0, z0), c(x1, y0, z0)], [c(x1, y0, z0), c(x1, y1, z0)], [c(x1, y1, z0), c(x0, y1, z0)], [c(x0, y1, z0), c(x0, y0, z0)],
    [c(x0, y0, z1), c(x1, y0, z1)], [c(x1, y0, z1), c(x1, y1, z1)], [c(x1, y1, z1), c(x0, y1, z1)], [c(x0, y1, z1), c(x0, y0, z1)],
    [c(x0, y0, z0), c(x0, y0, z1)], [c(x1, y0, z0), c(x1, y0, z1)], [c(x1, y1, z0), c(x1, y1, z1)], [c(x0, y1, z0), c(x0, y1, z1)],
  ]
}
const BACK: V3 = [-S, -S, 0]
const isHidden = ([a, b]: [V3, V3]) => (a + '' === BACK + '' || b + '' === BACK + '')
const VERTS: V3[] = [
  [-S, -S, 0], [S, -S, 0], [S, S, 0], [-S, S, 0],
  [-S, 0, 14], [S, 0, 14], [S, S, 14], [-S, S, 14],
  [-S, -S, 30], [S, -S, 30], [S, 0, 30], [-S, 0, 30],
]

function Notion() {
  // A sheet of paper, turned a little, with a quick elevation of the form sketched on it; a pencil; and the
  // thought itself, a lavender point hovering above.
  const rot = (u: number, v: number, a = -10): V3 => {
    const r = (a * Math.PI) / 180
    return [u * Math.cos(r) - v * Math.sin(r), u * Math.sin(r) + v * Math.cos(r), 0]
  }
  const sheet = [rot(-26, -20), rot(26, -20), rot(26, 20), rot(-26, 20)]
  const sketch = (o: number) => [rot(-13 + o, 9), rot(13, 9 - o), rot(13 + o, -1), rot(0, -1 + o), rot(0 - o, -10), rot(-13, -10 + o), rot(-13 + o, 9)]
  return (
    <g>
      <polygon points={poly(sheet)} fill="var(--iso-paper)" {...line} />
      <g fill="none" {...hair} strokeOpacity={0.55}>
        <path d={pathOf(sketch(0))} />
        <path d={pathOf(sketch(0.9))} strokeOpacity={0.35} />
        {[-9, -5, -1, 3, 7].map((u) => (
          <path key={u} d={pathOf([rot(u, -9), rot(u + 3, -2)])} strokeOpacity={0.35} />
        ))}
      </g>
      <Box x={10} y={22} z={0} w={26} d={3} h={3} fill={NAVY_FILL} />
      <Box x={36} y={22} z={0} w={4} d={3} h={3} fill={LAVENDER} />
      <Seg a={[0, 0, 0]} b={[0, 0, 24]} {...hair} strokeOpacity={0.3} strokeDasharray="1.5 2.5" />
      <g className="ia-spark" fill="none" stroke={LAV_DEEP} strokeWidth={0.9} vectorEffect="non-scaling-stroke">
        <path d={pathOf(arcXY(0, 0, 26, 7), true)} strokeOpacity={0.7} strokeDasharray="2 2" />
        <path d={pathOf(arcXY(0, 0, 26, 13), true)} strokeOpacity={0.35} strokeDasharray="2 3" />
      </g>
      <Dot at={[0, 0, 26]} r={3.2} fill={LAV} {...line} />
    </g>
  )
}

function Points() {
  const links: [number, number][] = [[2, 6], [6, 10], [10, 9], [3, 7], [1, 2], [5, 10]]
  return (
    <g>
      <Flat x={-S} y={-S} z={0} w={2 * S} d={2 * S} fill="none" {...hair} strokeOpacity={0.25} strokeDasharray="1.5 3" />
      <g {...hair} strokeOpacity={0.28} strokeDasharray="2 3">
        {links.map(([a, b]) => (
          <Seg key={`${a}-${b}`} a={VERTS[a]} b={VERTS[b]} />
        ))}
      </g>
      {VERTS.map((v, i) => (
        <Dot key={i} at={v} r={v === VERTS[10] ? 2.6 : 1.6} fill={v === VERTS[10] ? LAV : NAVY} {...(v === VERTS[10] ? line : {})} />
      ))}
    </g>
  )
}

function Structure() {
  const edges = [...boxEdges(LOW), ...boxEdges(HIGH)]
  return (
    <g>
      <Flat x={-S - 4} y={-S - 4} z={0} w={2 * S + 8} d={2 * S + 8} fill="none" {...hair} strokeOpacity={0.2} />
      {edges.map(([a, b], i) => (
        <Seg key={i} a={a} b={b} {...line} strokeDasharray={isHidden([a, b]) ? '2.5 2.5' : undefined} strokeOpacity={isHidden([a, b]) ? 0.45 : 1} />
      ))}
      {VERTS.map((v, i) => (
        <Dot key={i} at={v} r={v === VERTS[10] ? 2.6 : 1.2} fill={v === VERTS[10] ? LAV : NAVY} {...(v === VERTS[10] ? line : {})} />
      ))}
    </g>
  )
}

function Form() {
  return (
    <g>
      <Box x={-S - 6} y={-S - 6} z={-4} w={2 * S + 12} d={2 * S + 12} h={4} fill={PLATE} />
      <Box {...LOW} />
      <Box {...HIGH} fill={LAVENDER} />
    </g>
  )
}

const STAGES = [
  { el: <Notion />, label: 'NOTION', at: [0, 0, 26] as V3 },
  { el: <Points />, label: 'POINTS', at: KEY },
  { el: <Structure />, label: 'STRUCTURE', at: KEY },
  { el: <Form />, label: 'FORM', at: KEY },
]

function IdeaDrawing({ spots, labelDy }: { spots: XY[]; labelDy: number }) {
  // The thread: from the thought, through the same corner at each stage, ending on the made thing.
  const ends = STAGES.map((s, i) => {
    const [x, y] = pt(s.at)
    return [x + spots[i][0], y + spots[i][1]] as XY
  })
  const d = ends
    .slice(1)
    .map((b, i) => {
      const a = ends[i]
      const head = i ? '' : `M${fmt(a)}`
      // Wrapping to the next row (phones): swing out to the right and come back in, like a line of text.
      if (b[1] - a[1] > 40) return `${head} C${fmt([a[0] + 46, a[1] + 74])} ${fmt([b[0] + 120, b[1] - 84])} ${fmt(b)}`
      const mx = (a[0] + b[0]) / 2
      const my = Math.min(a[1], b[1]) - 34
      return `${head} Q${mx.toFixed(2)},${my.toFixed(2)} ${fmt(b)}`
    })
    .join(' ')
  return (
    <>
      {STAGES.map((s, i) => (
        <g key={s.label} transform={`translate(${fmt(spots[i])})`} className="ia-stage" style={{ '--i': i } as CSSProperties}>
          {s.el}
          <text x={0} y={labelDy} textAnchor="middle" fontFamily={MONO} fontSize={7.5} letterSpacing={1} fill={NAVY}>
            <tspan fillOpacity={0.45}>0{i + 1} / </tspan>
            <tspan fillOpacity={0.8}>{s.label}</tspan>
          </text>
        </g>
      ))}
      <path className="ia-thread" d={d} {...trace} strokeWidth={1.6} />
    </>
  )
}

export function IdeaArt() {
  const label =
    'The same form drawn four times, left to right: a quick sketch on a sheet of paper with a lavender point of thought above it, then the form as a scatter of points, then as a wireframe structure, and finally as a solid object with a lavender upper block. A dashed lavender thread runs through all four.'
  return (
    <>
      <Art viewBox="-50 -100 572 156" label={label} className="hidden lg:block">
        <IdeaDrawing spots={[[0, 0], [156, 0], [312, 0], [468, 0]]} labelDy={46} />
      </Art>
      <Art viewBox="-56 -96 300 292" label={label} className="lg:hidden">
        <IdeaDrawing spots={[[0, 0], [184, 0], [0, 140], [184, 140]]} labelDy={46} />
      </Art>
    </>
  )
}
