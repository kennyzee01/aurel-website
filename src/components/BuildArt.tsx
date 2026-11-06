import { useId, type ReactNode } from 'react'
import {
  Box,
  Cylinder,
  Dot,
  FaceX,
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
import { Art, Mover } from './WorkArt'

/*
  "The way we build": three drawings for the Think / Make / Refine bento (WayWeBuild.tsx). The second chapter of the
  "What it could be" collection (WorkArt.tsx), drawn to the same rules (iso.tsx): one isometric projection, navy
  outlines, white structure, lavender only for the one thing each drawing is about, dashed deep-lavender lines for
  what connects one thing to another.

    Think   a working table: the question, a sketch, a note and some evidence laid out around one idea, each tied
            to it by a thread; one option set aside, crossed out.
    Make    an architecture being built: a foundation, a layer of logic, an interface on top. Three explorations
            stand to one side; the chosen one is carried over and is being lowered into its slot.
    Refine  the finished interface on its stand, the earlier version still visible behind it, with the redlines,
            an alignment guide and a loupe on one detail; a tuning control in front.
*/

type XY = [number, number]
const safeId = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, '')
const COS = Math.cos(Math.PI / 6)

/** A sheet of paper or card lying on the table. */
const Sheet = ({ x, y, w, d, z = 4, fill = 'var(--iso-paper)' }: { x: number; y: number; w: number; d: number; z?: number; fill?: string }) => (
  <Box x={x} y={y} z={z} w={w} d={d} h={1} fill={{ top: fill, right: NEUTRAL.right, left: NEUTRAL.left }} />
)

/** Text lying flat on the floor plane, reading along +x. */
function FloorText({ at, size, children, ...rest }: { at: V3; size: number; children: ReactNode } & Record<string, unknown>) {
  const [ex, ey] = pt(at)
  return (
    <text transform={`matrix(${COS} 0.5 ${-COS} 0.5 ${ex.toFixed(2)} ${ey.toFixed(2)})`} fontSize={size} {...rest}>
      {children}
    </text>
  )
}

/* ------------------------------------------------------------------------------------------------------------ */
/* Think                                                                                                          */
/* ------------------------------------------------------------------------------------------------------------ */

