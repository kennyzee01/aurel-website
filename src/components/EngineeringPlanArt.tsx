import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

/*
  The Aurel Engineering hero: the residential electrical layout (public/assets/electrical-plan.png), redrawn as a
  finished technical illustration rather than traced.

  Same building, same rooms, same services: two bedrooms, two baths and a tall living room across the top; dining,
  the entrance with its distribution board, a store, the kitchen and the stair across the bottom. Walls are navy and
  stand slightly proud of the sheet (a soft offset shadow); furniture is quiet grey; the services are the colour.
  Every circuit leaves the DB and runs out along the hall in its own lane:
    red    lighting   pendants, downlights and wall lights, with their switches
    blue   sockets    socket outlets and the extract fans
    green  AC         the indoor units, and down through the wall to the outdoor unit
  A legend and a title block sit under the plan, as on a real sheet.

  Drawn in the reference's own coordinates (px of the source image), so the arrangement stays recognisable.
  Motion (see "Engineering plan" in index.css): the walls settle, then lighting, sockets and AC come on in turn.
  Reduced motion shows the finished sheet.

  Dark mode (the colours below are CSS variables, set per theme in index.css): the sheet becomes a dark drawing with
  light walls, and the services light up. Light travels along the real circuit runs (the same polylines, drawn again as
  short bright dashes: `.ep-pulse`), the fittings are lit one after another in a slow sweep (`.ep-node`), and the
  distribution board and pendants give off a faint glow. All of it is off in light mode, still under reduced motion,
  and only runs while the sheet is on screen.
*/

const NAVY = 'var(--ep-wall)'
const RED = 'var(--ep-red)'
const BLUE = 'var(--ep-blue)'
const GREEN = 'var(--ep-green)'
const GREY = 'var(--ep-grey)'
const FLOOR = 'var(--ep-floor)'
const PAPER = 'var(--ep-paper)'
const MONO = 'Geist Mono, ui-monospace, monospace'

type Pt = [number, number]
const pts = (p: Pt[]) => p.map(([x, y]) => `${x},${y}`).join(' ')

/* Walls -------------------------------------------------------------------------------------------------------- */

/** Wall runs, as [x1, y1, x2, y2]. Gaps between runs are door and window openings. */
const WALLS: number[][] = [
  // Outer: top
  [120, 100, 190, 100], [370, 100, 440, 100], [440, 100, 470, 100], [530, 100, 560, 100],
  [560, 60, 560, 100], [560, 60, 620, 60], [880, 60, 940, 60], [940, 60, 940, 100],
  [940, 100, 970, 100], [1030, 100, 1060, 100], [1060, 100, 1160, 100], [1340, 100, 1380, 100],
  // Outer: right
  [1380, 100, 1380, 180], [1380, 330, 1380, 400], [1380, 400, 1430, 400], [1430, 400, 1430, 430],
  [1430, 530, 1430, 560], [1380, 560, 1430, 560], [1380, 560, 1380, 800],
  // Outer: bottom
  [1200, 800, 1380, 800], [760, 800, 900, 800], [610, 800, 760, 800], [600, 800, 610, 800], [460, 800, 530, 800],
  [360, 800, 460, 800], [80, 800, 180, 800],
  // Outer: left
  [80, 620, 80, 800], [80, 400, 80, 460], [80, 400, 120, 400], [120, 330, 120, 400], [120, 100, 120, 190],
  // Inside
  [440, 100, 440, 345], [440, 395, 440, 400], [440, 340, 470, 340], [520, 340, 560, 340], [560, 100, 560, 430],
  [80, 400, 460, 400], [460, 400, 460, 440], [460, 500, 460, 800],
  [560, 430, 580, 430], [640, 430, 860, 430], [920, 430, 940, 430], [940, 100, 940, 430],
  [940, 340, 975, 340], [1025, 340, 1060, 340], [1060, 100, 1060, 345], [1060, 395, 1060, 400], [1060, 400, 1380, 400],
  [1100, 400, 1100, 440], [1100, 500, 1100, 560], [1100, 560, 1380, 560],
  [610, 530, 650, 530], [710, 530, 800, 530], [860, 530, 1100, 530], [610, 530, 610, 800], [760, 530, 760, 800],
]
const WALL = 18

