import type { CSSProperties, ReactNode } from 'react'
import type { Division } from '../content/start'

/*
  Building blocks of /start. The page is set like a working document rather than an app: hairline rules, Geist Mono
  numbering and plenty of room, with one 2px accent line carrying every state (progress, the chosen answer, the chosen
  practice). Drawn with the site's theme tokens, so both themes work.
*/

export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/** The accent for the visitor's division: lilac for Studio, green for Engineering, navy until they choose. */
export const accentOf = (d?: Division): CSSProperties => ({ ['--acc' as string]: d === 'studio' ? 'var(--c-lavender)' : d === 'engineering' ? 'var(--c-green)' : 'var(--c-navy)' })
export const toneOf = (d: Division) => (d === 'studio' ? 'var(--c-lavender)' : 'var(--c-green)')

export const mono = 'font-mono text-[11px] leading-none tracking-[0.16em] uppercase'

/** Writing lines, not boxes: a ruled field that darkens, then takes the accent, as you write. */
export const fieldCls =
  'block w-full rounded-none border-0 border-b border-fg/20 bg-transparent px-0 pt-2 pb-3 text-[17px] leading-[1.55] text-text-main outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-text-sub-2/70 hover:border-fg/40 focus:border-[var(--acc)] focus:shadow-[0_1px_0_0_var(--acc)] aria-[invalid=true]:border-[#C2410C]'

/** The marker every chosen answer shares: an open ring that fills with the accent. */
function Mark({ selected }: { selected: boolean }) {
  return (
    <span aria-hidden className={cx('relative grid size-[18px] shrink-0 place-items-center rounded-full border transition-[border-color] duration-200', selected ? 'border-[var(--acc)]' : 'border-fg/25 group-hover:border-fg/50')}>
      <span className={cx('size-2 rounded-full bg-[var(--acc)] transition-[scale] duration-300 ease-[cubic-bezier(0.2,0,0,1)]', selected ? 'scale-100' : 'scale-0')} />
    </span>
  )
}

/**
 * One answer, set as a ruled row: index, words, marker. Choosing it draws the accent line down its left edge and
 * washes the row very lightly; nothing else moves. `size` sets the type: "lg" for the opening question.
 */
