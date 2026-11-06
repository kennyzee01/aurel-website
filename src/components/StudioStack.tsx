import type { CSSProperties, ReactNode, SVGProps } from 'react'

/*
  "What's underneath": the Aurel Studio hero illustration.

  An exploded, isometric stack of three plates, read bottom to top:
    01 Research    everything we learn: a crowded plate of irregular blocks of every size and height.
    02 Structure   the layout, drawn as a dashed wireframe.
    03 Experience  the screen people actually use: calm, with only three things on it.
  Of all the research, only three blocks are lavender. Dashed lavender lines carry exactly those three up through
  their wireframe slots into the three parts of the final screen. Lavender means "what matters"; navy is structure.
  The experience is simple because the complexity underneath was understood and edited, not ignored.

  Everything is drawn from true 3D coordinates through one isometric projection, so the geometry is exact.
  Motion (see "Studio stack" in index.css): on load the stack opens from closed, then the guides and the three
  lavender lines appear. After that it is still.
*/

type V3 = [number, number, number]

const NAVY = 'var(--iso-ink)'
const LAV = 'var(--iso-lav)'
/** A deeper lavender, for the lines that carry what matters: the brand lavender is too light to read as a line. */
const LAV_DEEP = 'var(--iso-lav-deep)'
const COS = Math.cos(Math.PI / 6)

/** Isometric projection: x runs down-right, y down-left, z straight up. */
const P = ([x, y, z]: V3) => `${((x - y) * COS).toFixed(2)},${((x + y) * 0.5 - z).toFixed(2)}`
const poly = (pts: V3[]) => pts.map(P).join(' ')

/** Plate size, thickness, and the height of each plate in the exploded stack. */
const L = 120
const T = 5
const Z = [0, 140, 280] as const

type Fill = { top: string; right: string; left: string }
const NEUTRAL: Fill = { top: 'var(--iso-paper)', right: 'var(--iso-n-right)', left: 'var(--iso-n-left)' }
const LAVENDER: Fill = { top: LAV, right: 'var(--iso-l-right)', left: 'var(--iso-l-left)' }
const PLATE: Fill = { top: 'var(--iso-paper)', right: 'var(--iso-p-right)', left: 'var(--iso-p-left)' }

const line = { stroke: NAVY, strokeWidth: 1.1, strokeLinejoin: 'round', vectorEffect: 'non-scaling-stroke' } as const

/** A solid box: footprint (x, y, w, d) on a plate at height z, h tall. Only the three visible faces are drawn. */
function Box({ x, y, z, w, d, h, fill = NEUTRAL }: { x: number; y: number; z: number; w: number; d: number; h: number; fill?: Fill }) {
  const t = z + h
  return (
    <g {...line}>
      <polygon points={poly([[x + w, y, t], [x + w, y + d, t], [x + w, y + d, z], [x + w, y, z]])} fill={fill.right} />
      <polygon points={poly([[x, y + d, t], [x + w, y + d, t], [x + w, y + d, z], [x, y + d, z]])} fill={fill.left} />
      <polygon points={poly([[x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]])} fill={fill.top} />
    </g>
  )
}

/** A flat rectangle lying on a surface at height z (for things drawn on a plate's top face). */
const Flat = ({ x, y, z, w, d, ...rest }: { x: number; y: number; z: number; w: number; d: number } & Omit<SVGProps<SVGPolygonElement>, 'x' | 'y' | 'z' | 'd' | 'width'>) => (
  <polygon points={poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]])} {...rest} />
)

/* The final screen's three parts, in plate coordinates. The research blocks that matter sit directly beneath them. */
const HEADER = { x: 14, y: 12, w: 92, d: 14 }
const CONTENT = { x: 14, y: 34, w: 92, d: 46 }
const BUTTON = { x: 14, y: 88, w: 42, d: 18 }
const centre = (r: { x: number; y: number; w: number; d: number }): [number, number] => [r.x + r.w / 2, r.y + r.d / 2]

