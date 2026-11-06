import { useLayoutEffect, useRef, type PointerEvent, type ReactNode } from 'react'

/** Space between the active card and its neighbours, in px. */
const GAP = 12
/** Movement (px) before a press becomes a drag; below it, taps reach the card (and the film's controls). */
const SLOP = 8
/** A release past this share of the card's width, or flicked faster than FLICK px/ms, moves one project. */
const COMMIT = 0.18
const FLICK = 0.45
const EASE = 'transform 560ms cubic-bezier(0.2, 0, 0, 1)'

export type DeckPeek = { src: string; contain: boolean; bg: string }

/**
 * The phone presentation of the featured-work player: the active card (`children`) in the middle, with the edges of
 * the previous and next projects just showing beside it. Dragging moves the whole deck with the finger; on release
 * it snaps to the nearest project: past a fifth of a card (or with a flick) it calls `onStep(±1)` and glides the new
 * card in from where the drag left it, otherwise it settles back.
 *
 * - The neighbours are pictures only (aria-hidden, no pointer events), so they never take a tap.
 * - Vertical movement is left to the page (touch-action: pan-y); a press only becomes a drag once it moves sideways.
 * - A drag never also counts as a click on the card underneath.
 * - Position is written straight to the track's style, so dragging never re-renders React.
 */
export function SwipeDeck({
  children,
  prev,
  next,
  stepKey,
  onStep,
  onDragging,
  reduced,
}: {
  children: ReactNode
  prev?: DeckPeek
  next?: DeckPeek
  /** Changes whenever the active project changes; the glide-in starts from it. */
  stepKey: string
  onStep: (dir: 1 | -1) => void
  onDragging?: (on: boolean) => void
  reduced: boolean
}) {
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: number; x: number; y: number; dx: number; t: number; v: number; live: boolean } | null>(null)
  const suppressClick = useRef(false)
  // Where the next card starts its glide from (px), set just before onStep.
  const from = useRef<number | null>(null)
  const canMove = Boolean(prev && next)

  const place = (x: number, animate: boolean) => {
    const el = track.current
    if (!el) return
    el.style.transition = animate && !reduced ? EASE : 'none'
    el.style.transform = `translate3d(${x}px, 0, 0)`
  }

  // After the active project changes from a drag, the new card is drawn centred; shift it back to where the
  // drag left it, then let it glide to the centre.
  useLayoutEffect(() => {
    if (from.current === null) return
    const x = from.current
    from.current = null
    place(x, false)
    void track.current?.offsetWidth // commit the start position before animating
    place(0, true)
  }, [stepKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const end = (e: PointerEvent, cancelled = false) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    if (!d.live) return
    onDragging?.(false)
    suppressClick.current = true
    window.setTimeout(() => (suppressClick.current = false), 0)
    const w = track.current?.offsetWidth ?? 1
    const dir: 1 | -1 = d.dx < 0 ? 1 : -1
    const withDrag = Math.sign(d.v) === Math.sign(d.dx)
    // Far enough and not being pulled back, or a quick flick in the drag's direction.
    const commit = (Math.abs(d.dx) > w * COMMIT && (withDrag || Math.abs(d.v) < 0.2)) || (withDrag && Math.abs(d.v) > FLICK)
    if (!cancelled && commit && canMove) {
      // The new card sat one step away; it starts where it is now and comes to the centre.
      from.current = d.dx + dir * (w + GAP)
      onStep(dir)
    } else place(0, true)
  }

  return (
    // Full-bleed, clipped at the screen edges, so only slivers of the neighbours show.
    <div className="-mx-4 overflow-x-clip px-7 sm:-mx-6 sm:px-9">
      <div
        ref={track}
        className="relative touch-pan-y will-change-transform select-none"
        onPointerDown={(e) => {
          if (!canMove || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return
          // A press during the glide takes over from wherever the card is.
          place(0, false)
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, t: e.timeStamp, v: 0, live: false }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d || d.id !== e.pointerId) return
          const dx = e.clientX - d.x
          const dy = e.clientY - d.y
          if (!d.live) {
            if (Math.abs(dy) > SLOP && Math.abs(dy) > Math.abs(dx)) return void (drag.current = null) // a scroll
            if (Math.abs(dx) < SLOP) return
            d.live = true
            e.currentTarget.setPointerCapture(e.pointerId)
            onDragging?.(true)
          }
          const dt = Math.max(1, e.timeStamp - d.t)
          d.v = (dx - d.dx) / dt
          d.dx = dx
          d.t = e.timeStamp
          place(dx, false)
        }}
        onPointerUp={(e) => end(e)}
        onPointerCancel={(e) => end(e, true)}
        onClickCapture={(e) => {
          if (!suppressClick.current) return
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        {prev && <Peek card={prev} side="prev" />}
        {children}
        {next && <Peek card={next} side="next" />}
      </div>
    </div>
  )
}

/** A neighbouring project: its picture only, set back slightly and quiet. */
function Peek({ card, side }: { card: DeckPeek; side: 'prev' | 'next' }) {
  const before = side === 'prev'
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-y-0 w-full overflow-hidden rounded-[16px] border border-fg/10 opacity-45"
      style={{
        [before ? 'right' : 'left']: `calc(100% + ${GAP}px)`,
        transform: 'scale(0.9)',
        transformOrigin: before ? 'right center' : 'left center',
        background: card.bg,
      }}
    >
      <img src={card.src} alt="" draggable={false} decoding="async" className={`absolute inset-0 size-full ${card.contain ? 'object-contain p-[6%]' : 'object-cover'}`} />
    </div>
  )
}