export function Row({
  selected,
  onSelect,
  label,
  text,
  index,
  tag,
  size = 'md',
}: {
  selected: boolean
  onSelect: () => void
  label: ReactNode
  text?: ReactNode
  index?: number
  /** A small mono note beside the label (e.g. "AU · AI assistant"). */
  tag?: ReactNode
  size?: 'md' | 'lg'
}) {
  const lg = size === 'lg'
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      data-sound="press"
      className={cx(
        'start-row group relative flex w-full cursor-pointer items-start gap-4 border-b border-fg/10 text-left transition-colors duration-300 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo sm:gap-6',
        lg ? 'py-6 pr-1 pl-5 sm:py-7 sm:pl-6' : 'py-4 pr-1 pl-5 sm:pl-6',
        selected ? 'bg-[color-mix(in_srgb,var(--acc)_7%,transparent)]' : 'hover:bg-fg/[0.018]',
      )}
    >
      <span aria-hidden className={cx('start-rule absolute top-0 bottom-0 left-0 w-[2px] origin-top bg-[var(--acc)]', selected ? 'scale-y-100' : 'scale-y-0')} />
      {index !== undefined && (
        <span aria-hidden className={cx('font-mono tabular-nums transition-colors', lg ? 'pt-[0.55em] text-[12px]' : 'pt-[0.3em] text-[11px]', selected ? 'text-text-main' : 'text-text-sub-2')}>
          {String(index).padStart(2, '0')}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span
            className={cx(
              'font-medium text-text-main transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)]',
              lg ? 'text-[clamp(1.3rem,1.12rem+0.7vw,1.65rem)] leading-[1.2] tracking-[-0.025em]' : 'text-[16px] leading-[1.4] tracking-[-0.01em]',
              !selected && 'group-hover:translate-x-1',
            )}
          >
            {label}
          </span>
          {tag}
        </span>
        {text && <span className={cx('block text-text-sub-1', lg ? 'mt-2 text-[15px] leading-[1.55]' : 'mt-1 text-[13.5px] leading-[1.5]')}>{text}</span>}
      </span>
      <span className={lg ? 'pt-[0.4em]' : 'pt-[0.15em]'}>
        <Mark selected={selected} />
      </span>
    </button>
  )
}

/**
 * Ordered choices (how soon, how much) set along one ruled line, like a scale: a tick at each stop, and the chosen
 * segment drawn in the accent. Two to a row on phones.
 */
export function Scale({ items, value, onSelect, label }: { items: Array<{ id: string; label: string }>; value?: string; onSelect: (id: string) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={cx('grid grid-cols-2', items.length === 3 ? 'sm:grid-cols-3' : items.length >= 4 ? 'sm:grid-cols-4' : '')}>
      {items.map((o) => {
        const on = value === o.id
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onSelect(o.id)}
            className="group relative min-h-14 cursor-pointer pt-4 pr-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo"
          >
            <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-fg/20" />
            <span aria-hidden className={cx('start-rule absolute inset-x-0 -top-px h-[3px] origin-left bg-[var(--acc)]', on ? 'scale-x-100' : 'scale-x-0')} />
            <span aria-hidden className={cx('absolute top-0 left-0 h-2 w-px transition-colors', on ? 'bg-[var(--acc)]' : 'bg-fg/30')} />
            <span className={cx('block text-[14.5px] leading-[1.35] transition-colors', on ? 'font-medium text-text-main' : 'text-text-sub-1 group-hover:text-text-main')}>{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}

/** A short answer that isn't part of a scale ("I'm flexible", how to reply): just a ring and the words, in a line. */
export function Inline({ selected, onSelect, children }: { selected: boolean; onSelect: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cx(
        'group inline-flex min-h-11 cursor-pointer items-center gap-2.5 pr-1 text-[14.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo',
        selected ? 'font-medium text-text-main' : 'text-text-sub-1 hover:text-text-main',
      )}
    >
      <Mark selected={selected} />
      {children}
    </button>
  )
}

/** A field's label: small mono caps, with "Optional" set apart so it is never missed. */
export function Label({ children, optional, htmlFor, aside }: { children: ReactNode; optional?: boolean; htmlFor?: string; aside?: ReactNode }) {
  return (
    <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <label htmlFor={htmlFor} className={cx(mono, 'text-text-sub-1')}>
        {children}
        {optional && <span className="ml-2 text-text-sub-2/80 normal-case tracking-[0.02em]">· Optional</span>}
      </label>
      {aside}
    </span>
  )
}

export const FieldError = ({ id, children }: { id: string; children?: string }) =>
  children ? (
    <span id={id} role="alert" className="mt-2 block text-[13px] text-[#C2410C] dark:text-[#ff9a6b]">
      {children}
    </span>
  ) : null

/** "Filled in from your chat with AU": so prefilled answers never look like the visitor typed them. */
export const FromAu = () => (
  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#8B6A1F] dark:text-[#e9c27a]">
    <span aria-hidden className="size-1.5 rounded-full bg-[#D9A23C]" />
    From your chat with AU
  </span>
)

export const Arrow = ({ back = false }: { back?: boolean }) => (
  <svg viewBox="0 0 20 20" aria-hidden className={cx('size-4 shrink-0', back && 'rotate-180')}>
    <path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/**
 * Something the owner still has to supply (a reply time, a booking link). Shown, clearly marked, only while
 * developing; the public site shows nothing until it is filled in.
 */
export function Placeholder({ children, className = '' }: { children: ReactNode; className?: string }) {
  if (!import.meta.env.DEV) return null
  return (
    <p className={cx('m-0 rounded-[4px] border border-dashed border-fg/25 px-3 py-2 text-[12.5px] leading-[1.5] text-text-sub-2', className)}>
      <span className={cx(mono, 'mr-2 text-[10px] text-text-sub-1')}>Placeholder</span>
      {children}
    </p>
  )
}
