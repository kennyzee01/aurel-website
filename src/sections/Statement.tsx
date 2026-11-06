import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { Button } from '../components/Button'
import { Letters, useEnter } from '../components/Motion'

const LINES = ['Maybe you know exactly what you want.', 'Maybe you only know that something needs to change.', "Either way, that's enough to start."]

// Where each line's colour change sits within the section's scroll (0 to 1): evenly spaced between 4% and 94%.
// With three lines this gives 0.04–0.34, 0.34–0.64 and 0.64–0.94.
const windowFor = (i: number, n: number): [number, number] => [0.04 + (0.9 * i) / n, 0.04 + (0.9 * (i + 1)) / n]

/**
 * Every statement forms letter by letter the first time it is in view (Letters, in components/Motion.tsx): each
 * letter settles from twice its size, 13ms after the one before, so the three sentences build in about 1.9s. That is
 * independent of the scroll-driven colour change below, which lives on the line, not the letters.
 */
const LETTER_STEP = 13
/** Where each line's letters start, so the three lines build as one continuous sentence. */
const letterStarts = (lines: string[]) => lines.map((_, i) => lines.slice(0, i).join('').replace(/\s/g, '').length * LETTER_STEP)

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (t: number) => t * t * (3 - 2 * t)

/**
 * The closing statement. The section is taller than the screen and its text stays pinned in view while the
 * page scrolls through it. Each line starts in the subtext grey and, one after another, turns to the heading
 * colour. Only `color` changes: size, weight, spacing and position are identical in every state, and scrolling
 * back up reverses it. Progress is written straight to CSS variables, so scrolling never re-renders React.
 */
/** The three places a project can start from, on the phone composition's path. The last is where the path leads. */
const STARTS = ['An idea', 'A problem', 'A next step']

/**
 * The homepage statement on phones: an editorial composition instead of the pinned scroll. An eyebrow, the three
 * lines with their turning points in full ink, a short path through the places a project starts from, and the
 * way to begin. Same words; the colour change the pinned version does on scroll is set here by emphasis.
 */
function PhoneStatement() {
  const ink = 'text-text-main'
  const lines = useEnter<HTMLParagraphElement>()
  return (
    <div className="px-5 pt-20 pb-24 sm:px-8 md:hidden">
      <p className="m-0 flex items-center gap-3 font-mono text-[10.5px] leading-none tracking-[0.13em] whitespace-nowrap text-text-sub-1 uppercase">
        <span aria-hidden className="h-px w-6 bg-fg/30" />
        Every good project starts somewhere
      </p>

      <p ref={lines} className="rv m-0 mt-8 text-[27px] leading-[1.16] font-semibold tracking-[-0.04em] text-pretty text-text-sub-1 min-[400px]:text-[30px]">
        <Letters step={LETTER_STEP}>
          <span className="block">Maybe you know exactly what you want.</span>
          <span className="mt-3 block">
            Maybe you only know that <span className={ink}>something needs to change.</span>
          </span>
          <span className={`mt-3 block ${ink}`}>
            Either way, that's{' '}
            <span className="underline decoration-[#CFA3DA] decoration-[3px] underline-offset-[6px] [text-decoration-skip-ink:none]">enough to start.</span>
          </span>
        </Letters>
      </p>

      {/* Three starting points on one line: two open markers, then the filled point the path arrives at. */}
      <ol aria-label="Where a project can start" className="m-0 mt-12 grid list-none grid-cols-3 p-0">
        {STARTS.map((label, i) => {
          const last = i === STARTS.length - 1
          return (
            <li key={label} className="min-w-0">
              <div aria-hidden className="flex items-center">
                <span className={`relative block size-3 shrink-0 rounded-full ${last ? 'bg-navy ring-4 ring-[#CFA3DA]/45' : 'border border-text-main/45 bg-card'}`} />
                {!last && <span className="h-px flex-1 bg-[linear-gradient(to_right,var(--color-text-main)_50%,transparent_0)] bg-[length:6px_1px] opacity-30" />}
              </div>
              <p className={`m-0 mt-4 pr-2 text-[14px] leading-[1.3] tracking-[-0.01em] ${last ? 'font-medium text-text-main' : 'text-text-sub-1'}`}>{label}</p>
            </li>
          )
        })}
      </ol>

      <div className="mt-12 border-t border-text-main/10 pt-8">
        <Button href="/start" label="Let's solve it" variant="dark" flat borderClassName="border-fg" arrow={false} className="w-full px-6 py-[18px] text-center" labelClassName="text-[16px]" />
      </div>
    </div>
  )
}