/** Window openings: [x1, y1, x2, y2] along the wall line. */
const WINDOWS: number[][] = [
  [190, 100, 370, 100], [470, 100, 530, 100], [620, 60, 880, 60], [970, 100, 1030, 100], [1160, 100, 1340, 100],
  [1380, 180, 1380, 330], [1430, 430, 1430, 530], [900, 800, 1200, 800], [180, 800, 360, 800], [80, 460, 80, 620], [120, 190, 120, 330],
]

/** Doors: hinge, the closed edge's far end, and the side the leaf opens to (as a unit vector). */
const DOORS: { a: Pt; b: Pt; open: Pt }[] = [
  { a: [440, 395], b: [440, 345], open: [1, 0] },
  { a: [470, 340], b: [520, 340], open: [0, 1] },
  { a: [580, 430], b: [640, 430], open: [0, -1] },
  { a: [920, 430], b: [860, 430], open: [0, -1] },
  { a: [1025, 340], b: [975, 340], open: [0, 1] },
  { a: [1060, 395], b: [1060, 345], open: [-1, 0] },
  { a: [460, 440], b: [460, 500], open: [-1, 0] },
  { a: [650, 530], b: [710, 530], open: [0, 1] },
  { a: [800, 530], b: [860, 530], open: [0, 1] },
  { a: [1100, 500], b: [1100, 440], open: [1, 0] },
  { a: [600, 800], b: [530, 800], open: [0, -1] },
]

const FOOTPRINT: Pt[] = [[80, 400], [120, 400], [120, 100], [560, 100], [560, 60], [940, 60], [940, 100], [1380, 100], [1380, 400], [1430, 400], [1430, 560], [1380, 560], [1380, 800], [80, 800]]

function Door({ a, b, open }: (typeof DOORS)[number]) {
  const w = Math.hypot(b[0] - a[0], b[1] - a[1])
  const leaf: Pt = [a[0] + open[0] * w, a[1] + open[1] * w]
  // Sweep direction: from the open leaf back to the closed position.
  const cross = (leaf[0] - a[0]) * (b[1] - a[1]) - (leaf[1] - a[1]) * (b[0] - a[0])
  return (
    <g fill="none" stroke={NAVY} strokeWidth={2} strokeLinecap="round">
      <line x1={a[0]} y1={a[1]} x2={leaf[0]} y2={leaf[1]} strokeWidth={3} />
      <path d={`M${leaf[0]},${leaf[1]} A${w},${w} 0 0 ${cross > 0 ? 1 : 0} ${b[0]},${b[1]}`} strokeOpacity={0.35} strokeDasharray="4 5" />
    </g>
  )
}

function Window({ w }: { w: number[] }) {
  const [x1, y1, x2, y2] = w
  const h = y1 === y2
  const o = WALL / 2 - 2
  return (
    <g stroke={NAVY} strokeWidth={1.8}>
      {h ? <rect x={x1} y={y1 - WALL / 2} width={x2 - x1} height={WALL} fill={PAPER} stroke="none" /> : <rect x={x1 - WALL / 2} y={y1} width={WALL} height={y2 - y1} fill={PAPER} stroke="none" />}
      {[-o, 0, o].map((d) => (h ? <line key={d} x1={x1} y1={y1 + d} x2={x2} y2={y2 + d} strokeOpacity={d ? 1 : 0.35} /> : <line key={d} x1={x1 + d} y1={y1} x2={x2 + d} y2={y2} strokeOpacity={d ? 1 : 0.35} />))}
    </g>
  )
}

