import type { CSSProperties } from 'react'
import { Box, Dot, FaceX, FaceY, Flat, LAV_DEEP, LAV_TINT, LAVENDER, MONO, NAVY, NAVY_FILL, NEUTRAL, PLATE, Seg, hair, line, pathOf, poly, pt, type Fill, type V3 } from './iso'

/*
  "The archive": the Works page hero illustration.

  A low plinth, like a table in a studio, holds the kinds of work the page collects, each standing or lying as the
  real thing would:
    a website        standing at the back, held in a dashed lavender selection frame (the piece being looked at);
    a phone screen   standing at the right, turned to face the other way;
    drawings         a stack of engineering sheets lying in front, the top one a plan with a green circuit run;
    an identity      a small deck of colour swatches at the front left.
  Lavender marks the design work, green the engineering; navy holds it together. Same isometric kit, palette and
  line rules as the other heroes (iso.tsx). Still: the gallery below is the moving part of the page.
*/

const GREEN = 'var(--iso-green)'
const SCREEN: Fill = { top: 'var(--iso-paper)', right: 'var(--iso-n-right)', left: 'var(--iso-paper)' }
const T = 10 // plinth height

function Tag({ at, n, label, dx = 10, dy = -14, anchor = 'start' }: { at: V3; n: string; label: string; dx?: number; dy?: number; anchor?: 'start' | 'end' }) {
  const [x, y] = pt(at)
  const tx = x + dx
  const ty = y + dy
  return (
    <g>
      <circle cx={x} cy={y} r={1.6} fill={NAVY} />
      <path d={`M${x},${y} L${tx},${ty} h${anchor === 'start' ? 6 : -6}`} fill="none" {...hair} strokeOpacity={0.55} />
      <text x={anchor === 'start' ? tx + 8 : tx - 8} y={ty + 2.2} textAnchor={anchor} fontFamily={MONO} fontSize={6.2} letterSpacing={1} fill={NAVY}>
        <tspan fillOpacity={0.45}>{n} </tspan>
        {label}
      </text>
    </g>
  )
}

