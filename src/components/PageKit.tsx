import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { DISCIPLINES, type Discipline, type Project, type ProjectImage } from '../content/projects'
import { Footer } from '../sections/Footer'
import { Header } from '../sections/Header'
import { AurelMark } from './AurelMark'
import { Button } from './Button'
import { Reveal, wrap } from './CaseStudyKit'
import { Enter, Words, enter } from './Motion'
import { usePageMeta } from './usePageMeta'

/** Shared building blocks for the Studio, Engineering, About and Works pages and the case-study template. */

export { wrap }

/**
 * The type system.
 * - The homepage keeps its own signature headline (Geist Mono, bold, uppercase). Inner pages do not repeat it:
 *   they open with `eyebrow` + `title`, a large sentence-case Geist headline, so each page reads as its own chapter.
 * - lede: the opening paragraph under a page title.
 * - h2 / h3: section headings in Geist, as in the homepage's closing sections.
 */
export const text = {
  eyebrow: 'text-[12px] leading-[1.3] font-medium tracking-[0.14em] text-text-sub-1 uppercase md:text-[13px]',
  title: 'text-[clamp(2.75rem,1.4rem+4.6vw,5.5rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance text-text-main',
  lede: 'text-[18px] leading-[1.5] text-pretty text-text-sub-1 md:text-[20px]',
  h2: 'text-[clamp(2rem,1.4rem+2.4vw,3.5rem)] leading-[1.04] font-medium tracking-[-0.035em] text-balance',
  h3: 'text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] leading-[1.1] font-medium tracking-[-0.03em]',
  body: 'text-[17px] leading-[1.6] text-text-sub-1 md:text-[18px]',
  small: 'text-[15px] leading-[1.6] text-text-sub-1',
  mono: 'font-mono text-[11px] leading-none tracking-[0.2em] uppercase',
}

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

/* Page shell -------------------------------------------------------------------------------- */

type Cta = { heading: string; subline?: string; subject: string }

/**
 * Header, page content and the footer. The footer's closing call to action carries this page's own
 * heading, so every page ends on the same enquiry path (#contact) without a second, competing CTA (it leads to /start).
 */
export function PageShell({ title, description, cta, children }: { title: string; description: string; cta: Cta; children: ReactNode }) {
  usePageMeta(title, description)
  return (
    <>
      <span id="top" aria-hidden className="absolute top-0" />
      <Header />
      <main>{children}</main>
      <Footer heading={cta.heading} subline={cta.subline} subject={cta.subject} />
    </>
  )
}

/* Labels and placeholders --------------------------------------------------------------------- */

/** Small numbered section label, e.g. "02 — What we do". */
export function Label({ n, children, light = false, ink = false }: { n?: string; children: ReactNode; light?: boolean; /** Full-strength ink, for accent backgrounds. */ ink?: boolean }) {
  return (
    <p className={`flex items-center gap-3 ${text.mono} ${light ? 'text-white/70' : ink ? 'text-text-main' : 'text-text-sub-1'}`}>
      {n && <span className={light ? 'text-white' : 'text-text-main'}>{n}</span>}
      {n && <span aria-hidden className={`h-px w-8 ${light ? 'bg-white/40' : 'bg-fg/20'}`} />}
      <span>{children}</span>
    </p>
  )
}

/** A clearly marked gap where real content still has to be supplied. */
export function Pending({ children = 'To be supplied', light = false }: { children?: ReactNode; light?: boolean }) {
  return (
    <span data-pending className={`inline-flex items-center gap-2 font-mono text-[10.5px] leading-[1.4] tracking-[0.14em] uppercase ${light ? 'text-white/55' : 'text-text-sub-2'}`}>
      <span aria-hidden className="size-1.5 shrink-0 rounded-full border border-current" />
      {children}
    </span>
  )
}

/**
 * Section heading block: label, title and an optional short intro. Left-aligned by default (title left, intro
 * right); `center` stacks all three on one centred axis, with the title and intro held to readable widths.
 */