export function ThinkArt() {
  const clip = safeId(useId())
  const C: [number, number] = [80, 60]
  const ZC = 26 // the idea's height above the table
  const ORBIT = 22
  const [ox, oy] = pt([C[0], C[1], ZC])
  const onOrbit = (x: number, y: number): V3 => {
    const a = Math.atan2(y - C[1], x - C[0])
    return [C[0] + ORBIT * Math.cos(a), C[1] + ORBIT * Math.sin(a), ZC]
  }
  const ring = pathOf(arcXY(C[0], C[1], ZC, ORBIT, 0, 360, 64), true)
  const orbitPath = (a0: number) => {
    const pts = arcXY(C[0], C[1], ZC, ORBIT, a0, a0 + 360, 64).map((p) => pt(p))
    return `M${pts.map(([a, b]) => `${a.toFixed(2)},${b.toFixed(2)}`).join('L')}`
  }
  // What the idea is tied to: the centre of each card on the table.
  const kept: V3[] = [
    [32, 27, 5], // the sketch
    [121, 25, 5], // the note
    [40, 84, 5], // the question
    [126, 95, 5], // the evidence
  ]

  return (
    <Art
      viewBox="-114 -26 260 174"
      label="A working table seen from above at an angle. At its centre, a lavender sphere, the idea, hovers over a small plinth inside a dashed orbit. Around it lie a hand-drawn sketch, a lavender note, a card with a question mark and a small bar chart, each tied to the idea by a dashed lavender thread. One option has been set aside and crossed out; a pencil lies beside the sketch."
    >
      {/* The table, with a faint cutting-mat grid. */}
      <Box x={0} y={0} z={0} w={160} d={120} h={4} fill={PLATE} />
      <g {...hair} strokeOpacity={0.08}>
        {[20, 40, 60, 80, 100, 120, 140].map((k) => (
          <Seg key={`x${k}`} a={[k, 0, 4]} b={[k, 120, 4]} />
        ))}
        {[20, 40, 60, 80, 100].map((k) => (
          <Seg key={`y${k}`} a={[0, k, 4]} b={[160, k, 4]} />
        ))}
      </g>

      {/* The sketch: a rough layout, drawn twice over, with notes in the margin. */}
      <Sheet x={10} y={8} w={44} d={38} />
      <g fill="none" {...hair} strokeOpacity={0.6}>
        <path d={pathOf([[15, 13, 5], [42, 13, 5], [42, 40, 5], [15, 40, 5]], true)} />
        <path d={pathOf([[15.8, 12.4, 5], [42.6, 13.6, 5], [41.6, 40.6, 5], [15.2, 39.4, 5]], true)} strokeOpacity={0.5} />
        <path d={pathOf(arcXY(24, 22, 5, 5.5), true)} />
        <path d={pathOf([[15, 30, 5], [42, 30, 5]])} strokeOpacity={0.5} />
        <path d={pathOf([[32, 18, 5], [39, 18, 5]])} />
        <path d={pathOf([[32, 22, 5], [37, 22, 5]])} strokeOpacity={0.5} />
        <path d={pathOf([[19, 34, 5], [38, 34, 5]])} strokeOpacity={0.4} />
        {[13, 18, 23].map((y) => (
          <path key={y} d={pathOf([[46, y, 5], [51, y, 5]])} strokeOpacity={0.35} />
        ))}
      </g>
      <Box x={14} y={51} z={4} w={30} d={3} h={3} fill={NAVY_FILL} />
      <Box x={44} y={51} z={4} w={5} d={3} h={3} fill={LAVENDER} />

      {/* The note: lavender, a few lines of thought. */}
      <Sheet x={108} y={12} w={26} d={26} fill={LAV_TINT} />
      <g {...hair} strokeWidth={1} strokeOpacity={0.5}>
        {[19, 24, 29].map((y, i) => (
          <Seg key={y} a={[113, y, 5]} b={[[129, 125, 120][i], y, 5]} />
        ))}
      </g>

      {/* An option set aside: outlined only, crossed out. */}
      <Flat x={62} y={2} w={24} d={14} z={4.2} fill="none" {...hair} strokeOpacity={0.4} strokeDasharray="2 2.5" />
      <g {...hair} strokeOpacity={0.45}>
        <Seg a={[68, 5, 4.2]} b={[80, 13, 4.2]} />
        <Seg a={[80, 5, 4.2]} b={[68, 13, 4.2]} />
      </g>

      {/* The question that started it. */}
      <Sheet x={14} y={78} w={28} d={28} />
      <FloorText at={[21, 81, 5]} size={26} fontFamily="Geist, ui-sans-serif, sans-serif" fontWeight={600} fill={NAVY} dominantBaseline="hanging">
        ?
      </FloorText>

      {/* The evidence: a small chart, its bars standing up off the card. */}
      <Sheet x={106} y={82} w={40} d={28} />
      <Seg a={[110, 104, 5]} b={[142, 104, 5]} {...hair} strokeOpacity={0.45} />
      {[
        [112, 6],
        [120, 11],
        [128, 8],
        [136, 15],
      ].map(([x, h], i) => (
        <Box key={x} x={x} y={92} z={5} w={5} d={5} h={h} fill={i === 3 ? LAVENDER : NEUTRAL} />
      ))}

      {/* The plinth, and the idea's shadow on it. */}
      <Cylinder cx={C[0]} cy={C[1]} z={4} r={11} h={7} />
      <path d={pathOf(arcXY(C[0], C[1], 11, 6.5), true)} fill={NAVY} fillOpacity={0.1} />
      <Seg a={[C[0], C[1], 11]} b={[C[0], C[1], ZC - 10]} {...hair} strokeOpacity={0.3} strokeDasharray="1.5 2.5" />

      {/* Threads: everything worth keeping is tied to the idea. */}
      {kept.map((k) => (
        <path key={k.join()} className="ia-thread" d={curve(k, onOrbit(k[0], k[1]), 10)} {...trace} strokeWidth={1.4} />
      ))}
      {kept.map((k) => (
        <Dot key={`d${k.join()}`} at={k} r={2} fill={LAV_DEEP} />
      ))}

      {/* The idea: a lavender sphere, with its orbit of related thoughts. */}
      <g className="th-idea">
        <path d={ring} fill="none" stroke={LAV_DEEP} strokeWidth={1} strokeOpacity={0.85} strokeDasharray="2 2.5" vectorEffect="non-scaling-stroke" />
        <defs>
          <clipPath id={clip}>
            <circle cx={ox} cy={oy} r={10} />
          </clipPath>
        </defs>
        <circle cx={ox} cy={oy} r={10} fill={LAV} />
        <circle cx={ox - 4.6} cy={oy + 3.6} r={10} fill={LAVENDER.left} clipPath={`url(#${clip})`} />
        <circle cx={ox + 1.3} cy={oy - 1.5} r={8.2} fill={LAV} clipPath={`url(#${clip})`} />
        <circle cx={ox} cy={oy} r={10} fill="none" {...line} />
        {kept.map((k) => (
          <Dot key={`o${k.join()}`} at={onOrbit(k[0], k[1])} r={1.6} fill="var(--iso-paper)" {...line} strokeWidth={0.9} />
        ))}
      </g>
      {/* Two thoughts circling. */}
      {[0, -4.5].map((b) => (
        <Mover key={b} path={orbitPath(0)} times={[0, 0.1, 0.9, 1]} opacity={[1, 1, 1, 1]} dur={9} begin={b} rest={pt(arcXY(C[0], C[1], ZC, ORBIT, b ? 300 : 120, 0, 1)[0])}>
          <circle r={1.8} fill={NAVY} />
        </Mover>
      ))}
    </Art>
  )
}