export function WorksArt({ className = '' }: { className?: string }) {
  // Website: standing in the plane y = 22 (screen facing the viewer), 84 wide, 54 tall.
  const WY = 22
  const WX = 14
  const WZ = T + 2
  const WW = 84
  const WH = 54
  const wt = (v: number) => WZ + WH - v
  // Phone: standing in the plane x = 150 (screen facing right), 30 deep, 60 tall.
  const PX = 144
  const PY = 30
  const PZ = T + 2
  const PD = 30
  const PH = 60
  const ph = (v: number) => PZ + PH - v
  // Drawings: a stack lying in front.
  const SX = 84
  const SY = 92
  const sheet = (k: number) => ({ x: SX - k * 2.5, y: SY + k * 2.5, z: T + k * 1.2 })
  const top = sheet(2)
  const tz = top.z + 1.2

  return (
    <svg
      viewBox="-180 -60 356 241"
      role="img"
      aria-label="An isometric drawing of a studio table holding the kinds of work Aurel makes: a website held in a selection frame, a phone screen, a stack of engineering drawings with a green circuit on the top sheet, and a small deck of brand colour swatches."
      className={`block overflow-visible ${className}`}
      style={{ '--accent': 'var(--iso-lav)' } as CSSProperties}
    >
      {/* Ground shadow and the plinth. */}
      <polygon points={poly([[-10, -10, 0], [188, -10, 0], [188, 166, 0], [-10, 166, 0]])} fill={NAVY} fillOpacity={0.04} />
      <Box x={0} y={0} z={0} w={176} d={156} h={T} fill={PLATE} />
      <g {...hair} strokeOpacity={0.12}>
        {[44, 88, 132].map((x) => (
          <Seg key={`x${x}`} a={[x, 0, T]} b={[x, 156, T]} />
        ))}
        {[39, 78, 117].map((y) => (
          <Seg key={`y${y}`} a={[0, y, T]} b={[176, y, T]} />
        ))}
      </g>

      {/* The website, on a slim stand. */}
      <Box x={WX + 30} y={WY - 6} z={T} w={24} d={10} h={2} fill={NEUTRAL} />
      <Box x={WX} y={WY - 3} z={WZ} w={WW} d={3} h={WH} fill={SCREEN} />
      <FaceY x={WX} y={WY} z={wt(9)} w={WW} h={9} fill={NAVY} {...line} />
      <g fill="var(--iso-paper)" fillOpacity={0.7}>
        {[5, 9, 13].map((u) => (
          <Dot key={u} at={[WX + u, WY, wt(4.5)]} r={1} />
        ))}
      </g>
      <FaceY x={WX + 6} y={WY} z={wt(40)} w={44} h={26} fill={LAV_TINT} {...line} strokeOpacity={0.6} />
      <g {...hair} strokeWidth={1.4}>
        <Seg a={[WX + 56, WY, wt(18)]} b={[WX + 78, WY, wt(18)]} />
      </g>
      <g {...hair} strokeOpacity={0.45}>
        {[24, 29, 34].map((v, i) => (
          <Seg key={v} a={[WX + 56, WY, wt(v)]} b={[WX + [76, 72, 66][i], WY, wt(v)]} />
        ))}
      </g>
      <Box x={WX + 56} y={WY} z={wt(48)} w={18} d={2} h={6} fill={LAVENDER} />
      <g {...hair} strokeOpacity={0.3}>
        <Seg a={[WX + 6, WY, wt(47)]} b={[WX + 30, WY, wt(47)]} />
      </g>
      {/* Selected: a dashed lavender frame, its corner handles, and the pointer. */}
      <polygon
        points={poly([[WX - 4, WY + 0.5, WZ - 4], [WX + WW + 4, WY + 0.5, WZ - 4], [WX + WW + 4, WY + 0.5, WZ + WH + 4], [WX - 4, WY + 0.5, WZ + WH + 4]])}
        fill="none"
        stroke={LAV_DEEP}
        strokeWidth={1.3}
        strokeDasharray="4 3"
        vectorEffect="non-scaling-stroke"
      />
      {(
        [
          [WX - 4, WZ - 4],
          [WX + WW + 4, WZ - 4],
          [WX + WW + 4, WZ + WH + 4],
          [WX - 4, WZ + WH + 4],
        ] as const
      ).map(([u, z]) => {
        const [x, y] = pt([u, WY + 0.5, z])
        return <rect key={`${u}-${z}`} x={x - 2.2} y={y - 2.2} width={4.4} height={4.4} fill="var(--iso-paper)" stroke={LAV_DEEP} strokeWidth={1.1} vectorEffect="non-scaling-stroke" />
      })}
      {(() => {
        const [x, y] = pt([WX + 70, WY + 0.5, wt(46)])
        return <path d={`M${x},${y} l0,13 l3.4,-3 l2.4,5.4 l2.2,-1 l-2.3,-5.2 l4.6,-0.2 Z`} fill="var(--iso-paper)" {...line} strokeWidth={1} />
      })()}

      {/* The phone, standing, screen to the right. */}
      <Box x={PX - 4} y={PY} z={PZ} w={4} d={PD} h={PH} fill={{ top: 'var(--iso-paper)', right: 'var(--iso-paper)', left: 'var(--iso-n-left)' }} />
      <Box x={PX - 10} y={PY + 6} z={T} w={12} d={18} h={2} fill={NEUTRAL} />
      <FaceX x={PX} y={PY + 2.5} z={PZ + 2.5} d={PD - 5} h={PH - 5} fill="var(--iso-paper)" {...line} strokeOpacity={0.35} />
      <FaceX x={PX} y={PY + 5} z={ph(30)} d={PD - 10} h={20} fill={LAV_TINT} {...line} strokeOpacity={0.6} />
      <g {...hair} strokeWidth={1.3}>
        <Seg a={[PX, PY + 5, ph(8)]} b={[PX, PY + 17, ph(8)]} />
      </g>
      <g {...hair} strokeOpacity={0.45}>
        {[36, 41].map((v, i) => (
          <Seg key={v} a={[PX, PY + 5, ph(v)]} b={[PX, PY + [22, 16][i], ph(v)]} />
        ))}
      </g>
      <polygon points={poly([[PX, PY + 5, ph(52)], [PX, PY + 25, ph(52)], [PX, PY + 25, ph(46)], [PX, PY + 5, ph(46)]])} fill={LAVENDER.top} {...line} />

      {/* The drawings: three sheets, the top one a plan with one circuit drawn. */}
      {[0, 1, 2].map((k) => {
        const s = sheet(k)
        return <Box key={k} x={s.x} y={s.y} z={s.z} w={70} d={46} h={1.2} fill={PLATE} />
      })}
      <g fill="none" {...hair} strokeWidth={1.1} strokeOpacity={0.8}>
        <polygon points={poly([[top.x + 6, top.y + 5, tz], [top.x + 64, top.y + 5, tz], [top.x + 64, top.y + 41, tz], [top.x + 6, top.y + 41, tz]])} />
        <path d={pathOf([[top.x + 28, top.y + 5, tz], [top.x + 28, top.y + 22, tz]])} />
        <path d={pathOf([[top.x + 44, top.y + 22, tz], [top.x + 44, top.y + 41, tz]])} />
        <path d={pathOf([[top.x + 6, top.y + 22, tz], [top.x + 64, top.y + 22, tz]])} />
      </g>
      <path
        d={pathOf([[top.x + 14, top.y + 30, tz], [top.x + 14, top.y + 14, tz], [top.x + 52, top.y + 14, tz], [top.x + 52, top.y + 32, tz]])}
        fill="none"
        stroke={GREEN}
        strokeWidth={1.6}
        strokeDasharray="4 2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {(
        [
          [top.x + 14, top.y + 30],
          [top.x + 52, top.y + 32],
        ] as const
      ).map(([x, y]) => (
        <Dot key={x} at={[x, y, tz]} r={2} fill="var(--iso-paper)" stroke={GREEN} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
      ))}
      <Box x={top.x + 22} y={top.y + 10} z={tz} w={6} d={2.4} h={4} fill={NAVY_FILL} />

      {/* The identity: a small deck of swatches. */}
      {[
        { y: 128, fill: NAVY_FILL },
        { y: 122, fill: LAVENDER },
        { y: 116, fill: SCREEN },
      ].map((s, i) => (
        <Box key={i} x={20 + i * 2} y={s.y} z={T + i * 1.6} w={34} d={20} h={1.6} fill={s.fill} />
      ))}
      <Flat x={28} y={121} z={T + 4.8} w={8} d={8} fill="none" {...hair} strokeOpacity={0.4} />

      {/* What each one is. */}
      <Tag at={[WX + WW + 4, WY + 0.5, WZ + WH + 4]} n="01" label="WEBSITES" dx={14} dy={-12} />
      <Tag at={[PX, PY + PD, PZ + PH]} n="02" label="PRODUCTS" dx={24} dy={-8} />
      <Tag at={[top.x + 70, top.y + 46, tz]} n="03" label="DRAWINGS" dx={16} dy={16} />
      <Tag at={[20, 136, T]} n="04" label="IDENTITY" dx={-16} dy={20} anchor="end" />
    </svg>
  )
}