/* Furniture and fittings: quiet grey outlines ------------------------------------------------------------------ */

const R = (x: number, y: number, w: number, h: number, rx = 3) => <rect x={x} y={y} width={w} height={h} rx={rx} />

function Furniture() {
  const bath = (dx: number, flip: boolean) => {
    const X = (x: number, w = 0) => (flip ? 1500 - x - w : x) + dx
    return (
      <g>
        {R(X(452, 96), 114, 96, 42, 8)}
        {R(X(474, 28), 198, 28, 12)}
        <ellipse cx={X(488)} cy={228} rx={12} ry={16} />
        {R(X(520, 30), 278, 30, 30, 6)}
        <circle cx={X(535)} cy={293} r={9} />
      </g>
    )
  }
  return (
    <g fill="none" stroke={GREY} strokeWidth={2.2} strokeLinejoin="round">
      {/* Bedroom 1 */}
      {R(150, 190, 170, 140, 6)}
      {R(157, 199, 30, 56, 6)}
      {R(157, 265, 30, 56, 6)}
      <line x1={215} y1={190} x2={215} y2={330} />
      {R(392, 128, 38, 122)}
      <line x1={392} y1={189} x2={430} y2={189} />
      {/* Bedroom 2 */}
      {R(1180, 190, 170, 140, 6)}
      {R(1313, 199, 30, 56, 6)}
      {R(1313, 265, 30, 56, 6)}
      <line x1={1285} y1={190} x2={1285} y2={330} />
      {R(1070, 128, 38, 122)}
      <line x1={1070} y1={189} x2={1108} y2={189} />
      {/* Baths */}
      {bath(0, false)}
      {bath(0, true)}
      {/* Living: sofa, two armchairs, a low table */}
      {R(660, 158, 170, 52, 8)}
      {[717, 773].map((x) => (
        <line key={x} x1={x} y1={168} x2={x} y2={210} />
      ))}
      {R(604, 222, 46, 104, 8)}
      {R(850, 222, 46, 104, 8)}
      {R(696, 300, 94, 46, 4)}
      {/* Dining: table, chairs, sideboard */}
      {R(222, 520, 84, 160, 4)}
      {[540, 588, 636].map((y) => (
        <g key={y}>
          {R(202, y, 14, 26)}
          {R(312, y, 14, 26)}
        </g>
      ))}
      {R(250, 500, 28, 14)}
      {R(250, 686, 28, 14)}
      {R(176, 736, 172, 30)}
      {/* Kitchen: island with hob, run of units with sink */}
      {R(1010, 612, 165, 98, 4)}
      {[[1034, 636], [1062, 636], [1034, 686], [1062, 686]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={10} />
      ))}
      {R(1326, 574, 42, 214, 2)}
      {R(1332, 640, 30, 44, 6)}
      {R(780, 738, 120, 50, 2)}
      {/* Store: shelving */}
      {R(624, 548, 26, 236, 2)}
      {[600, 660, 720].map((y) => (
        <line key={y} x1={624} y1={y} x2={650} y2={y} />
      ))}
      {/* Stair: two flights and a landing */}
      {R(1180, 418, 230, 132, 2)}
      <line x1={1180} y1={484} x2={1410} y2={484} />
      {Array.from({ length: 9 }, (_, i) => 1206 + i * 22).map((x) => (
        <g key={x}>
          <line x1={x} y1={418} x2={x} y2={484} />
          <line x1={x} y1={484} x2={x} y2={550} />
        </g>
      ))}
      <path d="M1196,451 L1396,451 M1384,443 L1396,451 L1384,459" strokeWidth={1.6} />
    </g>
  )
}

/* Services ----------------------------------------------------------------------------------------------------- */

