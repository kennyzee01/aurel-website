import { AU_CONFIG } from '../components/au/config'
import { enter, Words } from '../components/Motion'
import { METRICS } from '../content/metrics'
import { START_INTRO } from '../content/start'
import { division, useStart } from './brief'
import { Placeholder, cx, mono, toneOf } from './ui'

/*
  The left side of /start, set like the opening page of a document: an eyebrow, a large headline, a paragraph, then
  the two practices as a ruled typographic split (no cards). The chosen practice keeps its full accent line; the other
  steps back. Below: how this works, a little proof, and the plain alternatives (email, a call).
*/

export function IntroTop() {
  const i = START_INTRO
  return (
    <div>
      <p className={cx(mono, 'hero-rise m-0 flex items-center gap-3 text-text-sub-1')} style={enter(0)}>
        <span aria-hidden className="h-px w-10 bg-fg/30" />
        {i.eyebrow}
      </p>
      <h1 className="mt-8 mb-0 max-w-[12ch] text-[clamp(2.5rem,1.5rem+3.9vw,5rem)] leading-[0.98] font-semibold tracking-[-0.05em] text-balance text-text-main">
        <Words start={80} step={45}>
          {i.headline}
        </Words>
      </h1>
      <p className="hero-rise mt-8 mb-0 max-w-[46ch] text-[clamp(1.05rem,0.98rem+0.3vw,1.2rem)] leading-[1.62] text-text-sub-1" style={enter(420)}>
        {i.text}
      </p>
      <p className="hero-rise mt-7 mb-0 flex items-center gap-3.5 text-[15.5px] leading-[1.45] font-medium text-text-main" style={enter(520)}>
        {/* The two practices' colours, as two short strokes. */}
        <span aria-hidden className="flex shrink-0 gap-[3px]">
          <span className="h-3.5 w-[2px] bg-[var(--c-lavender)]" />
          <span className="h-3.5 w-[2px] bg-[var(--c-green)]" />
        </span>
        {i.reassurance}
      </p>
    </div>
  )
}

/** Two practices, one way of thinking: a ruled split under the introduction. */
export function Practices() {
  const st = useStart()
  const i = START_INTRO
  const d = division(st.brief)
  return (
    <div className="hero-rise" style={enter(640)}>
      <section aria-labelledby="st-practices">
        <h2 id="st-practices" className={cx(mono, 'm-0 text-text-sub-2')}>
          Two practices, one way of thinking
        </h2>
        <ul className="m-0 mt-5 grid list-none grid-cols-2 border-t border-fg/12 p-0">
          {(['studio', 'engineering'] as const).map((k, n) => {
            const v = i.divisions[k]
            const on = d === k
            const off = !!d && !on
            return (
              <li key={k} className={cx('min-w-0 pt-6 transition-opacity duration-500', n === 0 ? 'pr-5 sm:pr-8' : 'border-l border-fg/12 pl-5 sm:pl-8', off && 'opacity-45')}>
                <span aria-hidden className="block h-[2px] origin-left bg-[var(--tone)] transition-[width] duration-700 ease-[cubic-bezier(0.2,0,0,1)]" style={{ ['--tone' as string]: toneOf(k), width: on ? '100%' : '2rem' }} />
                <p className={cx(mono, 'mt-5 mb-0 text-text-main')}>{v.name}</p>
                <p className="mt-3 mb-0 text-[14.5px] leading-[1.55] text-text-sub-1">{v.text}</p>
                {on && <p className="start-step mt-3 mb-0 text-[12.5px] text-text-sub-2">Your enquiry goes to this team.</p>}
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

/**
 * The close of the page, across both columns like a document's colophon: how this works, a little proof, and the
 * plain alternatives (email, a call).
 */
export function Colophon() {
  const i = START_INTRO
  const booking = i.bookingUrl?.trim() || AU_CONFIG.bookingUrl
  const metrics = i.showMetrics ? METRICS.slice(0, 2) : []
  return (
    <div className={cx('grid gap-x-14 gap-y-14 border-t border-fg/12 pt-10 md:grid-cols-2 xl:gap-x-20', metrics.length ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,3fr)]' : 'lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]')}>
      {i.promises.length > 0 && (
        <section aria-labelledby="st-how" className="md:col-span-2 lg:col-span-1">
          <h2 id="st-how" className={cx(mono, 'm-0 text-text-sub-2')}>
            How this works
          </h2>
          <ol className="m-0 mt-5 list-none p-0">
            {i.promises.map((p, n) => (
              <li key={p} className="grid grid-cols-[2.25rem_minmax(0,1fr)] border-t border-fg/10 py-3.5 text-[14.5px] leading-[1.5] text-text-main">
                <span aria-hidden className="pt-[0.2em] font-mono text-[11px] text-text-sub-2 tabular-nums">
                  {String(n + 1).padStart(2, '0')}
                </span>
                {p}
              </li>
            ))}
          </ol>
        </section>
      )}

      {metrics.length > 0 && (
        <section aria-labelledby="st-proof">
          <h2 id="st-proof" className={cx(mono, 'm-0 text-text-sub-2')}>
            In numbers
          </h2>
          <dl className="m-0 mt-5 grid grid-cols-2 gap-x-6">
            {metrics.map((m) => (
              <div key={m.label} className="flex flex-col-reverse border-t border-fg/10 pt-4">
                <dt className="mt-2.5 text-[13px] leading-[1.45] text-text-sub-1">{m.label}</dt>
                <dd className="m-0 text-[clamp(1.8rem,1.4rem+1.1vw,2.4rem)] leading-none font-semibold tracking-[-0.045em] text-text-main">{m.figure}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* The plain alternatives. */}
      <section aria-labelledby="st-other" className="grid content-start gap-3 text-[14.5px] leading-[1.55] text-text-sub-1">
        <h2 id="st-other" className={cx(mono, 'mb-2 text-text-sub-2')}>
          Other ways in
        </h2>
        <p className="m-0">
          Prefer email?{' '}
          <a href={`mailto:${AU_CONFIG.email}`} className="font-medium text-text-main underline decoration-fg/25 underline-offset-4 hover:decoration-fg">
            {AU_CONFIG.email}
          </a>
        </p>
        {booking ? (
          <p className="m-0">
            Prefer to speak first?{' '}
            <a href={booking} target="_blank" rel="noopener noreferrer" className="font-medium text-text-main underline decoration-fg/25 underline-offset-4 hover:decoration-fg">
              Book a call
            </a>
          </p>
        ) : (
          <Placeholder>Book-a-call link. Add it in the admin: Start a project › Introduction.</Placeholder>
        )}
        {i.replyNote?.trim() ? <p className="m-0 text-text-sub-2">{i.replyNote}</p> : <Placeholder>Reply time, e.g. “We usually reply within two working days.” Add it in the admin.</Placeholder>}
      </section>
    </div>
  )
}
