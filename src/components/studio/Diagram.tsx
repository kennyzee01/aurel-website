import type { CSSProperties } from 'react'
import type { DiagramSpec, DNode, Side } from '../../content/studio/diagrams'

/*
  An information architecture or a flow, drawn as SVG from a spec (content/studio/diagrams.ts): crisp at any size, in
  the page's own typeface and the case study's colours. Connectors are orthogonal lines with arrowheads; a label on a
  connector sits on a small plate of the background colour. On narrow screens the drawing keeps a minimum width and
  scrolls sideways rather than shrinking its text out of reach.
*/

const FILL: Record<NonNullable<DNode['kind']>, { fill: string; stroke?: string; text: string; weight: number }> = {
  root: { fill: 'var(--deep)', text: '#fff', weight: 700 },
  start: { fill: 'var(--accent)', text: 'var(--on-accent)', weight: 600 },
  section: { fill: 'var(--ink)', text: '#fff', weight: 600 },
  node: { fill: '#fff', stroke: 'var(--ink-30)', text: 'var(--ink)', weight: 500 },
  key: { fill: 'var(--tint)', stroke: 'var(--accent)', text: 'var(--ink)', weight: 600 },
  decision: { fill: 'var(--tint)', stroke: 'var(--accent)', text: 'var(--ink)', weight: 600 },
}

function anchor(n: DNode, s: Side): [number, number] {
  const [x, y] = n.at
  const w = n.w / 2
  const h = n.h / 2
  return s === 't' ? [x, y - h] : s === 'b' ? [x, y + h] : s === 'l' ? [x - w, y] : [x + w, y]
}

export function Diagram({ spec, label }: { spec: DiagramSpec; label: string }) {
  const nodes = Object.fromEntries(spec.nodes.map((n) => [n.id, n]))
  const fs = spec.font ?? 15
  return (
    <div className="no-scrollbar overflow-x-auto rounded-[20px] bg-white ring-1 ring-[var(--ink-15)]">
      <svg viewBox={`0 0 ${spec.w} ${spec.h}`} role="img" aria-label={label} className="block h-auto w-full" style={{ minWidth: spec.min ?? 720, fontFamily: 'inherit' } as CSSProperties}>
        <defs>
          <marker id={`dg-arrow-${spec.id}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0.8 9 5 0 9.2z" fill="var(--ink-60)" />
          </marker>
        </defs>
        {spec.edges.map((e, i) => {
          const a = nodes[e.from]
          const b = nodes[e.to]
          const p = [anchor(a, e.fs ?? 'b'), ...(e.via ?? []), anchor(b, e.ts ?? 't')]
          const d = p.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join(' ')
          const arrow = `url(#dg-arrow-${spec.id})`
          return (
            <path
              key={i}
              d={d}
              fill="none"
              stroke="var(--ink-60)"
              strokeWidth={1.6}
              strokeLinejoin="round"
              markerEnd={e.arrow === 'none' ? undefined : arrow}
              markerStart={e.arrow === 'both' ? arrow : undefined}
            />
          )
        })}
        {spec.edges
          .filter((e) => e.label)
          .map((e, i) => {
            const [x, y] = e.labelAt!
            const w = e.label!.length * fs * 0.52 + 14
            return (
              <g key={`l${i}`}>
                <rect x={x - w / 2} y={y - fs * 0.8} width={w} height={fs * 1.6} rx={fs * 0.4} fill="#fff" />
                <text x={x} y={y} fontSize={fs * 0.85} textAnchor="middle" dominantBaseline="central" fill="var(--ink-60)" fontWeight={500}>
                  {e.label}
                </text>
              </g>
            )
          })}
        {spec.nodes.map((n) => {
          const st = FILL[n.kind ?? 'node']
          const [x, y] = n.at
          const lines = n.label.split('\n')
          const size = n.kind === 'root' ? fs * 1.5 : fs
          return (
            <g key={n.id}>
              {n.kind === 'decision' ? (
                <path d={`M${x} ${y - n.h / 2} L${x + n.w / 2} ${y} L${x} ${y + n.h / 2} L${x - n.w / 2} ${y}Z`} fill={st.fill} stroke={st.stroke} strokeWidth={1.6} strokeLinejoin="round" />
              ) : (
                <rect x={x - n.w / 2} y={y - n.h / 2} width={n.w} height={n.h} rx={n.kind === 'start' ? n.h / 2 : 12} fill={st.fill} stroke={st.stroke} strokeWidth={st.stroke ? 1.4 : 0} />
              )}
              <text x={x} y={y} fontSize={size} fontWeight={st.weight} fill={st.text} textAnchor="middle" dominantBaseline="central" letterSpacing="-0.01em">
                {lines.map((l, k) => (
                  <tspan key={k} x={x} dy={k === 0 ? `${-(lines.length - 1) * 0.6}em` : '1.2em'}>
                    {l}
                  </tspan>
                ))}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