/** Circuits as orthogonal runs. Each set leaves the DB and travels the hall in its own lane. */
const LIGHTING: Pt[][] = [
  [[495, 640], [495, 450], [1160, 450]],
  [[475, 450], [475, 468], [158, 468], [158, 594], [154, 594], [154, 708], [372, 708], [372, 594], [348, 594], [348, 468]],
  [[158, 594], [348, 594]],
  [[495, 450], [495, 375], [358, 375], [358, 154]],
  [[358, 260], [218, 260]],
  [[218, 204], [218, 346]],
  [[358, 154], [132, 154], [132, 372]],
  [[743, 450], [743, 130]],
  [[604, 128], [889, 128]],
  [[655, 418], [655, 395], [837, 395], [837, 418]],
  [[1005, 450], [1005, 375], [1146, 375], [1146, 165]],
  [[1146, 261], [1284, 261]],
  [[1284, 205], [1284, 347]],
  [[1146, 165], [1368, 165], [1368, 370]],
  [[1160, 450], [1160, 420], [1250, 420]],
  [[685, 450], [685, 640]],
  [[510, 705], [510, 772], [866, 772], [866, 661], [1229, 661]],
  [[866, 751], [1282, 751]],
  [[1097, 661], [1097, 751]],
  [[530, 385], [530, 138], [474, 138]],
  [[1010, 385], [1010, 138], [1026, 138]],
]
const SOCKETS: Pt[][] = [
  [[520, 640], [520, 468], [1150, 468]],
  [[470, 468], [440, 468], [440, 782], [98, 782], [98, 640]],
  [[530, 468], [530, 385], [140, 385], [140, 150]],
  [[530, 385], [530, 180], [500, 180]],
  [[575, 468], [575, 250]],
  [[925, 468], [925, 250]],
  [[1010, 468], [1010, 385], [1365, 385], [1365, 150]],
  [[1010, 385], [1010, 180]],
  [[525, 705], [525, 788], [1365, 788], [1365, 575]],
]
const AC: Pt[][] = [
  [[545, 640], [545, 486], [1040, 486]],
  [[485, 486], [485, 112], [280, 112]],
  [[780, 486], [780, 80]],
  [[1040, 486], [1040, 112], [1220, 112]],
  [[555, 705], [555, 830]],
]

/* Light points as the original drawing places them (render/walkthrough.py uses the same positions). */
const DOWNLIGHTS: Pt[] = [
  [158, 468], [348, 468], [158, 594], [348, 594], [154, 708], [372, 708],
  [358, 154], [218, 204], [358, 260], [218, 346], [358, 354],
  [604, 128], [744, 128], [889, 128], [744, 386], [620, 450], [900, 450],
  [1146, 165], [1284, 205], [1146, 261], [1284, 347], [1146, 355],
  [922, 661], [1097, 661], [1229, 661], [866, 751], [1097, 751], [1282, 751],
  [544, 138], [956, 138], [1250, 420], [685, 640],
]
const PENDANTS: Pt[] = [[744, 262], [256, 594], [474, 137], [1026, 137]]
const WALL_LIGHTS: { p: Pt; d: Pt }[] = [
  { p: [655, 418], d: [0, 1] }, { p: [837, 418], d: [0, 1] },
  { p: [132, 156], d: [-1, 0] }, { p: [132, 372], d: [-1, 0] },
  { p: [1368, 165], d: [1, 0] }, { p: [1368, 370], d: [1, 0] },
]
const SWITCHES: Pt[] = [[425, 330], [1075, 330], [592, 412], [908, 412], [446, 515], [872, 546], [722, 546], [1116, 516], [530, 352], [970, 352], [616, 784]]
const SOCKET_POINTS: Pt[] = [[440, 560], [300, 782], [98, 690], [300, 385], [140, 330], [140, 232], [575, 255], [575, 335], [925, 255], [925, 335], [1200, 385], [1365, 330], [1365, 232], [950, 788], [1150, 788], [1365, 700], [1365, 600]]
const FANS: Pt[] = [[500, 180], [1000, 180]]
const AC_UNITS: { p: Pt; w: number }[] = [{ p: [280, 112], w: 64 }, { p: [780, 80], w: 72 }, { p: [1220, 112], w: 64 }]

