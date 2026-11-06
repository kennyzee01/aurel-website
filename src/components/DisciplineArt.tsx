import type { CSSProperties, ReactNode } from 'react'
import { Box, Dot, Flat, LAV, LAV_DEEP, LAV_TINT, LAVENDER, MONO, NAVY, NAVY_FILL, PLATE, Seg, arcXY, hair, line, pathOf, pt, type V3 } from './iso'

/*
  "Same structure, two readings": the pair of drawings on the About page's discipline cards.

  Both are the same exploded isometric drawing. The lower plate is identical in each: one plan, drawn as a dashed
  layout, the shared way of thinking. The upper plate reads that same plan two ways:
    Studio        as an interface: a navy header, an image, text, one lavender action, and a variant tried beside it.
    Engineering   as a floor plan: walls on the same lines, a distribution board, and a green lighting circuit
                  running from it into every room.
  Colour lives only on the upper plate. Same kit and rules as the rest of the site's drawings (see iso.tsx).
  On hover (see "Discipline cards" in index.css) the upper plate lifts a little further from the plan.
*/

const GREEN = 'var(--iso-green)'

/** The plate, and the plan both readings share. */
const L = 120
const D = 90
const TH = 4
const TOP = 46
const HEAD = { x: 6, y: 6, w: 108, d: 12 }
const LEFT = { x: 6, y: 24, w: 50, d: 60 }
const RT = { x: 62, y: 24, w: 52, d: 30 }
const RB = { x: 62, y: 60, w: 52, d: 24 }
const REGIONS = [HEAD, LEFT, RT, RB]
type R = typeof HEAD
const mid = (r: R, z: number): V3 => [r.x + r.w / 2, r.y + r.d / 2, z]

/** A layer label at the plate's right-hand corner, with a short leader. */
function Tag({ z, n, label }: { z: number; n: string; label: string }) {
  const [x, y] = pt([L, 0, z + TH / 2])
  return (
    <g>
      <line x1={x + 3} y1={y} x2={x + 16} y2={y} stroke={NAVY} strokeOpacity={0.4} strokeWidth={0.8} strokeDasharray="1.5 2" vectorEffect="non-scaling-stroke" />
      <text x={x + 20} y={y + 2.2} fontFamily={MONO} fontSize={6.4} letterSpacing={1} fill={NAVY}>
        <tspan fillOpacity={0.45}>{n} </tspan>
        <tspan fillOpacity={0.85}>{label}</tspan>
      </text>
    </g>
  )
}

/** The shared plan: identical in both drawings. */
function Plan() {
  const z = TH
  return (
    <>
      <Box x={0} y={0} z={0} w={L} d={D} h={TH} fill={PLATE} />
      <g fill="none" {...line} strokeWidth={0.9} strokeDasharray="3 2.5" strokeOpacity={0.7}>
        {REGIONS.map((r) => (
          <Flat key={`${r.x}-${r.y}`} {...r} z={z} />
        ))}
      </g>
      <g fill={NAVY} fillOpacity={0.5}>
        {REGIONS.map((r) => (
          <Dot key={`${r.x}-${r.y}`} at={mid(r, z)} r={1.3} />
        ))}
      </g>
    </>
  )
}

/** Guides at the plate's three visible corners, between the plan and the reading above it. */
const Guides = () => (
  <g stroke={NAVY} strokeOpacity={0.2} strokeWidth={0.8} strokeDasharray="2 4" vectorEffect="non-scaling-stroke">
    {[
      [0, D],
      [L, 0],
      [L, D],
    ].map(([x, y]) => (
      <Seg key={`${x}-${y}`} a={[x, y, TH]} b={[x, y, TOP]} />
    ))}
  </g>
)

/** One dashed accent line from a region of the plan up into the reading above it. */
const Thread = ({ r, color }: { r: R; color: string }) => (
  <g>
    <Dot at={mid(r, TH)} r={2} fill={color} />
    <Seg a={mid(r, TH)} b={mid(r, TOP)} stroke={color} strokeWidth={1.6} strokeDasharray="4 3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
  </g>
)