export function SectionHead({ n, label, title, intro, id, className = '', align = 'left' }: { n?: string; label: string; title: ReactNode; intro?: ReactNode; id?: string; className?: string; align?: 'left' | 'center' }) {
  // Enters like a page hero, a little quicker, once it scrolls into view: label, then the title word by word, then the intro.
  if (align === 'center') {
    return (
      <Enter className={`mx-auto flex max-w-[52rem] flex-col items-center text-center ${className}`}>
        <div className="hero-rise flex flex-col items-center" style={enter(0)}>
          <Label n={n}>{label}</Label>
        </div>
        <h2 id={id} className={`mt-8 max-w-[18ch] ${text.h2}`}>
          <Words start={90} step={40}>
            {title}
          </Words>
        </h2>
        {intro && (
          <p className={`mt-6 max-w-[36rem] text-pretty md:mt-8 ${text.body}`}>
            <Words start={360} step={10}>
              {intro}
            </Words>
          </p>
        )}
      </Enter>
    )
  }
  return (
    <Enter className={`grid gap-8 lg:grid-cols-12 lg:gap-x-10 ${className}`}>
      <div className="lg:col-span-7">
        <div className="hero-rise" style={enter(0)}>
          <Label n={n}>{label}</Label>
        </div>
        <h2 id={id} className={`mt-8 ${text.h2}`}>
          <Words start={90} step={40}>
            {title}
          </Words>
        </h2>
      </div>
      {intro && (
        <p className={`self-end lg:col-span-4 lg:col-start-9 ${text.body}`}>
          <Words start={360} step={10}>
            {intro}
          </Words>
        </p>
      )}
    </Enter>
  )
}

/* Page hero --------------------------------------------------------------------------------- */

type HeroLink = { label: string; href: string }

/**
 * The opening of an inner page: a small label, a large headline, the lede and the next steps on one side, and on
 * the other the work itself (usually a "now playing" preview). It enters the way the homepage hero does (Motion.tsx):
 * the label rises, the headline and lede rise word by word, the buttons and the artwork scale up into place.
 */
export function PageHero({
  eyebrow,
  title,
  copy,
  primary,
  secondary,
  after,
  aside,
  compact = false,
  className = 'bg-page',
  asideMotion = 'scale',
}: {
  eyebrow: string
  title: ReactNode
  copy: ReactNode
  primary?: HeroLink
  secondary?: HeroLink
  /** Anything under the buttons, e.g. what the page covers. */
  after?: ReactNode
  /** The right-hand column. */
  aside?: ReactNode
  /** Don't fill the screen: for pages whose content should start just below the hero. */
  compact?: boolean
  className?: string
  /** 'scale': the aside scales into place like the homepage artwork. 'own': it has its own opening, so it only fades up. */
  asideMotion?: 'scale' | 'own'
}) {
  return (
    <section aria-labelledby="page-title" className={`relative overflow-hidden ${className}`}>
      <div className={`${wrap} relative grid gap-12 pt-10 pb-16 md:pt-16 md:pb-24 lg:grid-cols-12 lg:items-center lg:gap-x-12 lg:pb-16 ${compact ? 'lg:pt-20' : 'lg:min-h-[calc(100svh-90px)]'}`}>
        <div className={aside ? 'lg:col-span-7' : 'lg:col-span-9'}>
          <p className={`hero-rise ${text.eyebrow}`} style={enter(0)}>
            {eyebrow}
          </p>
          <h1 id="page-title" className={`mt-5 max-w-[12em] md:mt-6 ${text.title}`}>
            <Words start={80} step={50}>
              {title}
            </Words>
          </h1>
          <div className={`mt-6 max-w-[36rem] md:mt-7 ${text.lede}`}>
            <Words start={330} step={14} block>
              {copy}
            </Words>
          </div>
          {(primary || secondary) && (
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:gap-4">
              {primary && (
                <div className="hero-pop" style={enter(700)}>
                  <Button href={primary.href} label={primary.label} variant="dark" flat borderClassName="border-fg" arrow={false} className="px-7 py-[18px]" labelClassName="text-[16px]" />
                </div>
              )}
              {secondary && (
                <div className="hero-pop" style={enter(780)}>
                  <Button href={secondary.href} label={secondary.label} flat borderClassName="border-fg/30" arrow={false} className="px-7 py-[18px]" labelClassName="text-[16px]" />
                </div>
              )}
            </div>
          )}
          {after && (
            <div className="hero-rise" style={enter(900)}>
              {after}
            </div>
          )}
        </div>
        {aside && (
          <div className={`lg:col-span-5 ${asideMotion === 'scale' ? 'hero-art-in' : 'cs-enter'}`} style={asideMotion === 'scale' ? enter(600) : delay(240)}>
            {aside}
          </div>
        )}
      </div>
    </section>
  )
}