/** Research: what matters (lavender), placed under its slot, among everything else. */
const KEY = [
  { x: 52, y: 14, w: 16, d: 10, h: 14 },
  { x: 49, y: 48, w: 22, d: 16, h: 24 },
  { x: 27, y: 90, w: 16, d: 12, h: 10 },
]
const NOISE = [
  { x: 8, y: 8, w: 14, d: 14, h: 18 },
  { x: 76, y: 6, w: 18, d: 12, h: 8 },
  { x: 100, y: 10, w: 12, d: 20, h: 26 },
  { x: 10, y: 32, w: 20, d: 10, h: 10 },
  { x: 82, y: 34, w: 14, d: 14, h: 16 },
  { x: 102, y: 42, w: 10, d: 10, h: 6 },
  { x: 8, y: 58, w: 16, d: 18, h: 22 },
  { x: 76, y: 66, w: 22, d: 12, h: 12 },
  { x: 104, y: 64, w: 10, d: 22, h: 30 },
  { x: 52, y: 74, w: 12, d: 10, h: 6 },
  { x: 6, y: 96, w: 12, d: 14, h: 8 },
  { x: 56, y: 94, w: 14, d: 10, h: 16 },
  { x: 80, y: 90, w: 18, d: 18, h: 20 },
  { x: 104, y: 98, w: 10, d: 12, h: 10 },
]
// Painter's order: back to front.
const RESEARCH = [...KEY.map((b) => ({ ...b, key: true })), ...NOISE.map((b) => ({ ...b, key: false }))].sort((a, b) => a.x + a.y + a.w + a.d - (b.x + b.y + b.w + b.d))

function Plate({ z, children }: { z: number; children?: ReactNode }) {
  return (
    <g>
      <Box x={0} y={0} z={z} w={L} d={L} h={T} fill={PLATE} />
      {children}
    </g>
  )
}

/** A dashed vertical guide between two heights, at plate coordinates (x, y). */
const Guide = ({ x, y, z0, z1, className = 'ss-guide', ...rest }: { x: number; y: number; z0: number; z1: number; className?: string } & SVGProps<SVGLineElement>) => {
  const [a, b] = [P([x, y, z0]).split(','), P([x, y, z1]).split(',')]
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className={className} {...rest} />
}

/** Where the annotation column starts, right of the stack (in drawing units). */
const TAG_X = 132
const TAG_W = 128

/** An annotation tag in the references' technical style, with a leader line from its plate's right corner. */
function Tag({ n, label, z }: { n: string; label: string; z: number }) {
  const [cx, cy] = P([L, 0, z + T / 2]).split(',').map(Number)
  return (
    <g className="ss-tag">
      <line x1={cx + 4} y1={cy} x2={TAG_X} y2={cy} stroke={NAVY} strokeWidth={0.9} strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
      <circle cx={cx + 4} cy={cy} r={1.8} fill={NAVY} />
      <rect x={TAG_X} y={cy - 11} width={TAG_W} height={22} rx={2} fill="var(--iso-paper)" stroke={NAVY} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
      <text x={TAG_X + 10} y={cy + 3.4} fontFamily="Geist Mono, ui-monospace, monospace" fontSize={9.5} letterSpacing={1.1} fill={NAVY}>
        <tspan fillOpacity={0.5}>{n} / </tspan>
        {label}
      </text>
    </g>
  )
}

/** The three lavender lines: from each key research block, up through its wireframe slot, into the screen. */
function Traces() {
  return (
    <g className="ss-trace">
      {KEY.map((b, i) => {
        const [x, y] = [b.x + b.w / 2, b.y + b.d / 2]
        return (
          <g key={i} style={{ '--i': i } as CSSProperties}>
            <circle cx={P([x, y, T + b.h]).split(',')[0]} cy={P([x, y, T + b.h]).split(',')[1]} r={2.4} fill={LAV_DEEP} />
            <Guide x={x} y={y} z0={T + b.h} z1={Z[1]} stroke={LAV_DEEP} strokeWidth={2} strokeDasharray="5 3" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="ss-trace-line" />
          </g>
        )
      })}
    </g>
  )
}
function TracesUpper() {
  return (
    <g className="ss-trace">
      {[HEADER, CONTENT, BUTTON].map((r, i) => {
        const [x, y] = centre(r)
        return (
          <g key={i} style={{ '--i': i + 3 } as CSSProperties}>
            <circle cx={P([x, y, Z[2] + T + 0.5]).split(',')[0]} cy={P([x, y, Z[2] + T + 0.5]).split(',')[1]} r={2.4} fill={LAV_DEEP} />
            <Guide x={x} y={y} z0={Z[1] + T} z1={Z[2]} stroke={LAV_DEEP} strokeWidth={2} strokeDasharray="5 3" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="ss-trace-line" />
          </g>
        )
      })}
    </g>
  )
}

/** Guides at the plate's three visible corners, between one plate and the next. */
const CornerGuides = ({ z0, z1 }: { z0: number; z1: number }) => (
  <g stroke={NAVY} strokeOpacity={0.22} strokeWidth={0.8} strokeDasharray="2 4" vectorEffect="non-scaling-stroke">
    <Guide x={0} y={L} z0={z0} z1={z1} />
    <Guide x={L} y={0} z0={z0} z1={z1} />
    <Guide x={L} y={L} z0={z0} z1={z1} />
  </g>
)