/**
 * A statement on phones (any but the homepage's): set like the homepage's phone composition, eyebrow and left-aligned
 * lines, with the pinned version's grey-to-ink colour change carried word by word as the text passes through the
 * screen. Nothing is pinned, so the page scrolls freely. Every word is in full ink by the time the last line is 60% of
 * the way down the screen, so the whole statement is always read before it leaves. `underline` marks the closing
 * phrase of the last line, as "enough to start." is on the homepage.
 *
 * With `between` (and two lines), the first line becomes the large anchor, `between` sits under it, and the second
 * line follows as the smaller supporting statement. Each text block then reveals on its own, as it passes.
 */
function PhoneReveal({ lines, eyebrow, underline, between }: { lines: string[]; eyebrow?: string; underline?: string; between?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  // Each paragraph forms letter by letter when it comes into view (the scroll-driven colour runs on the words, untouched).
  const firstIn = useEnter<HTMLParagraphElement>()
  const secondIn = useEnter<HTMLParagraphElement>()
  const count = { n: 0 }

  useEffect(() => {
    const root = ref.current
    if (!root) return
    const blocks = [...root.querySelectorAll<HTMLElement>('[data-reveal]')].map((el) => ({ el, words: [...el.querySelectorAll<HTMLElement>('[data-w]')] }))
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      blocks.forEach(({ el, words }) => {
        const r = el.getBoundingClientRect()
        // 0 when the block's first line is 85% of the way down the screen, 1 when its last line is 60% of the way down.
        const p = reduced.matches ? 1 : clamp((vh * 0.85 - r.top) / (r.height + vh * 0.25))
        // Each word turns over three words' worth of scroll, so the change runs through the text as a soft edge.
        const n = words.length
        words.forEach((w, i) => w.style.setProperty('--k', smooth(clamp((p * (n + 3) - i) / 3)).toFixed(3)))
      })
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    reduced.addEventListener('change', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      reduced.removeEventListener('change', onScroll)
    }
  }, [lines])

  const word = (w: string, key: string) => {
    const start = count.n * LETTER_STEP
    count.n += w.length
    return (
      // Carries an underline from its phrase down to the letters (inline-blocks don't pick it up on their own).
      <span key={key} data-w className="[text-decoration:inherit]" style={{ '--k': 0, color: 'color-mix(in srgb, var(--color-text-main) calc(var(--k) * 100%), var(--color-text-sub-1))' } as CSSProperties}>
        <Letters start={start} step={LETTER_STEP}>
          {w}
        </Letters>
      </span>
    )
  }
  // Words with the space after them, so wrapping stays natural.
  const words = (text: string, key: string) => text.split(' ').map((w, i, all) => [word(w, `${key}-${i}`), i < all.length - 1 ? ' ' : null])

  // A line's words, with the closing phrase of the last line underlined when it matches `underline`.
  const lineWords = (line: string, i: number, mark = 'decoration-[3px] underline-offset-[6px]') => {
    const cut = i === lines.length - 1 && underline && line.endsWith(underline) ? line.length - underline.length : -1
    if (cut < 0) return words(line, `l${i}`)
    return (
      <>
        {words(line.slice(0, cut).trimEnd(), `l${i}`)}{' '}
        <span className={`underline decoration-[#CFA3DA] ${mark} [text-decoration-skip-ink:none]`}>{words(underline!, `u${i}`)}</span>
      </>
    )
  }
  const eyebrowRow = eyebrow && (
    <p className="m-0 flex items-center gap-3 font-mono text-[10.5px] leading-none tracking-[0.13em] whitespace-nowrap text-text-sub-1 uppercase">
      <span aria-hidden className="h-px w-6 bg-fg/30" />
      {eyebrow}
    </p>
  )

  // The anchor statement, its picture, and the supporting statement (About's "What we believe"). Each paragraph's
  // letters count from its own start, since each comes into view on its own.
  if (between && lines.length === 2) {
    const first = lineWords(lines[0], 0)
    count.n = 0
    const second = lineWords(lines[1], 1, 'decoration-2 underline-offset-[5px]')
    return (
      <div ref={ref} className="px-5 pt-28 pb-24 sm:px-8 md:hidden">
        {eyebrowRow}
        <p ref={firstIn} data-reveal className={`rv m-0 text-[34px] leading-[1.06] font-semibold tracking-[-0.045em] text-pretty min-[400px]:text-[38px] ${eyebrow ? 'mt-6' : ''}`}>
          {first}
        </p>
        <div className="mt-14">{between}</div>
        <p ref={secondIn} data-reveal className="rv m-0 mt-14 text-[22px] leading-[1.25] font-semibold tracking-[-0.03em] text-pretty min-[400px]:text-[24px]">
          {second}
        </p>
      </div>
    )
  }

  return (
    <div ref={ref} className="px-5 pt-20 pb-24 sm:px-8 md:hidden">
      {eyebrowRow}
      <p ref={firstIn} data-reveal className={`rv m-0 text-[27px] leading-[1.16] font-semibold tracking-[-0.04em] text-pretty min-[400px]:text-[30px] ${eyebrow ? 'mt-8' : ''}`}>
        {lines.map((line, i) => (
          <span key={line} className={`block ${i ? 'mt-3' : ''}`}>
            {lineWords(line, i)}
          </span>
        ))}
      </p>
    </div>
  )
}

export function Statement({
  lines = LINES,
  className = 'bg-tint',
  label,
  underline,
  between,
}: {
  lines?: string[]
  className?: string
  /** The section's name: its accessible label and, on phones, its eyebrow. */
  label?: string
  /** On phones, the closing phrase of the last line to underline. */
  underline?: string
  /** On phones, a picture set between the first line and the second (two-line statements). */
  between?: ReactNode
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const lineRefs = useRef<Array<HTMLSpanElement | null>>([])
  const stage = useEnter<HTMLParagraphElement>()

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    let raf = 0
    const update = () => {
      raf = 0
      const r = section.getBoundingClientRect()
      const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight))
      lines.forEach((_, i) => {
        const [from, to] = windowFor(i, lines.length)
        lineRefs.current[i]?.style.setProperty('--k', smooth(clamp((p - from) / (to - from))).toFixed(3))
      })
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [lines])

  // On phones the homepage's own lines get their composed layout; other statements (e.g. About) reveal word by word
  // without pinning. From tablet up every statement is the pinned scroll.
  const composed = lines === LINES
  return (
    <section ref={sectionRef} aria-label={label} className={`relative ${className} md:h-[260svh]`}>
      {composed ? <PhoneStatement /> : <PhoneReveal lines={lines} eyebrow={label} underline={underline} between={between} />}
      <div className="sticky top-0 hidden h-svh items-center justify-center px-6 md:flex md:px-10">
        <p ref={stage} className="rv m-0 mx-auto max-w-[1100px] text-center text-[clamp(1.75rem,2.8vw+0.9rem,3.25rem)] leading-[1.2] font-semibold tracking-[-0.04em] text-pretty">
          {lines.map((line, i) => (
            <span
              key={line}
              ref={(el) => void (lineRefs.current[i] = el)}
              className="block py-[0.35em]"
              style={{ '--k': 0, color: 'color-mix(in srgb, var(--color-text-main) calc(var(--k) * 100%), var(--color-text-sub-1))' } as CSSProperties}
            >
              <Letters start={letterStarts(lines)[i]} step={LETTER_STEP}>
                {line}
              </Letters>
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