const run = (p: Pt[]) => <polyline points={pts(p)} />

function Circuits({ set, color, cls, dash, lag = 0 }: { set: Pt[][]; color: string; cls: string; dash: string; lag?: number }) {
  return (
    <>
      <g className={`ep-circuit ${cls}`} fill="none" stroke={color} strokeWidth={3.2} strokeDasharray={dash} strokeLinejoin="round">
        {set.map((p, i) => (
          <g key={i}>{run(p)}</g>
        ))}
      </g>
      {/* Dark mode: a short bright segment of light travelling each run, from where the run begins. The first run of a set
          is its trunk, which leaves the board; the rest branch from it, so they follow a beat later. */}
      <g className={`ep-pulses ${cls}`} fill="none" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {set.map((p, i) => (
          <polyline key={i} points={pts(p)} pathLength={100} className="ep-pulse" style={{ '--pd': `${i ? lag + 0.9 + (i % 7) * 0.22 : lag}s` } as CSSProperties} />
        ))}
      </g>
    </>
  )
}

/** A fitting, lit in its turn: `--n` is its place in the sweep. */
const Node = ({ n, children }: { n: number; children: ReactNode }) => (
  <g className="ep-node" style={{ '--n': n } as CSSProperties}>
    {children}
  </g>
)

const Downlight = ({ p }: { p: Pt }) => (
  <g>
    <circle cx={p[0]} cy={p[1]} r={8.5} fill={PAPER} stroke={RED} strokeWidth={2.6} />
    <circle cx={p[0]} cy={p[1]} r={3.4} fill={RED} />
  </g>
)
const Pendant = ({ p }: { p: Pt }) => (
  <g stroke={RED} strokeWidth={2.6} fill={PAPER}>
    <circle cx={p[0]} cy={p[1]} r={17} />
    <circle cx={p[0]} cy={p[1]} r={8} />
    <path d={`M${p[0] - 17},${p[1]} H${p[0] + 17} M${p[0]},${p[1] - 17} V${p[1] + 17}`} fill="none" />
  </g>
)
const WallLight = ({ p, d }: { p: Pt; d: Pt }) => {
  const ang = Math.atan2(d[1], d[0]) * (180 / Math.PI)
  return (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${ang})`}>
      <path d="M0,-9 A9,9 0 0 0 0,9 Z" fill={PAPER} stroke={RED} strokeWidth={2.6} />
      <circle cx={-3.5} cy={0} r={2.6} fill={RED} />
    </g>
  )
}
const Switch = ({ p }: { p: Pt }) => (
  <g stroke={RED} strokeWidth={2.4} strokeLinecap="round">
    <circle cx={p[0]} cy={p[1]} r={5.5} fill={PAPER} />
    <path d={`M${p[0] + 4},${p[1] - 4} L${p[0] + 12},${p[1] - 12} L${p[0] + 16},${p[1] - 8}`} fill="none" />
  </g>
)
const Socket = ({ p }: { p: Pt }) => (
  <g>
    <circle cx={p[0]} cy={p[1]} r={9.5} fill={PAPER} stroke={BLUE} strokeWidth={2.6} />
    <circle cx={p[0] - 3.4} cy={p[1] - 1.5} r={1.8} fill={BLUE} />
    <circle cx={p[0] + 3.4} cy={p[1] - 1.5} r={1.8} fill={BLUE} />
    <rect x={p[0] - 1.2} y={p[1] + 2.4} width={2.4} height={3.6} fill={BLUE} />
  </g>
)
const Fan = ({ p }: { p: Pt }) => (
  <g>
    <rect x={p[0] - 11} y={p[1] - 11} width={22} height={22} rx={3} fill={BLUE} />
    <path d={`M${p[0]},${p[1]} q-1,-8 6,-7 M${p[0]},${p[1]} q8,-1 7,6 M${p[0]},${p[1]} q1,8 -6,7 M${p[0]},${p[1]} q-8,1 -7,-6`} fill="none" stroke={PAPER} strokeWidth={2} strokeLinecap="round" />
  </g>
)
const AcUnit = ({ p, w }: { p: Pt; w: number }) => (
  <g>
    <rect x={p[0] - w / 2} y={p[1] - 8} width={w} height={16} rx={3} fill={PAPER} stroke={GREEN} strokeWidth={2.6} />
    {[-0.25, 0, 0.25].map((f) => (
      <line key={f} x1={p[0] + f * w - 0} y1={p[1] - 3.5} x2={p[0] + f * w} y2={p[1] + 3.5} stroke={GREEN} strokeWidth={2} strokeLinecap="round" />
    ))}
  </g>
)

/** The distribution board, with its outgoing ways. */
function Board() {
  const ways = [490, 500, 510, 520, 530, 540, 550, 560]
  return (
    <g>
      <rect x={472} y={636} width={104} height={74} rx={4} fill={NAVY} />
      <rect x={480} y={644} width={88} height={18} rx={2} fill="none" stroke={PAPER} strokeOpacity={0.35} strokeWidth={1.5} />
      {ways.map((x) => (
        <rect key={x} x={x - 3} y={647} width={6} height={12} rx={1} fill={x < 510 ? RED : x < 535 ? BLUE : GREEN} />
      ))}
      <text x={524} y={694} textAnchor="middle" fontFamily={MONO} fontSize={20} fontWeight={600} letterSpacing={2} fill={PAPER}>
        DB
      </text>
      <circle cx={562} cy={688} r={3.5} fill={GREEN} className="ep-live" />
    </g>
  )
}

/* Legend and title block --------------------------------------------------------------------------------------- */

function Legend() {
  const Item = ({ x, y, icon, label }: { x: number; y: number; icon: ReactNode; label: string }) => (
    <g transform={`translate(${x} ${y})`}>
      <g transform="translate(14 0)">{icon}</g>
      <text x={40} y={7} fontFamily={MONO} fontSize={19} letterSpacing={0.6} fill={NAVY} fillOpacity={0.78}>
        {label}
      </text>
    </g>
  )
  const lineIcon = (c: string, dash: string) => <line x1={-14} y1={0} x2={16} y2={0} stroke={c} strokeWidth={3.2} strokeDasharray={dash} />
  const col = [96, 400, 704]
  return (
    <g>
      <line x1={80} y1={892} x2={1430} y2={892} stroke={NAVY} strokeOpacity={0.14} strokeWidth={2} />
      <text x={80} y={930} fontFamily={MONO} fontSize={17} letterSpacing={3.4} fill={NAVY} fillOpacity={0.5}>
        LEGEND
      </text>
      <Item x={col[0]} y={968} icon={<Pendant p={[0, 0]} />} label="Ceiling light, pendant" />
      <Item x={col[0]} y={1008} icon={<Downlight p={[0, 0]} />} label="Downlight" />
      <Item x={col[0]} y={1048} icon={<Switch p={[-4, 4]} />} label="Switch" />
      <Item x={col[1]} y={968} icon={<Socket p={[0, 0]} />} label="Socket outlet" />
      <Item x={col[1]} y={1008} icon={<Fan p={[0, 0]} />} label="Extract fan" />
      <Item x={col[1]} y={1048} icon={<AcUnit p={[0, 0]} w={30} />} label="AC unit" />
      <Item x={col[2]} y={968} icon={lineIcon(RED, '10 7')} label="Lighting circuit" />
      <Item x={col[2]} y={1008} icon={lineIcon(BLUE, '10 7')} label="Socket circuit" />
      <Item x={col[2]} y={1048} icon={lineIcon(GREEN, '16 6 3 6')} label="AC circuit" />
      {/* Title block */}
      <g transform="translate(1046 912)">
        <rect width={384} height={156} rx={6} fill="none" stroke={NAVY} strokeOpacity={0.22} strokeWidth={2} />
        <line x1={0} y1={56} x2={384} y2={56} stroke={NAVY} strokeOpacity={0.14} strokeWidth={2} />
        <line x1={214} y1={56} x2={214} y2={156} stroke={NAVY} strokeOpacity={0.14} strokeWidth={2} />
        <circle cx={26} cy={28} r={6} fill={GREEN} />
        <text x={44} y={35} fontFamily={MONO} fontSize={19} fontWeight={600} letterSpacing={2.2} fill={NAVY}>
          AUREL ENGINEERING
        </text>
        <text x={20} y={92} fontFamily={MONO} fontSize={14} letterSpacing={2.2} fill={NAVY} fillOpacity={0.5}>
          DRAWING
        </text>
        <text x={20} y={124} fontFamily={MONO} fontSize={17} letterSpacing={0.2} fill={NAVY}>
          Electrical layout
        </text>
        <text x={232} y={92} fontFamily={MONO} fontSize={14} letterSpacing={2.2} fill={NAVY} fillOpacity={0.5}>
          SHEET · SCALE
        </text>
        <text x={232} y={124} fontFamily={MONO} fontSize={17} letterSpacing={0.2} fill={NAVY}>
          E-01 · 1:100
        </text>
      </g>
    </g>
  )
}

/** North point and a scale bar, outside the building to the upper left. */
function Marks() {
  return (
    <g>
      <g transform="translate(58 92)">
        <circle r={22} fill="none" stroke={NAVY} strokeOpacity={0.35} strokeWidth={2} />
        <path d="M0,-17 L7,8 L0,3 L-7,8 Z" fill={NAVY} />
        <text y={-30} textAnchor="middle" fontFamily={MONO} fontSize={16} fontWeight={600} fill={NAVY}>
          N
        </text>
      </g>
      <g transform="translate(80 860)" fontFamily={MONO} fontSize={14} fill={NAVY} fillOpacity={0.55}>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 50} y={-6} width={50} height={8} fill={i % 2 ? PAPER : NAVY} fillOpacity={i % 2 ? 1 : 0.7} stroke={NAVY} strokeOpacity={0.5} strokeWidth={1.4} />
        ))}
        <text x={0} y={22}>0</text>
        <text x={200} y={22} textAnchor="middle">5 m</text>
      </g>
    </g>
  )
}

export function EngineeringPlanArt({ className = '' }: { className?: string }) {
  // The light only moves while the sheet is on screen.
  const sheet = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = sheet.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? el.setAttribute('data-live', '') : el.removeAttribute('data-live')), { threshold: 0.1 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const wallPath = WALLS.map(([x1, y1, x2, y2]) => `M${x1},${y1} L${x2},${y2}`).join(' ')
  return (
    <div ref={sheet} className={`ep-sheet relative overflow-hidden rounded-[24px] border border-fg/[0.06] bg-[var(--ep-paper)] lg:rounded-[32px] ${className}`}>
      <svg
        viewBox="20 20 1450 1080"
        role="img"
        aria-label="An electrical floor plan of a house, drawn as a technical sheet. Navy walls outline two bedrooms, two bathrooms and a living room across the top, and a dining room, entrance hall with the distribution board, a store, a kitchen and a stair across the bottom. From the distribution board, red lighting circuits run to pendants, downlights, wall lights and switches; blue socket circuits run to socket outlets and extract fans; green AC circuits run to three indoor units and out to the outdoor unit. A legend and title block sit beneath the plan."
        className="block h-auto w-full"
      >
        <defs>
          <radialGradient id="ep-glow-g">
            <stop offset="0" stopColor="var(--ep-green)" stopOpacity={0.2} />
            <stop offset="1" stopColor="var(--ep-green)" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="ep-glow-w">
            <stop offset="0" stopColor="var(--ep-red)" stopOpacity={0.13} />
            <stop offset="1" stopColor="var(--ep-red)" stopOpacity={0} />
          </radialGradient>
        </defs>
        {/* The building: floor, then the walls standing slightly proud of it. */}
        <g className="ep-walls">
          <polygon points={pts(FOOTPRINT)} fill={FLOOR} />
          <Furniture />
          <path d={wallPath} transform="translate(6 7)" stroke={NAVY} strokeOpacity={0.09} strokeWidth={WALL} strokeLinecap="square" fill="none" />
          <path d={wallPath} stroke={NAVY} strokeWidth={WALL} strokeLinecap="square" fill="none" />
          {WINDOWS.map((w, i) => (
            <Window key={i} w={w} />
          ))}
          {DOORS.map((d, i) => (
            <Door key={i} {...d} />
          ))}
          <Marks />
        </g>

        {/* Services: lighting, then sockets, then AC, each circuit set with its own points. */}
        <Circuits set={LIGHTING} color={RED} cls="ep-l" dash="10 7" />
        <Circuits set={SOCKETS} color={BLUE} cls="ep-s" dash="10 7" lag={0.35} />
        <Circuits set={AC} color={GREEN} cls="ep-a" dash="16 6 3 6" lag={0.7} />

        <g className="ep-points ep-l" style={{ '--d': '0ms' } as CSSProperties}>
          {DOWNLIGHTS.map((p, i) => (
            <Node key={p.join()} n={i}>
              <Downlight p={p} />
            </Node>
          ))}
          {PENDANTS.map((p, i) => (
            <Node key={p.join()} n={i * 7 + 2}>
              <Pendant p={p} />
            </Node>
          ))}
          {WALL_LIGHTS.map((w, i) => (
            <Node key={w.p.join()} n={i * 5 + 1}>
              <WallLight {...w} />
            </Node>
          ))}
          {SWITCHES.map((p, i) => (
            <Node key={p.join()} n={i * 3}>
              <Switch p={p} />
            </Node>
          ))}
        </g>
        <g className="ep-points ep-s">
          {SOCKET_POINTS.map((p, i) => (
            <Node key={p.join()} n={i * 2 + 5}>
              <Socket p={p} />
            </Node>
          ))}
          {FANS.map((p, i) => (
            <Node key={p.join()} n={i * 9 + 3}>
              <Fan p={p} />
            </Node>
          ))}
        </g>
        <g className="ep-points ep-a">
          {AC_UNITS.map((u, i) => (
            <Node key={u.p.join()} n={i * 8 + 6}>
              <AcUnit {...u} />
            </Node>
          ))}
          {/* The outdoor unit, outside the entrance wall. */}
          <rect x={517} y={830} width={76} height={40} rx={4} fill={PAPER} stroke={GREEN} strokeWidth={2.6} />
          <circle cx={540} cy={850} r={12} fill="none" stroke={GREEN} strokeWidth={2.2} />
          <path d="M534,850 L546,850 M540,844 L540,856" stroke={GREEN} strokeWidth={2} />
          {[566, 574, 582].map((x) => (
            <line key={x} x1={x} y1={840} x2={x} y2={860} stroke={GREEN} strokeWidth={2} strokeLinecap="round" />
          ))}
        </g>

        {/* Dark mode: faint pools of light, at the board and under each pendant. */}
        <g className="ep-ambient" aria-hidden>
          <circle cx={524} cy={673} r={170} fill="url(#ep-glow-g)" />
          {PENDANTS.map((p) => (
            <circle key={p.join()} cx={p[0]} cy={p[1]} r={70} fill="url(#ep-glow-w)" />
          ))}
        </g>

        <g className="ep-walls">
          <Board />
          <Legend />
        </g>
      </svg>
    </div>
  )
}
