import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export type LightboxItem = {
  title: string
  caption?: string
  /** An image, or `node` for something drawn in the page (e.g. an SVG sheet). */
  src?: string
  node?: ReactNode
  alt: string
  width: number
  height: number
  bg?: string
  /** A detail of a larger sheet: opens at actual size, scrolled to this point (in % of the image). */
  focus?: { x: number; y: number }
  /** A small label, e.g. "Drawing" or "Detail". */
  kind?: string
}

/**
 * A full-screen viewer for project drawings. Fit-to-screen by default; "Actual size" shows the image at its full
 * resolution (at least twice the fitted size) and pans by scrolling or dragging, so line work stays legible.
 * Arrow keys move between items, Escape closes, and focus returns to whatever opened it.
 */
export function Lightbox({ items, index, onIndex, onClose }: { items: LightboxItem[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const item = items[index]
  const [actual, setActual] = useState(Boolean(item.focus))
  const scroller = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ x: number; y: number; l: number; t: number } | null>(null)
  const many = items.length > 1

  const go = useCallback((d: number) => onIndex((index + d + items.length) % items.length), [index, items.length, onIndex])

  // Each item opens in its own mode: details at actual size on their point, everything else fitted.
  useEffect(() => setActual(Boolean(items[index].focus)), [index, items])

  // At actual size, start on the item's point (or the centre).
  useLayoutEffect(() => {
    const el = scroller.current
    if (!el || !actual) return
    const f = item.focus ?? { x: 50, y: 50 }
    el.scrollLeft = (el.scrollWidth * f.x) / 100 - el.clientWidth / 2
    el.scrollTop = (el.scrollHeight * f.y) / 100 - el.clientHeight / 2
  }, [actual, item])

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' && many) go(1)
      else if (e.key === 'ArrowLeft' && many) go(-1)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = prevOverflow
      opener?.focus?.()
    }
  }, [go, many, onClose])

  const btn =
    'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 px-4 text-[14px] font-medium text-white transition-colors hover:border-white/40 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B211]'
  const arrow = `${btn} size-11 px-0`

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${item.title}${many ? `, ${index + 1} of ${items.length}` : ''}`} className="lb-in fixed inset-0 z-[100] flex flex-col bg-[#000010]/95 text-white">
      <header className="flex items-center gap-3 px-4 py-3 sm:px-6 md:py-4">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] tracking-[0.18em] text-white/50 uppercase">
            {item.kind && <span className="text-[#06B211]">{item.kind}</span>}
            {item.kind && many && <span aria-hidden> · </span>}
            {many && (
              <span>
                {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              </span>
            )}
          </p>
          <p className="mt-1 truncate text-[16px] font-medium tracking-[-0.01em] md:text-[18px]">{item.title}</p>
        </div>
        {item.src && (
          <button type="button" onClick={() => setActual((a) => !a)} aria-pressed={actual} className={`${btn} hidden sm:inline-flex`}>
            {actual ? 'Fit to screen' : 'Actual size'}
          </button>
        )}
        <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close" className={arrow}>
          <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
            <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
          </svg>
        </button>
      </header>

      <div className="relative min-h-0 flex-1">
        <div
          ref={scroller}
          className={`absolute inset-0 ${actual ? 'cursor-grab overflow-auto active:cursor-grabbing' : 'flex items-center justify-center overflow-hidden p-3 sm:p-6 md:px-20'}`}
          onPointerDown={(e) => {
            if (!actual || e.pointerType !== 'mouse') return
            const el = scroller.current!
            drag.current = { x: e.clientX, y: e.clientY, l: el.scrollLeft, t: el.scrollTop }
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d) return
            const el = scroller.current!
            el.scrollLeft = d.l - (e.clientX - d.x)
            el.scrollTop = d.t - (e.clientY - d.y)
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerLeave={() => (drag.current = null)}
        >
          {item.node ? (
            <div className="w-full max-w-[1400px]">{item.node}</div>
          ) : (
            <img
              key={item.src}
              src={item.src}
              alt={item.alt}
              width={item.width}
              height={item.height}
              draggable={false}
              decoding="async"
              className={actual ? 'block h-auto max-w-none select-none' : 'block max-h-full max-w-full rounded-[6px] object-contain shadow-[0_0_0_1px_rgba(255,255,255,0.06)]'}
              style={{ background: item.bg ?? '#ffffff', ...(actual ? { width: `max(${item.width}px, 200vw)` } : {}) }}
            />
          )}
        </div>
        {many && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous" className={`${arrow} absolute top-1/2 left-3 hidden -translate-y-1/2 bg-[#000010]/60 md:inline-flex`}>
              <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
                <path d="m15 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next" className={`${arrow} absolute top-1/2 right-3 hidden -translate-y-1/2 bg-[#000010]/60 md:inline-flex`}>
              <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
                <path d="m9 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </>
        )}
      </div>

      <footer className="flex items-center gap-4 px-4 py-3 sm:px-6 md:py-4">
        <p className="min-w-0 flex-1 text-[14px] leading-[1.5] text-white/70">{item.caption}</p>
        {many && (
          <div className="flex shrink-0 gap-2 md:hidden">
            <button type="button" onClick={() => go(-1)} aria-label="Previous" className={arrow}>
              <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
                <path d="m15 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next" className={arrow}>
              <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
                <path d="m9 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        )}
      </footer>
    </div>,
    document.body,
  )
}

/** State for a lightbox over a list: `open(i)` shows item i; render `view` somewhere in the page. */
export function useLightbox(items: LightboxItem[]) {
  const [at, setAt] = useState<number | null>(null)
  const view = at === null ? null : <Lightbox items={items} index={at} onIndex={setAt} onClose={() => setAt(null)} />
  return { open: setAt, view }
}
