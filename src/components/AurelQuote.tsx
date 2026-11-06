import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { nextQuote, quoteKey, type Quote, type QuoteSource } from './quoteSource'

type AurelQuoteProps = {
  /**
   * The quote, split where it should break from `sm` up. Below that the lines flow as one
   * paragraph. Punctuation stays inside the lines exactly as written.
   */
  lines: string[]
  /** Shown beneath the quote, after an em dash. */
  attribution?: string
  /** Spacing and positioning classes. */
  className?: string
  /** Size, width and colour of the quote text. */
  quoteClassName?: string
  /** Colour of the opening and closing marks. */
  markClassName?: string
  /** Inline colour override for the marks (for accents that are not a theme token). */
  markStyle?: CSSProperties
  /** Adds previous / next arrows. Each quote section keeps its own history and draws new quotes for this voice. */
  source?: QuoteSource
}

// The serif marks only fill the top of their em box, so they are set large and given a short layout box.
const mark = 'font-display select-none leading-none text-[80px] h-[0.42em] sm:text-[104px]'
const markMotion = 'opacity-0 transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.2,0,0,1)] group-data-shown/quote:translate-y-0 group-data-shown/quote:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-opacity'
// Time the old text takes to fade out before the next quote is swapped in.
const SWAP_MS = 260

function Arrow({ dir, disabled, onClick }: { dir: 'prev' | 'next'; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={dir === 'prev' ? 'Previous quote' : 'Next quote'}
      disabled={disabled}
      onClick={onClick}
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center text-text-sub-1 transition-colors hover:text-text-main focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b6b6b] disabled:cursor-default disabled:opacity-30 disabled:hover:text-text-sub-1"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 fill-none stroke-current stroke-[1.5]">
        <path d={dir === 'prev' ? 'm14.5 5-7 7 7 7' : 'm9.5 5 7 7-7 7'} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

/**
 * Signature Aurel pull quote: bold serif marks centred above and below the words, framing them
 * vertically. On first view the top mark drops in, the words rise into place and the bottom mark
 * rises up after them (everything simply fades in with reduced motion).
 *
 * With `source`, previous / next arrows flank the words (below them on phones). The given quote stays the
 * first one; Next shows a new quote for that voice, and Previous steps back through the ones already seen.
 */
export function AurelQuote({
  lines,
  attribution = 'Aurel Technologies',
  className = '',
  quoteClassName = 'max-w-[34rem] text-[16px] text-text-sub-1',
  markClassName = 'text-indigo',
  markStyle,
  source,
}: AurelQuoteProps) {
  const ref = useRef<HTMLElement>(null)
  const textRef = useRef<HTMLQuoteElement>(null)
  const [history, setHistory] = useState<Quote[]>(() => [{ lines, attribution }])
  const [at, setAt] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [minHeight, setMinHeight] = useState(0)
  const seen = useRef(new Set([quoteKey(lines)]))
  const busy = useRef(false)
  const timer = useRef(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.dataset.shown = ''
        io.disconnect()
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Hold the tallest the text has been, so changing quotes never makes the section jump back and forth.
  useLayoutEffect(() => {
    const h = textRef.current?.offsetHeight ?? 0
    setMinHeight((m) => (h > m ? h : m))
  }, [at, history])

  const go = (dir: 1 | -1) => {
    if (!source || busy.current) return
    if (dir === -1 && at === 0) return
    let nextHistory = history
    if (dir === 1 && at === history.length - 1) {
      const q = nextQuote(source, seen.current)
      seen.current.add(quoteKey(q.lines))
      nextHistory = [...history, q]
    }
    const nextAt = at + dir
    busy.current = true
    setLeaving(true)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    timer.current = window.setTimeout(() => {
      setHistory(nextHistory)
      setAt(nextAt)
      setLeaving(false)
      busy.current = false
    }, reduced ? 0 : SWAP_MS)
  }

  const q = history[at]
  const fade = `transition-[opacity,translate] duration-[260ms] ease-out motion-reduce:duration-100 ${leaving ? 'translate-y-1 opacity-0' : 'translate-y-0 opacity-100'}`
  const arrowsIn = 'opacity-0 transition-opacity delay-500 duration-700 group-data-shown/quote:opacity-100'

  return (
    <figure ref={ref} className={`group/quote m-0 flex flex-col items-center px-8 text-center ${className}`}>
      <span aria-hidden className={`${mark} ${markClassName} ${markMotion} mb-3 -translate-y-3`} style={markStyle}>
        “
      </span>

      <div className="flex items-center gap-4 lg:gap-8">
        {source && (
          <div className={`hidden md:block ${arrowsIn}`}>
            <Arrow dir="prev" disabled={at === 0} onClick={() => go(-1)} />
          </div>
        )}
        <blockquote
          ref={textRef}
          aria-live={source ? 'polite' : undefined}
          style={{ minHeight: minHeight || undefined }}
          className={`m-0 flex items-center ${quoteClassName} translate-y-2 leading-[1.65] text-pretty opacity-0 transition-[opacity,translate] delay-100 duration-700 ease-[cubic-bezier(0.2,0,0,1)] group-data-shown/quote:translate-y-0 group-data-shown/quote:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-opacity`}
        >
          <p className={`m-0 w-full ${source ? fade : ''}`}>
            {q.lines.map((line, i) => (
              <span key={`${at}-${i}`} className="sm:block">
                {line}
                {i < q.lines.length - 1 && ' '}
              </span>
            ))}
          </p>
        </blockquote>
        {source && (
          <div className={`hidden md:block ${arrowsIn}`}>
            <Arrow dir="next" disabled={false} onClick={() => go(1)} />
          </div>
        )}
      </div>

      <span aria-hidden className={`${mark} ${markClassName} ${markMotion} mt-6 translate-y-3 delay-300`} style={markStyle}>
        ”
      </span>

      <figcaption className="mt-3 text-[13px] leading-[1.4] font-medium tracking-[0.02em] text-text-main opacity-0 transition-opacity delay-500 duration-700 group-data-shown/quote:opacity-100">
        <span className={`inline-block ${source ? fade : ''}`}>— {q.attribution}</span>
      </figcaption>

      {source && (
        <div className={`mt-4 flex items-center gap-10 md:hidden ${arrowsIn}`}>
          <Arrow dir="prev" disabled={at === 0} onClick={() => go(-1)} />
          <Arrow dir="next" disabled={false} onClick={() => go(1)} />
        </div>
      )}
    </figure>
  )
}
