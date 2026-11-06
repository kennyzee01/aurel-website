import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'

type CompareSliderProps = {
  /** The rough, hand-drawn concept. Revealed on the left of the handle. */
  wireframe: string
  /** The clean, finished design. Shown on the right of the handle. */
  product: string
  /** Shape of the shared frame (the finished design's own proportions); both images are fitted inside it. */
  width: number
  height: number
  wireframeAlt: string
  productAlt: string
  /** The frame shows, holds the finished design, then sweeps the handle to the right edge, when this turns true. */
  show: boolean
  /** How long the finished design is held on its own, and how long the sweep takes (ms). */
  holdMs?: number
  travelMs?: number
  className?: string
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
// The frame fades in over this long before the hold begins.
const ENTER_MS = 800

/**
 * Before / after comparison. Both images fill one fixed-aspect frame (`object-contain`, centred), so they overlap
 * exactly; the wireframe sits on top and is clipped at the handle, so moving the handle only moves the clip edge.
 * Intro: the finished design is held, then the handle sweeps left to right and stops at the right edge. After that
 * (or as soon as the user touches it) the handle is draggable, clickable and keyboard-operable.
 * Each instance keeps its own position in its own CSS variable, so sliders are independent and dragging never
 * re-renders React.
 */
export function CompareSlider({ wireframe, product, width, height, wireframeAlt, productAlt, show, holdMs = 1700, travelMs = 2600, className = '' }: CompareSliderProps) {
  const reduced = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const boxRef = useRef<HTMLDivElement>(null)
  const handleRef = useRef<HTMLDivElement>(null)
  const pos = useRef(reduced.current ? 1 : 0) // reduced motion: rest at the right edge, no intro
  const touched = useRef(false)
  const drag = useRef<{ id: number; mode: 'mouse' | 'pending' | 'drag'; x: number; y: number } | null>(null)
  const [handleOn, setHandleOn] = useState(reduced.current)

  const setPos = (p: number) => {
    pos.current = clamp(p)
    boxRef.current?.style.setProperty('--p', String(pos.current))
    handleRef.current?.setAttribute('aria-valuenow', String(Math.round(pos.current * 100)))
  }
  const fromClientX = (x: number) => {
    const r = boxRef.current!.getBoundingClientRect()
    return clamp((x - r.left) / r.width)
  }
  const take = () => {
    touched.current = true // the user is in control: the intro stands down
    setHandleOn(true)
  }

  // The intro: hold the finished design, then sweep the clip edge from left to right. Runs once.
  const played = useRef(false)
  useEffect(() => {
    if (!show || reduced.current || played.current) return
    played.current = true
    let raf = 0
    let start = 0
    const frame = (now: number) => {
      if (touched.current) return
      if (!start) start = now
      const t = now - start - ENTER_MS - holdMs
      if (t >= 0) {
        setHandleOn(true)
        setPos(easeInOut(Math.min(1, t / travelMs)))
      }
      if (t < travelMs) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [show, holdMs, travelMs])

  const onPointerDown = (e: PointerEvent) => {
    take()
    if (e.pointerType === 'touch') {
      drag.current = { id: e.pointerId, mode: 'pending', x: e.clientX, y: e.clientY }
    } else {
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = { id: e.pointerId, mode: 'mouse', x: e.clientX, y: e.clientY }
      setPos(fromClientX(e.clientX))
    }
  }
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    if (d.mode === 'pending') {
      const dx = Math.abs(e.clientX - d.x)
      const dy = Math.abs(e.clientY - d.y)
      if (dx > 6 && dx > dy) {
        d.mode = 'drag'
        e.currentTarget.setPointerCapture(e.pointerId)
      } else if (dy > 6) drag.current = null // a vertical swipe is the page scrolling: leave it alone
    }
    if (drag.current && drag.current.mode !== 'pending') setPos(fromClientX(e.clientX))
  }
  const onPointerUp = (e: PointerEvent) => {
    const d = drag.current
    if (d && d.id === e.pointerId && d.mode === 'pending') setPos(fromClientX(e.clientX)) // a tap jumps to that point
    drag.current = null
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 0.2 : 0.05
    const next = e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? pos.current - step : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? pos.current + step : e.key === 'Home' ? 0 : e.key === 'End' ? 1 : null
    if (next === null) return
    e.preventDefault()
    take()
    setPos(next)
  }

  const fit = 'absolute inset-0 size-full object-contain select-none'

  return (
    <div
      ref={boxRef}
      className={`relative w-full cursor-ew-resize touch-pan-y select-none transition-opacity duration-[800ms] ease-out ${show || reduced.current ? 'opacity-100' : 'opacity-0'} ${className}`}
      style={{ aspectRatio: `${width} / ${height}`, '--p': pos.current } as CSSProperties}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (drag.current = null)}
    >
      <img src={product} alt={productAlt} draggable={false} className={fit} />
      <img src={wireframe} alt={wireframeAlt} draggable={false} className={fit} style={{ clipPath: 'inset(0 calc((1 - var(--p)) * 100%) 0 0)' }} />

      {/* Divider and handle. The wide, transparent box is the grab target. */}
      <div
        ref={handleRef}
        role="slider"
        tabIndex={0}
        aria-label={`Compare ${wireframeAlt.toLowerCase()} with ${productAlt.toLowerCase()}`}
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={reduced.current ? 100 : 0}
        onKeyDown={onKeyDown}
        className={`group absolute inset-y-0 left-[calc(var(--p)*100%)] flex w-11 -translate-x-1/2 items-center justify-center outline-none transition-opacity duration-500 ${handleOn ? 'opacity-100' : 'opacity-0'}`}
      >
        <span aria-hidden className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-indigo" />
        <span
          aria-hidden
          className="relative flex size-11 items-center justify-center rounded-full border-2 border-indigo bg-card text-indigo transition-transform duration-200 group-hover:scale-105 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-indigo"
        >
          <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
            <path d="m9 7-5 5 5 5M15 7l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </div>
  )
}
