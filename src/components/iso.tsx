import type { SVGProps } from 'react'

/*
  The Aurel isometric drawing kit. Its colours are CSS variables (--iso-*, set per theme in index.css), so every drawing
  built with it follows the light and dark themes.
   Same projection, palette and line rules as the Studio hero (StudioStack.tsx),
  so every illustration built with it belongs to one family:
    - x runs down-right, y down-left, z straight up;
    - navy 1.1px outlines that never scale with the drawing;
    - white / pale grey faces for structure, lavender only for the part that matters;
    - dashed deep-lavender lines for what connects one thing to another.
*/

export type V3 = [number, number, number]

export const NAVY = 'var(--iso-ink)'
export const LAV = 'var(--iso-lav)'
/** A deeper lavender for lines: the brand lavender is too light to read as a line. */
export const LAV_DEEP = 'var(--iso-lav-deep)'
/** A lavender wash, for light, glass and sky. */
export const LAV_TINT = 'var(--iso-lav-tint)'
export const MONO = 'Geist Mono, ui-monospace, monospace'

const COS = Math.cos(Math.PI / 6)

/** Isometric projection to screen coordinates. */
export const pt = ([x, y, z]: V3): [number, number] => [(x - y) * COS, (x + y) * 0.5 - z]
export const P = (v: V3) => {
  const [a, b] = pt(v)
  return `${a.toFixed(2)},${b.toFixed(2)}`
}
export const poly = (pts: V3[]) => pts.map(P).join(' ')
export const pathOf = (pts: V3[], close = false) => `M${pts.map(P).join('L')}${close ? 'Z' : ''}`

export type Fill = { top: string; right: string; left: string }
export const NEUTRAL: Fill = { top: 'var(--iso-n-top)', right: 'var(--iso-n-right)', left: 'var(--iso-n-left)' }
export const LAVENDER: Fill = { top: LAV, right: 'var(--iso-l-right)', left: 'var(--iso-l-left)' }
export const PLATE: Fill = { top: 'var(--iso-p-top)', right: 'var(--iso-p-right)', left: 'var(--iso-p-left)' }
export const NAVY_FILL: Fill = { top: 'var(--iso-nv-top)', right: 'var(--iso-nv-right)', left: 'var(--iso-nv-left)' }

export const line = { stroke: NAVY, strokeWidth: 1.1, strokeLinejoin: 'round', strokeLinecap: 'round', vectorEffect: 'non-scaling-stroke' } as const
export const hair = { stroke: NAVY, strokeWidth: 0.8, strokeLinecap: 'round', vectorEffect: 'non-scaling-stroke' } as const
export const trace = { stroke: LAV_DEEP, strokeWidth: 1.8, strokeDasharray: '5 3', strokeLinecap: 'round', fill: 'none', vectorEffect: 'non-scaling-stroke' } as const

type Gp = Omit<SVGProps<SVGGElement>, 'x' | 'y' | 'z' | 'd' | 'fill'>

/** A solid box: footprint (x, y, w, d) at height z, h tall. Only the three visible faces are drawn. */
export function Box({ x, y, z, w, d, h, fill = NEUTRAL, ...rest }: { x: number; y: number; z: number; w: number; d: number; h: number; fill?: Fill } & Gp) {
  const t = z + h
  return (
    <g {...line} {...rest}>
      <polygon points={poly([[x + w, y, t], [x + w, y + d, t], [x + w, y + d, z], [x + w, y, z]])} fill={fill.right} />
      <polygon points={poly([[x, y + d, t], [x + w, y + d, t], [x + w, y + d, z], [x, y + d, z]])} fill={fill.left} />
      <polygon points={poly([[x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]])} fill={fill.top} />
    </g>
  )
}

type Pp = Omit<SVGProps<SVGPolygonElement>, 'x' | 'y' | 'z' | 'd' | 'width' | 'height'>

/** A flat rectangle lying in the floor plane at height z. */
export const Flat = ({ x, y, z, w, d, ...rest }: { x: number; y: number; z: number; w: number; d: number } & Pp) => (
  <polygon points={poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]])} {...rest} />
)

/** A flat rectangle standing upright, facing the viewer's left (the plane y = const). */
export const FaceY = ({ x, y, z, w, h, ...rest }: { x: number; y: number; z: number; w: number; h: number } & Pp) => (
  <polygon points={poly([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]])} {...rest} />
)

/** A flat rectangle standing upright, facing the viewer's right (the plane x = const). */
export const FaceX = ({ x, y, z, d, h, ...rest }: { x: number; y: number; z: number; d: number; h: number } & Pp) => (
  <polygon points={poly([[x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]])} {...rest} />
)

/** A straight line between two points in space. */
export const Seg = ({ a, b, ...rest }: { a: V3; b: V3 } & Omit<SVGProps<SVGLineElement>, 'a' | 'b'>) => {
  const [x1, y1] = pt(a)
  const [x2, y2] = pt(b)
  return <line x1={x1} y1={y1} x2={x2} y2={y2} {...rest} />
}

/** A dot at a point in space. */
export const Dot = ({ at, r = 2, ...rest }: { at: V3; r?: number } & Omit<SVGProps<SVGCircleElement>, 'r'>) => {
  const [cx, cy] = pt(at)
  return <circle cx={cx} cy={cy} r={r} {...rest} />
}

const rad = (deg: number) => (deg * Math.PI) / 180

/** Points on a horizontal circle (centre cx, cy at height z), from angle a0 to a1 in degrees. */
export function arcXY(cx: number, cy: number, z: number, r: number, a0 = 0, a1 = 360, n = 48): V3[] {
  const out: V3[] = []
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n)
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a), z])
  }
  return out
}

/** Points on an upright circle in the plane y = const. */
export function arcXZ(cx: number, y: number, cz: number, r: number, a0 = 0, a1 = 360, n = 40): V3[] {
  const out: V3[] = []
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n)
    out.push([cx + r * Math.cos(a), y, cz + r * Math.sin(a)])
  }
  return out
}

/** Points on an upright circle in the plane x = const. */
export function arcYZ(x: number, cy: number, cz: number, r: number, a0 = 0, a1 = 360, n = 40): V3[] {
  const out: V3[] = []
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n)
    out.push([x, cy + r * Math.cos(a), cz + r * Math.sin(a)])
  }
  return out
}

/**
 * An upright cylinder (a disc when short). The visible side runs from -45deg to 135deg: the two points where the
 * ellipse is widest on screen.
 */
export function Cylinder({ cx, cy, z, r, h, fill = NEUTRAL, ...rest }: { cx: number; cy: number; z: number; r: number; h: number; fill?: Fill } & Gp) {
  const top = arcXY(cx, cy, z + h, r, 0, 360, 56)
  const side = [...arcXY(cx, cy, z + h, r, -45, 135, 28), ...arcXY(cx, cy, z, r, 135, -45, 28)]
  return (
    <g {...line} {...rest}>
      <path d={pathOf(side, true)} fill={fill.left} />
      <path d={pathOf(top, true)} fill={fill.top} />
    </g>
  )
}

/** A smooth curve between two points in space, bowed upward on screen by `lift`. */
export function curve(a: V3, b: V3, lift: number) {
  const [x1, y1] = pt(a)
  const [x2, y2] = pt(b)
  const mx = (x1 + x2) / 2
  const my = Math.min(y1, y2) - lift
  return `M${x1.toFixed(2)},${y1.toFixed(2)} Q${mx.toFixed(2)},${my.toFixed(2)} ${x2.toFixed(2)},${y2.toFixed(2)}`
}