function Stack({ tags }: { tags: boolean }) {
  const s = Z[1] + T
  const e = Z[2] + T
  return (
    <>
      {/* 01 Research */}
      <g className="ss-layer" style={{ '--drop': '0px' } as CSSProperties}>
        <Plate z={Z[0]}>
          {RESEARCH.map((b, i) => (
            <Box key={i} x={b.x} y={b.y} z={T} w={b.w} d={b.d} h={b.h} fill={b.key ? LAVENDER : NEUTRAL} />
          ))}
        </Plate>
      </g>
      <CornerGuides z0={T} z1={Z[1]} />
      <Traces />

      {/* 02 Structure: the layout as a dashed wireframe, with faint column lines. */}
      <g className="ss-layer" style={{ '--drop': '110px' } as CSSProperties}>
        <Plate z={Z[1]}>
          <g stroke={NAVY} strokeOpacity={0.12} strokeWidth={0.8} vectorEffect="non-scaling-stroke">
            {[30, 60, 90].map((x) => (
              <line key={x} x1={P([x, 6, s]).split(',')[0]} y1={P([x, 6, s]).split(',')[1]} x2={P([x, L - 6, s]).split(',')[0]} y2={P([x, L - 6, s]).split(',')[1]} />
            ))}
          </g>
          <g fill="none" stroke={NAVY} strokeWidth={1} strokeDasharray="3 2.5" vectorEffect="non-scaling-stroke">
            <Flat {...HEADER} z={s} />
            <Flat {...CONTENT} z={s} />
            <Flat {...BUTTON} z={s} stroke={NAVY} />
          </g>
          {[HEADER, CONTENT, BUTTON].map((r, i) => {
            const [x, y] = centre(r)
            const [px, py] = P([x, y, s]).split(',')
            return <circle key={i} cx={px} cy={py} r={2.2} fill={LAV} stroke={NAVY} strokeWidth={0.8} vectorEffect="non-scaling-stroke" />
          })}
        </Plate>
      </g>
      <CornerGuides z0={s} z1={Z[2]} />
      <TracesUpper />

      {/* 03 Experience: the screen. A navy header, one content area, one lavender action, and two lines of text. */}
      <g className="ss-layer" style={{ '--drop': '220px' } as CSSProperties}>
        <Plate z={Z[2]}>
          <Flat {...HEADER} z={e} fill={NAVY} {...line} />
          <Flat {...CONTENT} z={e} fill="var(--iso-lav-tint)" {...line} />
          {/* A quiet mark inside the content area: three rules, nothing more. */}
          <g stroke={NAVY} strokeOpacity={0.45} strokeWidth={1} strokeLinecap="round" vectorEffect="non-scaling-stroke">
            {[44, 52, 60].map((y, i) => {
              const [a, b] = [P([24, y, e]).split(','), P([24 + [58, 70, 40][i], y, e]).split(',')]
              return <line key={y} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
            })}
          </g>
          <Box {...BUTTON} z={e} h={4} fill={LAVENDER} />
          <g stroke={NAVY} strokeWidth={1.2} strokeLinecap="round" vectorEffect="non-scaling-stroke">
            {[92, 100].map((y, i) => {
              const [a, b] = [P([66, y, e]).split(','), P([66 + [40, 26][i], y, e]).split(',')]
              return <line key={y} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
            })}
          </g>
        </Plate>
      </g>

      {tags && (
        <>
          <Tag n="01" label="RESEARCH" z={Z[0]} />
          <Tag n="02" label="STRUCTURE" z={Z[1]} />
          <Tag n="03" label="EXPERIENCE" z={Z[2]} />
        </>
      )}
    </>
  )
}

const LABEL =
  'An exploded technical drawing of three stacked layers. At the bottom, research: a crowded plate of irregular blocks, three of them lavender. In the middle, structure: a dashed wireframe of a layout. On top, the experience: a simple screen. Dashed lavender lines carry the three lavender blocks up through the wireframe into the three parts of the final screen.'

/**
 * The full drawing with annotations from tablet up; on phones a tighter crop without the tags, so the idea
 * (crowded research, a clean screen, three lines between them) still reads at a small size.
 */
export function StudioStack({ className = '' }: { className?: string }) {
  return (
    <div className={`studio-stack ${className}`}>
      <svg viewBox="-116 -300 384 432" role="img" aria-label={LABEL} className="hidden size-full overflow-visible sm:block">
        <Stack tags />
      </svg>
      <svg viewBox="-112 -300 224 432" role="img" aria-label={LABEL} className="block size-full overflow-visible sm:hidden">
        <Stack tags={false} />
      </svg>
    </div>
  )
}