/* ------------------------------------------------------------------------------------------------------------ */
/* Make                                                                                                           */
/* ------------------------------------------------------------------------------------------------------------ */

const GLASS = { top: 'var(--iso-paper)', right: 'var(--iso-n-right)', left: 'var(--iso-n-left)' }

export function MakeArt() {
  const W = 80
  const D = 60
  const T1 = 12 // foundation top
  const T2 = 30 // logic slab top
  const T3 = 54 // interface top
  const slot = { x: 46, y: 38, w: 26, d: 14 }
  const LIFT = 22
  const corners = (z: number): V3[] => [
    [slot.x, slot.y, z],
    [slot.x + slot.w, slot.y, z],
    [slot.x + slot.w, slot.y + slot.d, z],
    [slot.x, slot.y + slot.d, z],
  ]
  const posts = (z0: number, z1: number) =>
    [
      [3, 3],
      [W - 6, 3],
      [3, D - 6],
      [W - 6, D - 6],
    ].map(([x, y]) => <Box key={`${x}-${y}`} x={x} y={y} z={z0} w={3} d={3} h={z1 - z0} />)

  // The explorations: three upright panels in a holder, front left. Each lays out the same screen differently.
  const VX = [-58, -44, -30]
  const VY = 70
  const Variant = ({ x, chosen, n }: { x: number; chosen: boolean; n: number }) => {
    const z0 = chosen ? 16 : 10
    const R = (u0: number, u1: number, v0: number, v1: number, fill: string, extra = {}) => (
      <FaceX x={x + 2} y={VY + u0} z={z0 + v0} d={u1 - u0} h={v1 - v0} fill={fill} {...line} strokeWidth={0.9} {...extra} />
    )
    const layouts = [
      <>
        {R(4, 32, 26, 31, NAVY)}
        {R(4, 16, 6, 22, 'var(--iso-paper)')}
        {R(19, 32, 6, 22, 'var(--iso-paper)')}
      </>,
      <>
        {R(4, 32, 26, 31, NAVY)}
        {R(4, 32, 13, 23, LAV_TINT)}
        {R(14, 32, 5, 10, LAV, { stroke: NAVY })}
      </>,
      <>
        {R(4, 10, 5, 31, NAVY)}
        {R(13, 32, 18, 31, 'var(--iso-paper)')}
        {R(13, 32, 5, 15, 'var(--iso-paper)')}
      </>,
    ]
    return (
      <g>
        <Box x={x} y={VY} z={z0} w={2} d={36} h={36} fill={chosen ? { top: 'var(--iso-paper)', right: 'var(--iso-paper)', left: LAVENDER.left } : { top: 'var(--iso-paper)', right: 'var(--iso-paper)', left: NEUTRAL.left }} />
        {layouts[n]}
      </g>
    )
  }
  const pick: V3 = [VX[1] + 2, VY + 18, 16 + 36]
  const drop: V3 = [slot.x, slot.y + slot.d / 2, T3 + LIFT + 3]

  return (
    <Art
      viewBox="-154 -62 264 168"
      label="An architecture being built, in isometric view: a navy foundation, a layer of connected logic modules on posts, and an interface on top with a header, an image and lines of text. To the left, three explorations of the same screen stand in a holder; the middle one, B, is chosen, and a dashed lavender line carries it to a lavender component being lowered into the empty slot on the interface."
    >
      {/* The build plate. */}
      <Box x={-10} y={-10} z={0} w={W + 20} d={D + 20} h={4} fill={PLATE} />

      {/* Foundation: data, in navy, its lights on. */}
      <Box x={0} y={0} z={4} w={W} d={D} h={T1 - 4} fill={NAVY_FILL} />
      <g fill={LAV}>
        {[10, 18, 26].map((u) => (
          <Dot key={u} at={[u, D, 8]} r={1.1} />
        ))}
      </g>

      {/* Logic: modules on a slab, wired together. */}
      {posts(T1, T2 - 3)}
      <Box x={0} y={0} z={T2 - 3} w={W} d={D} h={3} />
      <g fill="none" {...hair} strokeOpacity={0.45} strokeDasharray="2 2">
        <path d={pathOf([[21, 18, T2], [33, 18, T2]])} />
        <path d={pathOf([[47, 18, T2], [57, 18, T2]])} />
        <path d={pathOf([[21, 43, T2], [33, 43, T2]])} />
        <path d={pathOf([[40, 25, T2], [40, 36, T2]])} />
        <path d={pathOf([[64, 25, T2], [64, 36, T2]])} />
      </g>
      {[
        [8, 11],
        [33, 11],
        [57, 11],
        [8, 36],
        [33, 36],
        [57, 36],
      ].map(([x, y], i) => (
        <Box key={`${x}-${y}`} x={x} y={y} z={T2} w={14} d={14} h={i === 4 ? 7 : 5} fill={i === 4 ? NAVY_FILL : NEUTRAL} />
      ))}

      {/* Interface: glass, so the logic shows through. */}
      {posts(T2, T3 - 2)}
      <Box x={0} y={0} z={T3 - 2} w={W} d={D} h={2} fill={GLASS} fillOpacity={0.78} />
      <Flat x={4} y={4} z={T3} w={W - 8} d={8} fill={NAVY} {...line} />
      <g fill={LAV}>
        {[8, 12, 16].map((x) => (
          <Dot key={x} at={[x + 52, 8, T3]} r={1} />
        ))}
      </g>
      <Flat x={4} y={16} z={T3} w={36} d={36} fill={LAV_TINT} {...line} />
      <path d={pathOf([[8, 44, T3], [18, 30, T3], [26, 38, T3], [32, 32, T3], [36, 44, T3]])} fill="none" {...hair} strokeOpacity={0.5} />
      <g {...hair} strokeWidth={1} strokeOpacity={0.5}>
        {[18, 23, 28].map((y, i) => (
          <Seg key={y} a={[46, y, T3]} b={[[74, 70, 64][i], y, T3]} />
        ))}
      </g>
      <polygon points={poly(corners(T3))} fill="none" stroke={LAV_DEEP} strokeWidth={1} strokeDasharray="2.5 2" vectorEffect="non-scaling-stroke" />

      {/* The explorations, and the one that was chosen. */}
      <Box x={-62} y={VY - 4} z={0} w={40} d={44} h={4} fill={PLATE} />
      {VX.map((x, i) => (
        <Variant key={x} x={x} chosen={i === 1} n={i} />
      ))}
      <Dot at={pick} r={2.2} fill={LAV_DEEP} />
      <path className="ia-thread" d={curve(pick, drop, 30)} {...trace} />

      {/* The component, being lowered into its slot. */}
      <g className="mk-drop">
        <g {...hair} stroke={LAV_DEEP} strokeOpacity={0.55} strokeDasharray="1.5 2">
          {corners(T3).map((c) => (
            <Seg key={c.join()} a={c} b={[c[0], c[1], T3 + LIFT]} />
          ))}
        </g>
        <Box x={slot.x} y={slot.y} z={T3 + LIFT} w={slot.w} d={slot.d} h={6} fill={LAVENDER} />
        <Seg a={[slot.x + 7, slot.y + 7, T3 + LIFT + 6]} b={[slot.x + 19, slot.y + 7, T3 + LIFT + 6]} stroke="var(--iso-paper)" strokeWidth={1.4} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </g>
    </Art>
  )
}

