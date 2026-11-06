import { useId } from 'react'

/**
 * Understand, think, create: three linked forms for the About page's "What we believe" statement on phones.
 *
 * A circle (taking the problem in, with a closer dashed ring inside), a gridded square (the structure thinking gives it)
 * and a solid triangle (the made thing, echoing the Aurel A). Each overlaps the next, and those overlaps are the only
 * lavender: the moments one becomes the next. A fine line threads all three centres and ends on the triangle, and a
 * dashed path below carries the three names, as the homepage's "where a project can start" path does.
 */
export function BeliefArt({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  const circle = { cx: 80, cy: 84, r: 52 }
  const square = { x: 112, y: 32, s: 104 }
  const tri = '248,30 300,136 196,136'
  const centres = [
    { x: 80, label: 'Understand' },
    { x: 164, label: 'Think' },
    { x: 248, label: 'Create' },
  ]
  return (
    <svg viewBox="0 0 328 196" role="img" aria-label="Understand, think, create: a circle, a square and a triangle, each overlapping the next, joined by one line." className={`block h-auto w-full ${className}`}>
      <defs>
        <clipPath id={`${id}-c`}>
          <circle {...circle} />
        </clipPath>
        <clipPath id={`${id}-t`}>
          <polygon points={tri} />
        </clipPath>
      </defs>

      {/* Create: the solid form. */}
      <polygon points={tri} className="fill-navy" />

      {/* Where understanding becomes thinking, and thinking becomes making. */}
      <rect x={square.x} y={square.y} width={square.s} height={square.s} rx={6} clipPath={`url(#${id}-c)`} className="fill-[var(--iso-lav)]" opacity={0.7} />
      <rect x={square.x} y={square.y} width={square.s} height={square.s} rx={6} clipPath={`url(#${id}-t)`} className="fill-[var(--iso-lav)]" />

      {/* Understand: the outline, and a closer look inside it. */}
      <circle {...circle} className="fill-none stroke-navy" strokeWidth={1.25} />
      <circle cx={circle.cx} cy={circle.cy} r={30} className="fill-none stroke-navy" strokeWidth={1} strokeDasharray="2 4" opacity={0.45} />

      {/* Think: the outline, and the structure inside it. */}
      <g className="stroke-text-main" strokeWidth={1} opacity={0.14}>
        {[1, 2].map((n) => (
          <g key={n}>
            <line x1={square.x + (square.s * n) / 3} y1={square.y} x2={square.x + (square.s * n) / 3} y2={square.y + square.s} />
            <line x1={square.x} y1={square.y + (square.s * n) / 3} x2={square.x + square.s} y2={square.y + (square.s * n) / 3} />
          </g>
        ))}
      </g>
      <rect x={square.x} y={square.y} width={square.s} height={square.s} rx={6} className="fill-none stroke-navy" strokeWidth={1.25} />

      {/* The thread through all three, ending on the triangle. */}
      <polyline points="80,84 164,84 248,101" className="fill-none stroke-navy" strokeWidth={1} />
      <circle cx={80} cy={84} r={3} className="fill-navy" />
      <rect x={161} y={81} width={6} height={6} className="fill-navy" />
      <circle cx={248} cy={101} r={4} className="fill-[var(--iso-lav)]" />

      {/* The path and its names. */}
      <line x1={28} y1={160} x2={300} y2={160} className="stroke-text-main" strokeWidth={1} strokeDasharray="3 3" opacity={0.3} />
      {centres.map(({ x, label }, i) => {
        const last = i === centres.length - 1
        return (
          <g key={label}>
            <circle cx={x} cy={160} r={last ? 4 : 3.5} className={last ? 'fill-navy' : 'fill-white stroke-text-main'} strokeWidth={1} strokeOpacity={0.45} />
            <text x={x} y={186} textAnchor="middle" className={`font-mono text-[9.5px] tracking-[0.12em] uppercase ${last ? 'fill-text-main' : 'fill-text-sub-1'}`}>
              {label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
