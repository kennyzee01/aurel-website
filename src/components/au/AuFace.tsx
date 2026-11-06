/*
  AU, the Aurel assistant: a character made of four shapes.

    The tile       a soft cream square with a near-black outline: a cell of the periodic table, where gold is Au.
    The eyes       two short upright pills. They carry every expression; there is no other feature most of the time.
    The electron   one gold disc resting on the tile's top-right corner. It is the gold in AU, the detail that makes it
                   recognisable at 16px, and it orbits the tile while AU is thinking.
    The smile      a small arc, shown only when AU greets or acknowledges something.

  Moods (set by the assistant):  idle · greet · listen · think · ack.  Motion lives in index.css under "AU" and is
  switched off for reduced motion, where each mood is shown as a still expression.
*/

export type AuMood = 'idle' | 'greet' | 'listen' | 'think' | 'ack'

export const AU_GOLD = '#D9A23C'
export const AU_CREAM = '#FBF5E7'
export const AU_INK = '#000010'

/** The path the electron follows while AU thinks: just outside the tile, around its rounded corners. */
const ORBIT = 'M40 4 C46 4 46 10 46 16 L46 34 C46 42 42 46 34 46 L14 46 C6 46 2 42 2 34 L2 14 C2 6 6 2 14 2 L34 2 C38 2 40 3 40 4 Z'

/** `still` (reduced motion): no orbit; a thinking AU shows its electron moved to the top of the tile instead. */
export function AuFace({ mood = 'idle', size = 40, className = '', title, still = false }: { mood?: AuMood; size?: number; className?: string; title?: string; still?: boolean }) {
  const happy = mood === 'greet' || mood === 'ack'
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      className={`au-face block shrink-0 overflow-visible ${className}`}
      data-mood={mood}
    >
      <g className="au-body">
        {/* The tile. */}
        <rect x={6} y={8} width={36} height={33} rx={11} fill={AU_CREAM} stroke={AU_INK} strokeWidth={2} />
        {/* The eyes: pills, or arcs when happy. */}
        <g className="au-eyes">
          {happy ? (
            <g fill="none" stroke={AU_INK} strokeWidth={2.2} strokeLinecap="round">
              <path d="M16.6 25.2 q2.3 -3.4 4.6 0" />
              <path d="M26.8 25.2 q2.3 -3.4 4.6 0" />
            </g>
          ) : (
            <g fill={AU_INK}>
              <rect className="au-eye" x={16.8} y={19.5} width={4.4} height={8.6} rx={2.2} />
              <rect className="au-eye" x={26.8} y={19.5} width={4.4} height={8.6} rx={2.2} />
            </g>
          )}
        </g>
        {happy && <path d="M21.2 31.4 q2.8 2.6 5.6 0" fill="none" stroke={AU_INK} strokeWidth={2} strokeLinecap="round" />}
      </g>
      {/* The electron: at rest on the corner, or orbiting while AU thinks. */}
      {mood === 'think' && still ? (
        <circle cx={24} cy={4.5} r={4.6} fill={AU_GOLD} stroke={AU_INK} strokeWidth={2} />
      ) : mood === 'think' ? (
        <g className="au-orbit">
          <circle r={4.6} fill={AU_GOLD} stroke={AU_INK} strokeWidth={2}>
            <animateMotion dur="1.6s" repeatCount="indefinite" path={ORBIT} rotate="0" />
          </circle>
        </g>
      ) : (
        <circle className="au-electron" cx={40} cy={9} r={4.6} fill={AU_GOLD} stroke={AU_INK} strokeWidth={2} />
      )}
    </svg>
  )
}