function Drawing({ label, upper, color, readingLabel, children }: { label: string; upper: ReactNode; color: string; readingLabel: string; children?: ReactNode }) {
  return (
    <svg viewBox="-92 -60 266 172" role="img" aria-label={label} className="block size-full overflow-visible">
      <Plan />
      <Tag z={0} n="01" label="STRUCTURE" />
      <Guides />
      <Thread r={RB} color={color} />
      <Thread r={LEFT} color={color} />
      <g className="dc-top">
        <Box x={0} y={0} z={TOP} w={L} d={D} h={TH} fill={PLATE} />
        {upper}
        <Tag z={TOP} n="02" label={readingLabel} />
      </g>
      {children}
    </svg>
  )
}

/* ------------------------------------------------------------------------------------------------------------ */

export function StudioReading() {
  const z = TOP + TH
  const [cx, cy] = pt([RB.x + 30, RB.y + 14, z + 4])
  return (
    <Drawing
      color={LAV_DEEP}
      readingLabel="EXPERIENCE"
      label="An exploded isometric drawing. The lower plate is a plan drawn as a dashed layout. The upper plate reads the same plan as an interface: a navy header, a lavender-tinted image, lines of text, and a raised lavender button with a pointer pressing it, a dashed variant of the button tried beside it. Lavender lines rise from the plan into the interface."
      upper={
        <>
          <Flat {...HEAD} z={z} fill={NAVY} {...line} />
          <g fill={LAV}>
            {[96, 101, 106].map((x) => (
              <Dot key={x} at={[x, 12, z]} r={1.1} />
            ))}
          </g>
          <Flat {...LEFT} z={z} fill={LAV_TINT} {...line} />
          <path d={pathOf(arcXY(LEFT.x + 34, LEFT.y + 16, z, 5), true)} fill="var(--iso-paper)" {...line} strokeWidth={0.9} />
          <path d={pathOf([[LEFT.x + 6, LEFT.y + 56, z], [LEFT.x + 22, LEFT.y + 34, z], [LEFT.x + 32, LEFT.y + 44, z], [LEFT.x + 40, LEFT.y + 38, z], [LEFT.x + 46, LEFT.y + 56, z]])} fill="none" {...hair} strokeOpacity={0.55} />
          <g {...hair} strokeWidth={1}>
            <Seg a={[RT.x + 2, RT.y + 6, z]} b={[RT.x + 40, RT.y + 6, z]} strokeWidth={2.2} />
            {[14, 20, 26].map((v, i) => (
              <Seg key={v} a={[RT.x + 2, RT.y + v, z]} b={[RT.x + [48, 44, 30][i], RT.y + v, z]} strokeOpacity={0.45} />
            ))}
          </g>
          {/* The action, and a variant explored beside it. */}
          <Flat x={RB.x + 2} y={RB.y + 14} z={z} w={22} d={8} fill="none" {...line} strokeDasharray="2 2" strokeOpacity={0.45} />
          <Box x={RB.x + 2} y={RB.y + 2} z={z} w={40} d={9} h={4} fill={LAVENDER} />
          <Seg a={[RB.x + 10, RB.y + 6.5, z + 4]} b={[RB.x + 30, RB.y + 6.5, z + 4]} stroke="var(--iso-paper)" strokeWidth={1.3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={`M${cx.toFixed(2)},${cy.toFixed(2)} l0,11 l3,-2.6 l2.1,4.6 l1.9,-0.9 l-2,-4.5 l4,-0.2 Z`} fill="var(--iso-paper)" {...line} strokeWidth={1} />
        </>
      }
    />
  )
}

export function EngineeringReading() {
  const z = TOP + TH
  // The board sits in the corridor (the header strip); the circuit runs along it and drops into each room.
  const db: V3 = [HEAD.x + 4, HEAD.y + 3, z]
  const run: V3[] = [
    [HEAD.x + 10, HEAD.y + 6, z],
    [RT.x + 14, HEAD.y + 6, z],
  ]
  const fittings: V3[] = [mid(LEFT, z), [RT.x + 14, RT.y + 15, z], [RT.x + 38, RT.y + 15, z], mid(RB, z)]
  const drops: V3[][] = [
    [[LEFT.x + LEFT.w / 2, HEAD.y + 6, z], mid(LEFT, z)],
    [[RT.x + 14, HEAD.y + 6, z], [RT.x + 14, RT.y + 15, z], [RT.x + 38, RT.y + 15, z], [RT.x + 38, RB.y + RB.d / 2, z], mid(RB, z)],
  ]
  // Walls on the plan's own lines: outer, and the partitions between the rooms.
  const walls: V3[][] = [
    [[0, 0, z], [L, 0, z], [L, D, z], [0, D, z], [0, 0, z]],
    [[0, 21, z], [26, 21, z]],
    [[36, 21, z], [L, 21, z]],
    [[59, 21, z], [59, 34, z]],
    [[59, 44, z], [59, D, z]],
    [[59, 57, z], [86, 57, z]],
    [[96, 57, z], [L, 57, z]],
  ]
  return (
    <Drawing
      color={GREEN}
      readingLabel="SYSTEMS"
      label="An exploded isometric drawing. The lower plate is a plan drawn as a dashed layout, the same plan as the Studio drawing. The upper plate reads it as a floor plan: navy walls on the same lines, a distribution board in the corridor, and a dashed green lighting circuit running from the board into every room to its light fittings, with a pool of light in the largest room. Green lines rise from the plan into the floor plan."
      upper={
        <>
          <path d={pathOf(arcXY(LEFT.x + LEFT.w / 2, LEFT.y + LEFT.d / 2, z, 16), true)} fill={GREEN} fillOpacity={0.1} />
          <g fill="none" stroke={NAVY} strokeWidth={2.4} strokeLinecap="square" strokeLinejoin="miter" vectorEffect="non-scaling-stroke">
            {walls.map((w) => (
              <path key={w.map((p) => p.join()).join()} d={pathOf(w)} />
            ))}
          </g>
          <g fill="none" stroke={GREEN} strokeWidth={1.2} strokeDasharray="2.5 2" strokeLinecap="round" vectorEffect="non-scaling-stroke">
            <path d={pathOf(run)} />
            {drops.map((d) => (
              <path key={d.map((p) => p.join()).join()} d={pathOf(d)} />
            ))}
          </g>
          {/* Dark mode: light travels the same runs, from the board outwards, then each fitting follows (see .iso-pulse). */}
          <g aria-hidden>
            {[run, ...drops].map((d, i) => (
              <path key={i} d={pathOf(d)} pathLength={100} className="iso-pulse" style={{ '--pd': `${i * 0.5}s` } as CSSProperties} />
            ))}
          </g>
          <Box x={db[0] - 2} y={db[1] - 1} z={z} w={6} d={5} h={6} fill={NAVY_FILL} />
          <Dot at={[db[0] + 4, db[1] + 1.5, z + 4]} r={0.9} fill={GREEN} />
          {fittings.map((f) => (
            <g key={f.join()}>
              <path d={pathOf(arcXY(f[0], f[1], z, 3.2), true)} fill="var(--iso-paper)" stroke={GREEN} strokeWidth={1.1} vectorEffect="non-scaling-stroke" />
              <g stroke={GREEN} strokeWidth={0.9} vectorEffect="non-scaling-stroke">
                <Seg a={[f[0] - 2.2, f[1] - 2.2, z]} b={[f[0] + 2.2, f[1] + 2.2, z]} />
                <Seg a={[f[0] + 2.2, f[1] - 2.2, z]} b={[f[0] - 2.2, f[1] + 2.2, z]} />
              </g>
            </g>
          ))}
        </>
      }
    />
  )
}