/* ------------------------------------------------------------------------------------------------------------ */
/* Refine                                                                                                         */
/* ------------------------------------------------------------------------------------------------------------ */

export function RefineArt() {
  const clip = safeId(useId())
  // The screen stands on the plate facing right: its face is the plane x = SX, laid out in (y, z).
  const SX = 20
  const Y0 = 10
  const Y1 = 136
  const Z0 = 8
  const Z1 = 82
  const F = (y0: number, y1: number, z0: number, z1: number, props: Record<string, unknown>) => <FaceX x={SX} y={y0} z={z0} d={y1 - y0} h={z1 - z0} {...props} />
  const at = (y: number, z: number): V3 => [SX, y, z]
  // A dimension on the screen face, along y at height z.
  const Dim = ({ y0, y1, z, label }: { y0: number; y1: number; z: number; label: string }) => {
    const [tx, ty] = pt(at((y0 + y1) / 2, z + 2.2))
    return (
      <g>
        <g stroke={LAV_DEEP} strokeWidth={0.8} vectorEffect="non-scaling-stroke">
          <Seg a={at(y0, z)} b={at(y1, z)} />
          <Seg a={at(y0, z - 1.6)} b={at(y0, z + 1.6)} />
          <Seg a={at(y1, z - 1.6)} b={at(y1, z + 1.6)} />
        </g>
        <text x={tx} y={ty} transform={`rotate(-30 ${tx.toFixed(2)} ${ty.toFixed(2)})`} textAnchor="middle" fontFamily={MONO} fontSize={4.6} fill={LAV_DEEP}>
          {label}
        </text>
      </g>
    )
  }
  const btn = { y0: 84, y1: 112, z0: 30, z1: 37 }
  const [bx, by] = pt([SX + 2, btn.y0, btn.z1])
  const L: XY = [-6, -96] // the loupe's centre on screen
  const LR = 22

  return (
    <Art
      viewBox="-126 -126 200 248"
      label="A finished interface standing on a stand, in isometric view, with the outline of its earlier, rougher version still visible behind it. Lavender redlines mark equal spacing between its cards and a dashed guide shows its text and button aligned to one edge. A loupe enlarges the corner of the lavender button to show its radius. In front, a tuning control with two sliders, one knob in lavender."
    >
      {/* The plate. */}
      <Box x={0} y={0} z={0} w={76} d={150} h={4} fill={PLATE} />

      {/* The earlier version, behind: rougher, a little off. */}
      <g fill="none" {...hair} strokeOpacity={0.4} strokeDasharray="2.5 2.5">
        <FaceX x={6} y={16} z={16} d={126} h={78} />
        <FaceX x={6} y={24} z={50} d={56} h={36} />
      </g>
      {(() => {
        const [vx, vy] = pt([6, 18, 97])
        return (
          <text x={vx} y={vy} fontFamily={MONO} fontSize={6} letterSpacing={0.8} fill={NAVY} fillOpacity={0.4}>
            V1
          </text>
        )
      })()}

      {/* The stand and the screen. */}
      <Box x={14} y={64} z={4} w={12} d={22} h={4} />
      <Box x={SX - 4} y={Y0} z={Z0} w={4} d={Y1 - Y0} h={Z1 - Z0} fill={{ top: 'var(--iso-paper)', right: 'var(--iso-paper)', left: NEUTRAL.left }} />

      {/* Its interface: a header, an image, a heading and text, one button, a row of three cards. */}
      <g fill={NAVY} fillOpacity={0.35}>
        {[16, 20.5, 25].map((y) => (
          <Dot key={y} at={at(y, 77)} r={1.2} />
        ))}
      </g>
      <Seg a={at(Y0, 72)} b={at(Y1, 72)} {...hair} strokeOpacity={0.18} />
      {F(18, 76, 32, 66, { fill: LAV_TINT, ...line })}
      <path d={pathOf(arcYZ(SX, 60, 56, 4.5), true)} fill="var(--iso-paper)" {...line} strokeWidth={0.9} />
      <path d={pathOf([at(18, 38), at(34, 50), at(46, 42), at(58, 54), at(76, 38)])} fill="none" {...hair} strokeOpacity={0.5} />
      <g {...hair}>
        <Seg a={at(84, 63)} b={at(118, 63)} strokeWidth={2.2} />
        <Seg a={at(84, 56)} b={at(126, 56)} strokeOpacity={0.45} strokeWidth={1} />
        <Seg a={at(84, 51)} b={at(122, 51)} strokeOpacity={0.45} strokeWidth={1} />
        <Seg a={at(84, 46)} b={at(110, 46)} strokeOpacity={0.45} strokeWidth={1} />
      </g>
      <Box x={SX} y={btn.y0} z={btn.z0} w={2} d={btn.y1 - btn.y0} h={btn.z1 - btn.z0} fill={LAVENDER} />
      <Seg a={[SX + 2, btn.y0 + 8, (btn.z0 + btn.z1) / 2]} b={[SX + 2, btn.y1 - 8, (btn.z0 + btn.z1) / 2]} stroke="var(--iso-paper)" strokeWidth={1.3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {[
        [18, 52],
        [60, 94],
        [102, 128],
      ].map(([y0, y1]) => (
        <g key={y0}>{F(y0, y1, 12, 24, { fill: 'var(--iso-paper)', ...line })}</g>
      ))}

      {/* Redlines: equal gaps, one shared edge. */}
      <Dim y0={52} y1={60} z={27} label="8" />
      <Dim y0={94} y1={102} z={27} label="8" />
      <Seg a={at(84, 70)} b={at(84, 9)} stroke={LAV_DEEP} strokeWidth={0.9} strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />

      {/* The loupe: the button's corner, enlarged. */}
      <path d={`M${bx.toFixed(2)},${by.toFixed(2)} L${L[0]},${L[1] + LR}`} {...hair} strokeOpacity={0.45} />
      <circle cx={bx} cy={by} r={2} fill="none" {...line} strokeWidth={0.9} />
      <defs>
        <clipPath id={clip}>
          <circle cx={L[0]} cy={L[1]} r={LR} />
        </clipPath>
      </defs>
      <circle cx={L[0]} cy={L[1]} r={LR} fill="var(--iso-paper)" />
      <g clipPath={`url(#${clip})`}>
        <g {...hair} strokeOpacity={0.08}>
          {[-16, -8, 0, 8, 16].map((k) => (
            <g key={k}>
              <line x1={L[0] + k} y1={L[1] - LR} x2={L[0] + k} y2={L[1] + LR} />
              <line x1={L[0] - LR} y1={L[1] + k} x2={L[0] + LR} y2={L[1] + k} />
            </g>
          ))}
        </g>
        <path d={`M${L[0] + 10},${L[1] + LR + 2} L${L[0] + 10},${L[1] - 2} Q${L[0] + 10},${L[1] - 12} ${L[0]},${L[1] - 12} L${L[0] - LR - 2},${L[1] - 12} L${L[0] - LR - 2},${L[1] + LR + 2} Z`} fill={LAV} {...line} />
        <path d={`M${L[0] + 10},${L[1] - 2} L${L[0]},${L[1] - 2} L${L[0]},${L[1] - 12}`} fill="none" stroke={LAV_DEEP} strokeWidth={0.8} strokeDasharray="1.5 1.5" vectorEffect="non-scaling-stroke" />
        <circle cx={L[0]} cy={L[1] - 2} r={1} fill={LAV_DEEP} />
        <text x={L[0] - 17} y={L[1] + 8} fontFamily={MONO} fontSize={5} letterSpacing={0.4} fill={NAVY}>
          R 10
        </text>
      </g>
      <circle cx={L[0]} cy={L[1]} r={LR} fill="none" {...line} />
      <circle cx={L[0]} cy={L[1]} r={LR + 3} fill="none" {...hair} strokeOpacity={0.25} />

      {/* The tuning control, in front. */}
      <Box x={40} y={70} z={4} w={26} d={66} h={4} />
      <g {...hair} strokeOpacity={0.5} strokeWidth={1.2}>
        <Seg a={[48, 78, 8]} b={[48, 128, 8]} />
        <Seg a={[58, 78, 8]} b={[58, 128, 8]} />
      </g>
      <Seg a={[48, 78, 8]} b={[48, 96, 8]} stroke={NAVY} strokeWidth={1.6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <Cylinder cx={48} cy={96} z={8} r={3.4} h={3} />
      <Seg a={[58, 78, 8]} b={[58, 112, 8]} stroke={LAV_DEEP} strokeWidth={1.6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <g className="rf-knob">
        <Cylinder cx={58} cy={112} z={8} r={3.4} h={3} fill={LAVENDER} />
      </g>
    </Art>
  )
}