/**
 * A division page's hero: the page hero with the division's accent panel on the right. The panel opens on load the
 * way the homepage reveals each division (from the Aurel mark for Studio, a ringed circle for Engineering);
 * reduced motion shows it already open.
 */
export function DivisionHero({
  division,
  title,
  copy,
  primary,
  secondary,
  scope,
  children,
  illustration,
}: {
  division: Discipline
  title: ReactNode
  copy: string
  primary: HeroLink
  secondary: HeroLink
  /** What the division covers, listed under the buttons. */
  scope: string[]
  /** Content of the accent panel. */
  children?: ReactNode
  /** A custom illustration that takes the place of the accent panel (and its opening reveal). */
  illustration?: ReactNode
}) {
  const d = DISCIPLINES[division]
  return (
    <PageHero
      asideMotion="own"
      eyebrow={d.name}
      title={title}
      copy={copy}
      primary={primary}
      secondary={secondary}
      after={
        <ul aria-label={`What ${d.name} covers`} className="mt-12 flex max-w-[40rem] flex-wrap gap-x-5 gap-y-2 border-t border-fg/10 pt-5 text-[13px] leading-[1.5] text-text-sub-1 lg:mt-14">
          {scope.map((s) => (
            <li key={s} className="flex items-center gap-2">
              <span aria-hidden className="size-1.5 rounded-full" style={{ background: d.accent }} />
              {s}
            </li>
          ))}
        </ul>
      }
      aside={
        illustration ?? (
          <AccentReveal shape={division === 'studio' ? 'mark' : 'circle'} accent={d.accent}>
            {children}
          </AccentReveal>
        )
      }
    />
  )
}

