import { Children, cloneElement, Fragment, isValidElement, useEffect, useRef, type CSSProperties, type ElementType, type ReactElement, type ReactNode } from 'react'

/*
  The Aurel entrance language, shared by every page. It is the homepage hero's own animation (see `.hero-*` in
  index.css), packaged so any heading, paragraph, button or image can use it:
    .hero-word   a word rises 24px into place from transparent      (headings and copy, word by word: <Words>)
    .hero-rise   the same rise for a whole element                  (eyebrows, labels, facts)
    .hero-pop    scales up from nothing                              (buttons, small display elements)
    .hero-art-in the same scale, slower                              (hero imagery)
  Timing comes from `--d` on each element. On load (page heroes) they simply play. Further down the page, wrap the
  block in <Enter>: its parts wait, paused in their first frame, until the block is properly in view, then play once.
  Reduced motion: none of it runs and everything is shown as it is.
*/

/** `--d` for an element's entrance delay. */
export const enter = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

type WordsProps = {
  children: ReactNode
  /** Delay of the first word, ms. */
  start?: number
  /** Delay between words, ms. */
  step?: number
  /** The text includes block elements (a <p>): wrap in divs rather than spans. */
  block?: boolean
}

/**
 * Splits text into words that each rise into place, one after another. Works through nested elements (a <br/>, an
 * emphasised <span>), so the typography, line breaks and wrapping stay exactly as written: each word is an inline-block
 * separated by the original spaces. Assistive tech reads the untouched text; the split copy is hidden from it.
 */
export function Words({ children, start = 0, step = 50, block = false }: WordsProps) {
  const ctx = { i: 0 }
  const split = (node: ReactNode): ReactNode => {
    if (typeof node === 'string' || typeof node === 'number') {
      return String(node)
        .split(/(\s+)/)
        .map((part, k) =>
          part === '' || /^\s+$/.test(part) ? (
            part
          ) : (
            <span key={k} className="hero-word inline-block" style={enter(start + ctx.i++ * step)}>
              {part}
            </span>
          ),
        )
    }
    if (Array.isArray(node)) return node.map((n, k) => <Fragment key={k}>{split(n)}</Fragment>)
    if (isValidElement(node)) {
      const el = node as ReactElement<{ children?: ReactNode }>
      if (el.props.children == null) return el
      return cloneElement(el, undefined, split(Children.toArray(el.props.children)))
    }
    return node
  }
  const Wrap = block ? 'div' : 'span'
  return (
    <>
      <Wrap className="sr-only">{children}</Wrap>
      <Wrap aria-hidden>{split(children)}</Wrap>
    </>
  )
}

/**
 * Splits text into letters that each form into place (`.hero-letter`: from twice their size and transparent down to
 * their own size), one after another. Each word stays one unbreakable inline-block, so lines wrap exactly as the plain
 * text does, and every letter holds its final position the whole time (only transform and opacity change). Like
 * <Words>, it works through nested elements and keeps the plain text for assistive tech. Spaces take no time.
 */
export function Letters({ children, start = 0, step = 14 }: { children: ReactNode; start?: number; step?: number }) {
  const ctx = { i: 0 }
  const split = (node: ReactNode): ReactNode => {
    if (typeof node === 'string' || typeof node === 'number') {
      return String(node)
        .split(/(\s+)/)
        .map((part, k) =>
          part === '' || /^\s+$/.test(part) ? (
            part
          ) : (
            <span key={k} className="hero-letter-word inline-block whitespace-nowrap">
              {Array.from(part).map((ch, j) => (
                <span key={j} className="hero-letter inline-block" style={enter(start + ctx.i++ * step)}>
                  {ch}
                </span>
              ))}
            </span>
          ),
        )
    }
    if (Array.isArray(node)) return node.map((n, k) => <Fragment key={k}>{split(n)}</Fragment>)
    if (isValidElement(node)) {
      const el = node as ReactElement<{ children?: ReactNode }>
      if (el.props.children == null) return el
      return cloneElement(el, undefined, split(Children.toArray(el.props.children)))
    }
    return node
  }
  return (
    <>
      <span className="sr-only">{children}</span>
      <span aria-hidden className="hero-letters">
        {split(children)}
      </span>
    </>
  )
}

/**
 * Plays the entrance of everything inside it once, the first time the block is properly in view: a fifth of it
 * visible and clear of the bottom edge of the screen, not the moment its first pixel appears. Anything already
 * scrolled past (a fast scroll, an anchor jump) counts as seen. If observing isn't possible it shows at once.
 */
export function useEnter<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const show = () => el.setAttribute('data-in', '')
    if (!('IntersectionObserver' in window)) return show()
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          show()
          io.disconnect()
        }
      },
      { rootMargin: '100000px 0px -12% 0px', threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}

type EnterProps = {
  as?: 'div' | 'section' | 'header' | 'p' | 'li'
  className?: string
  style?: CSSProperties
  id?: string
  children?: ReactNode
}

/** A block whose entrance waits until it scrolls into view (see useEnter). */
export function Enter({ as = 'div', className = '', children, ...rest }: EnterProps) {
  const ref = useEnter<HTMLElement>()
  const Tag = as as ElementType
  return (
    <Tag ref={ref} className={`rv ${className}`} {...rest}>
      {children}
    </Tag>
  )
}