/** The accent panel and its opening reveal (see .hero-* in index.css). */
function AccentReveal({ shape, accent, children }: { shape: 'mark' | 'circle'; accent: string; children: ReactNode }) {
  const box = 'relative aspect-[4/5] w-full overflow-hidden rounded-[24px] sm:aspect-square lg:aspect-[4/5] lg:rounded-[32px]'
  if (shape === 'circle') {
    return (
      <div className={box} style={{ containerType: 'size' }}>
        <div className="hero-ring absolute top-1/2 left-1/2 aspect-square -translate-1/2 overflow-hidden rounded-full border-[1.5px]" style={{ borderColor: accent }}>
          <div className="absolute top-1/2 left-1/2 h-[100cqh] w-[100cqw] -translate-1/2" style={{ background: accent }}>
            {children}
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className={box}>
      <div className="hero-tri absolute inset-0" style={{ background: accent }}>
        {children}
      </div>
      <AurelMark width={74} height={68} color="var(--c-logo)" className="hero-mark-out pointer-events-none absolute top-1/2 left-1/2 -translate-1/2" />
    </div>
  )
}

/* Media --------------------------------------------------------------------------------------- */

/** A project image filling its box: cover for screens and photos, contain (with breathing room) for drawings. */
export function Media({ image, sizes = '(min-width: 1024px) 50vw, 100vw', eager = false, className = '' }: { image: ProjectImage; sizes?: string; eager?: boolean; className?: string }) {
  // An image removed in the admin: leave the frame empty rather than show a broken picture.
  if (!image?.src) return null
  const contain = image.fit === 'contain'
  return (
    <img
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className={`absolute inset-0 size-full ${contain ? 'object-contain p-[5%]' : 'object-cover'} ${className}`}
      style={{ background: image.bg }}
    />
  )
}

/* Feature index ------------------------------------------------------------------------------- */

export type FeatureItem = { name: string; text: string; link?: { label: string; href: string } }

/**
 * An editorial index: a numbered list of names on one side and a large, sticky preview on the other that follows
 * whichever item is hovered, focused or chosen. On smaller screens each item carries its own preview instead; without
 * `inlinePreview`, the one preview is shown there too, above the list.
 */
export function FeatureIndex({ items, preview, inlinePreview }: { items: FeatureItem[]; preview: (active: number) => ReactNode; inlinePreview?: (i: number) => ReactNode }) {
  const [active, setActive] = useState(0)
  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-10">
      <ol className="border-t border-fg/10 lg:col-span-6">
        {items.map((it, i) => {
          const on = i === active
          return (
            <li key={it.name} data-on={on || undefined} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} className="group border-b border-fg/10 py-7 md:py-9">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setActive(i)}
                className="flex w-full cursor-pointer items-baseline gap-5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo"
              >
                <span className="w-7 shrink-0 font-mono text-[11px] tracking-[0.12em] text-text-sub-2">{String(i + 1).padStart(2, '0')}</span>
                <span className={`${text.h3} text-text-main transition-colors duration-500 lg:text-text-sub-2 lg:group-data-on:text-text-main`}>{it.name}</span>
              </button>
              <div className="pl-12">
                <p className={`mt-3 max-w-[32rem] ${text.small}`}>{it.text}</p>
                {it.link && (
                  <a
                    href={it.link.href}
                    className="group/link mt-4 inline-flex min-h-11 items-center gap-2 text-[14px] font-medium text-text-main underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo"
                  >
                    Seen in {it.link.label}
                    <img alt="" src="/assets/arrow-dark.svg" className="size-3.5 transition-transform group-hover/link:translate-x-0.5" />
                  </a>
                )}
                {inlinePreview && <div className="mt-6 lg:hidden">{inlinePreview(i)}</div>}
              </div>
            </li>
          )
        })}
      </ol>
      <div aria-live={inlinePreview ? 'polite' : undefined} className={inlinePreview ? 'hidden lg:col-span-6 lg:block' : 'max-lg:order-first lg:col-span-6'}>
        <div className="lg:sticky lg:top-28">{preview(active)}</div>
      </div>
    </div>
  )
}

/* Process narrative --------------------------------------------------------------------------- */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/**
 * The thinking behind the work, told as a line that draws itself down the page. Each step lights up as it
 * reaches the reading line; scrolling back reverses it. Progress is written to CSS, so scrolling never re-renders.
 */
export function ProcessNarrative({
  n,
  label,
  title,
  intro,
  steps,
  accent,
  className = 'bg-surface',
}: {
  n?: string
  label: string
  title: ReactNode
  intro?: string
  steps: Array<{ title: string; text: string }>
  accent: string
  className?: string
}) {
  const listRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const items = [...list.querySelectorAll<HTMLElement>('[data-step]')]
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    const update = () => {
      raf = 0
      if (reduced.matches) {
        list.style.setProperty('--p', '1')
        items.forEach((el) => (el.dataset.on = ''))
        return
      }
      const line = window.innerHeight * 0.62
      const r = list.getBoundingClientRect()
      list.style.setProperty('--p', clamp01((line - r.top) / r.height).toFixed(4))
      items.forEach((el) => {
        if (el.getBoundingClientRect().top + 16 < line) el.dataset.on = ''
        else delete el.dataset.on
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
  }, [])

  return (
    <section className={className} style={{ '--accent': accent } as CSSProperties}>
      <div className={`${wrap} grid gap-14 py-24 md:py-32 lg:grid-cols-12 lg:gap-x-10 lg:py-40`}>
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <Label n={n}>{label}</Label>
              <h2 className={`mt-8 ${text.h2}`}>{title}</h2>
            </Reveal>
            {intro && (
              <Reveal as="p" delay={120} className={`mt-6 max-w-[26rem] ${text.body}`}>
                {intro}
              </Reveal>
            )}
          </div>
        </div>

        <ol ref={listRef} className="relative lg:col-span-7 lg:col-start-6" style={{ '--p': 0 } as CSSProperties}>
          <span aria-hidden className="absolute top-4 bottom-4 left-[15px] w-px bg-fg/10">
            <span className="absolute inset-x-[-0.5px] top-0 bg-(--accent)" style={{ height: 'calc(var(--p) * 100%)' }} />
          </span>
          {steps.map((s, i) => (
            <li key={s.title} data-step className="group relative pb-16 pl-14 last:pb-0 md:pb-24 md:pl-20">
              <span
                aria-hidden
                className="absolute top-0.5 left-0 grid size-8 place-items-center rounded-full border border-fg/15 bg-card font-mono text-[11px] text-text-sub-1 transition-[background-color,color,box-shadow,border-color] duration-500 group-data-on:border-text-main group-data-on:bg-deep group-data-on:text-white group-data-on:shadow-[0_0_0_5px_var(--accent)]"
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className={`${text.h3} text-text-sub-2 transition-colors duration-700 group-data-on:text-text-main`}>
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className={`mt-4 max-w-[34rem] ${text.body}`}>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* Projects ------------------------------------------------------------------------------------ */

/** A project's discipline as a small coloured tag. */
export function DisciplineTag({ discipline, light = false }: { discipline: Discipline; light?: boolean }) {
  const d = DISCIPLINES[discipline]
  return (
    <span className={`inline-flex items-center gap-2 text-[13px] leading-none ${light ? 'text-white/80' : 'text-text-sub-1'}`}>
      <span aria-hidden className="size-2 rounded-full" style={{ background: d.accent }} />
      {d.name}
    </span>
  )
}

const caseLink =
  'group/cta inline-flex min-h-12 items-center gap-2 rounded-full border border-fg/80 bg-deep px-6 text-[15px] font-medium text-white transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo'

/**
 * A large project row for the division pages: the work on one side, and on the other what it is, the problem it
 * answers, what was delivered and (only when verified) the outcome. Missing details show as clearly marked gaps.
 */
export function ProjectFeature({ p, index, flip, facts: given }: { p: Project; index: number; flip: boolean; /** Facts to list instead of problem, discipline and deliverables. */ facts?: Array<[string, ReactNode]> }) {
  const portrait = p.image.height > p.image.width
  const facts: Array<[string, ReactNode]> = given ?? [
    ['Problem', p.problem ?? <Pending />],
    ['Discipline', p.type],
    ['Deliverables', p.deliverables?.join(', ') ?? <Pending />],
  ]
  if (!given && p.outcome) facts.push(['Outcome', p.outcome])

  return (
    <article aria-labelledby={`p-${p.slug}`} className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-x-10">
      <Reveal variant="clip" className={`lg:col-span-7 ${flip ? 'lg:order-2 lg:col-start-6' : ''}`}>
        <a href={p.href} tabIndex={-1} aria-hidden className="group block">
          <div className={`relative overflow-hidden rounded-[20px] bg-arl-bg md:rounded-[28px] ${portrait ? 'aspect-[4/5] sm:aspect-[4/3]' : 'aspect-[16/10]'}`} style={{ background: p.image.bg }}>
            <Media image={p.image} sizes="(min-width: 1024px) 58vw, 100vw" className="transition-transform duration-[900ms] ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.03]" />
          </div>
        </a>
      </Reveal>
      <Reveal delay={120} className={`lg:col-span-5 ${flip ? 'lg:order-1' : ''}`}>
        <p className={`${text.mono} text-text-sub-1`}>
          Project {String(index + 1).padStart(2, '0')} — {p.type}
        </p>
        <h3 id={`p-${p.slug}`} className="mt-4 text-[clamp(2rem,1.5rem+2vw,3.25rem)] leading-[1] font-medium tracking-[-0.04em]">
          {p.title}
        </h3>
        <p className={`mt-5 ${text.small}`}>{p.summary ?? <Pending>Project summary to be supplied</Pending>}</p>
        <dl className="mt-8 border-t border-fg/10">
          {facts.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-fg/10 py-3.5">
              <dt className={`${text.mono} pt-1 text-[10px] text-text-sub-2`}>{k}</dt>
              <dd className="text-[15px] leading-[1.5] text-text-main">{v}</dd>
            </div>
          ))}
        </dl>
        <a href={p.href} className={`${caseLink} mt-8`}>
          View case study
          <img alt="" src="/assets/arrow-white.svg" className="size-4 transition-transform group-hover/cta:translate-x-0.5" />
        </a>
      </Reveal>
    </article>
  )
}

/** A project card for the Works mosaic: image at its own proportions, then title, discipline, type and summary. */
export function ProjectCard({ p, eager = false, sizes }: { p: Project; eager?: boolean; sizes: string }) {
  const portrait = p.image.height > p.image.width
  return (
    <a
      href={p.href}
      aria-labelledby={`w-${p.slug}`}
      className="group block rounded-[22px] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-indigo"
    >
      <div
        className={`relative overflow-hidden rounded-[18px] border border-fg/[0.06] md:rounded-[22px] ${portrait ? 'aspect-[4/5]' : ''}`}
        style={{ aspectRatio: portrait ? undefined : `${p.image.width} / ${p.image.height}`, background: p.image.bg ?? '#f0f0f0' }}
      >
        <Media image={p.image} sizes={sizes} eager={eager} className="transition-transform duration-[900ms] ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.03]" />
      </div>
      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h3 id={`w-${p.slug}`} className="text-[clamp(1.375rem,1.1rem+0.8vw,1.875rem)] leading-[1.1] font-medium tracking-[-0.03em]">
          {p.title}
        </h3>
        <DisciplineTag discipline={p.discipline} />
      </div>
      <p className={`mt-2 ${text.mono} text-[10.5px] text-text-sub-2`}>{p.type}</p>
      <p className={`mt-3 max-w-[38rem] ${text.small}`}>{p.summary ?? <Pending>Project summary to be supplied</Pending>}</p>
      <span className="mt-4 inline-flex items-center gap-2 text-[14px] font-medium text-text-main">
        View case study
        <img alt="" src="/assets/arrow-dark.svg" className="size-3.5 transition-transform group-hover:translate-x-1" />
      </span>
    </a>
  )
}

/* Tabs ---------------------------------------------------------------------------------------- */

/** The white pill filter used by the homepage showcases. Buttons with tab semantics, so filtering never reloads. */
export function PillTabs({
  options,
  value,
  onChange,
  label,
  controls,
}: {
  options: Array<{ value: string; label: ReactNode; count?: number }>
  value: string
  onChange: (v: string) => void
  label: string
  controls: string
}) {
  return (
    <div role="tablist" aria-label={label} className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-card p-1.5 no-scrollbar">
      {options.map((o) => {
        const selected = o.value === value
        return (
          <button
            key={o.value}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={controls}
            onClick={() => onChange(o.value)}
            className={`flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 text-[15px] leading-none whitespace-nowrap transition-colors sm:px-7 sm:text-[16px] ${
              selected ? 'bg-tint-2 font-semibold text-text-main' : 'font-medium text-text-sub-1 hover:text-text-main'
            }`}
          >
            {o.label}
            {o.count !== undefined && <span className="font-mono text-[11px] font-normal text-text-sub-2">{o.count}</span>}
          </button>
        )
      })}
    </div>
  )
}

/* In view ------------------------------------------------------------------------------------- */

/** True once the element has been at least `threshold` visible. Latches. */
export function useInView<T extends HTMLElement>(threshold = 0.35) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, seen] as const
}

/* Empty filter ---------------------------------------------------------------------------------- */

/** Shown when a filter has no published projects yet: says so plainly and offers the enquiry path instead. */
export function NoProjectsYet({ what }: { what: string }) {
  return (
    <div className="cs-enter mx-auto flex max-w-[640px] flex-col items-center rounded-[24px] border border-dashed border-fg/20 px-6 py-14 text-center md:py-20">
      <p className={`${text.mono} text-text-sub-2`}>Nothing published yet</p>
      <p className="mt-5 text-[clamp(1.375rem,1.1rem+0.8vw,1.875rem)] leading-[1.15] font-medium tracking-[-0.03em] text-balance">No {what} projects are published here yet.</p>
      <p className={`mt-4 max-w-[30rem] ${text.small}`}>If you have something you want built, we would still like to hear about it.</p>
      <a href="/start" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-deep px-6 text-[15px] font-medium text-white transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo">
        Let's solve it
      </a>
    </div>
  )
}
