import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { AurelMark } from '../components/AurelMark'
import { AurelQuote } from '../components/AurelQuote'
import { Reveal } from '../components/CaseStudyKit'
import { usePages } from './usePages'
import { caseCategories, caseFact, caseSummary } from '../content/studio'
import { ALL_FILTER, PORTFOLIO_FILTERS, type PortfolioFilter } from '../content/filters'
import { caseStudiesFor, type PortfolioProject } from '../content/portfolio'
import { stageLabel } from '../content/projects'
import { picSrc, type StudioCase } from '../content/studio/types'


/** Each division's signature quote, shown beneath its showcase. Lines break where listed from `sm` up. */
const QUOTES = {
  studio: {
    lines: ['Every design is shaped by what we put into it.', 'The exceptional ones are also shaped by', 'what we have the courage to leave out.'],
    attribution: 'Aurel Studio',
    accent: '#CFA3DA',
  },
  engineering: {
    lines: ['Every possibility the world takes for granted', 'begins with something someone', 'took the time to get right.'],
    attribution: 'Aurel Engineering',
    accent: '#06B211',
  },
}

type Mock = 'brand' | 'browser' | 'phone'

export type Case = {
  /** Small label above the title, e.g. "Project 01 — Product Design". */
  label: string
  title: string
  description: string
  tags: string[]
  /** Filters this project appears under ("All" always shows it). A project can sit under several, e.g. ['Product', 'Development']. */
  filters: string[]
  /** Real screenshot/mockup path. Leave undefined to show the placeholder mockup below. */
  image?: string
  /** Show the whole image on `bg` (a phone screen, say) instead of filling the panel. */
  contain?: { bg: string }
  /** Placeholder mockup style, used while `image` is not set. */
  mock?: Mock
  href: string
}

type Division = {
  name: string
  /** Division accent: the cut-out sheet, the label and the placeholder mockups. */
  accent: string
  /** Near-black card and image-panel colours: ~92% black with ~8% of the accent mixed in. */
  card: string
  panel: string
  /** Profile addresses for the social icons. Leave a value out until the profile exists: the icon stays, but goes nowhere. */
  social: { instagram?: string; x?: string }
  cases: Case[]
}

/**
 * A showcase card for a Studio case study, from its own data: the summary from its description, tags from its
 * discipline and platform, and the card image its case study uses elsewhere (phone screens shown whole).
 */
function studioCase(c: StudioCase, n: number): Case {
  const fact = (k: string) => caseFact(c, k)
  const width = c.card.widths?.find((w) => w >= 900) ?? c.card.widths?.[c.card.widths.length - 1]
  const tall = c.card.h > c.card.w * 1.3
  return {
    label: `Project ${String(n).padStart(2, '0')} — ${[c.category.replace(/\b\w/g, (l) => l.toUpperCase()), stageLabel(c.stage)].filter(Boolean).join(' · ')}`,
    title: c.name,
    description: caseSummary(c),
    tags: [...new Set([...(fact('Discipline') ?? c.category).split(/,\s*/), ...(fact('Platform') ? [fact('Platform')!] : [])])],
    filters: caseCategories(c),
    image: picSrc(c.slug, c.card, width),
    contain: tall ? { bg: c.theme.tint } : undefined,
    href: `/studio/${c.slug}`,
  }
}

/** A showcase card for a project without its own written card: its name, summary, kind of work and cover. */
function projectCase(x: PortfolioProject, n: number): Case {
  const p = x.project
  return {
    label: `Project ${String(n).padStart(2, '0')} — ${[p.type.split(' · ')[0], stageLabel(p.stage)].filter(Boolean).join(' · ')}`,
    title: p.title,
    description: p.summary ?? '',
    tags: x.services.slice(0, 3),
    filters: p.categories,
    image: p.image.src || undefined,
    contain: p.image.fit === 'contain' ? { bg: p.image.bg ?? '#ffffff' } : undefined,
    href: p.href,
  }
}

/**
 * The division's showcase cards: its published case studies in display order (content/portfolio.ts). Projects with a
 * card written below keep it (renumbered in place); the rest are built from their own data. Every card's filters are
 * its project's own (`categories`, set in the admin).
 */
function showcase(division: 'studio' | 'engineering', written: Array<Omit<Case, 'filters'>>): Case[] {
  return caseStudiesFor(division).map((x, i) => {
    const own = written.find((c) => c.href === x.href)
    if (own) return { ...own, filters: x.project.categories, label: own.label.replace(/^Project \d+/, `Project ${String(i + 1).padStart(2, '0')}`) }
    return x.study ? studioCase(x.study, i + 1) : projectCase(x, i + 1)
  })
}

/**
 * The case-study previews of each division. Edit these lists to change the content:
 * set `image` to a screenshot (e.g. '/assets/my-project.png') to replace the placeholder mockup.
 */
export const DIVISIONS = {
  studio: {
    name: 'Aurel Studio',
    accent: '#CFA3DA',
    card: '#181419', // 0.92 × #080808 + 0.08 × #CFA3DA
    panel: '#110e12',
    social: {},
    cases: showcase('studio', [
      {
        label: 'Project 01 — Product Design',
        title: 'Savora',
        description:
          'A food-discovery and ordering app built around Meal Match: a short, guided flow that suggests a meal from your mood, the time of day and what you are craving.',
        tags: ['Product UI/UX', 'Mobile app', 'Prototype'],
        image: '/assets/savora/brand-hero-900.webp',
        href: '/studio/savora',
      },
      // Every other Aurel Studio case study is built from its own data (content/studio).
    ]),
  },
  engineering: {
    name: 'Aurel Engineering',
    accent: '#06B211',
    card: '#081609', // 0.92 × #080808 + 0.08 × #06B211
    panel: '#060e07',
    social: {},
    cases: showcase('engineering', [
      {
        label: 'Project 01 — Electrical Design',
        title: 'Residential Electrical Layout',
        description:
          'An electrical floor plan for a home: lighting, socket and AC circuits run from a single distribution board, documented with a full symbol legend.',
        tags: ['Electrical design', 'Building layout', 'Drawings'],
        image: '/assets/works/electrical-plan-1774.webp',
        href: '/works/residential-electrical-layout',
      },
      {
        label: 'Project 02 — Building Services',
        title: 'Student Residential Facility',
        description:
          'Electrical and mechanical services design for a two-storey student residence: lighting, power, solar backup, water, fire fighting and drainage, drawn as one twelve-sheet set.',
        tags: ['Electrical services', 'Mechanical services', 'Drawings'],
        image: '/assets/engineering/student-residence/e-02-1600.webp',
        href: '/works/student-residential-facility',
      },
      {
        label: 'Project 03 — Building Services',
        title: 'Residential Development',
        description:
          'Electrical and mechanical services design for four two-storey duplexes: lighting, power, air conditioning, inverter backup, water and drainage, drawn as one sixteen-sheet set.',
        tags: ['Electrical services', 'Mechanical services', 'Drawings'],
        image: '/assets/engineering/residential-development/e-03-1600.webp',
        href: '/works/residential-development-services',
      },
      {
        label: 'Project 04 — Building Services',
        title: 'Residential Building',
        description:
          'Electrical and mechanical services design for a duplex and a 2-bedroom building on one site: lighting on inverter boards, air conditioning and heavy loads on the mains, solar fence lighting, water and drainage.',
        tags: ['Electrical services', 'Mechanical services', 'Drawings'],
        image: '/assets/engineering/residential-building/e2-03-1600.webp',
        href: '/works/residential-building-services',
      },
    ]),
  },
} satisfies Record<string, Division>

type DivisionKey = keyof typeof DIVISIONS

const iconClass = 'size-[22px]'
function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`${iconClass} fill-none stroke-current stroke-[1.7]`}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1" className="fill-current stroke-none" />
    </svg>
  )
}
function XIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`${iconClass} fill-current`}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

/** A social icon link. With no `href` yet it stays in place but does not navigate anywhere. */
function SocialIcon({ label, href, icon }: { label: string; href?: string; icon: ReactNode }) {
  return (
    <a
      href={href ?? '#'}
      aria-label={label}
      title={href ? label : `${label} (link coming soon)`}
      {...(href ? { target: '_blank', rel: 'noopener noreferrer' } : { onClick: (e) => e.preventDefault() })}
      className="flex size-11 items-center justify-center rounded-full text-ink/70 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-main"
    >
      {icon}
    </a>
  )
}

/** Clean placeholder mockups, drawn in CSS, so no finished work is invented. Tinted with the division accent. */
function Placeholder({ mock }: { mock: Mock }) {
  const bar = 'rounded-full bg-white/10'
  const tint = 'bg-[color-mix(in_srgb,var(--accent)_25%,transparent)]'
  if (mock === 'brand') {
    return (
      <div className="grid size-full grid-cols-2 grid-rows-2 gap-3 p-6 sm:p-8">
        <div className="row-span-2 flex items-center justify-center rounded-2xl bg-(--accent)">
          <AurelMark width={96} height={88} color="#000" />
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.04]" />
        <div className="flex gap-3">
          {['bg-(--accent)', 'bg-white/80', 'bg-white/20'].map((c) => (
            <div key={c} className={`flex-1 rounded-2xl ${c}`} />
          ))}
        </div>
      </div>
    )
  }
  if (mock === 'browser') {
    return (
      <div className="flex size-full items-center justify-center p-6 sm:p-8">
        <div className="w-full overflow-hidden rounded-xl border border-white/10 bg-white/[0.04]">
          <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-2 rounded-full bg-white/20" />
            ))}
            <span className={`${bar} ml-3 h-2 w-1/3`} />
          </div>
          <div className="space-y-3 p-5">
            <div className={`h-24 rounded-lg sm:h-32 ${tint}`} />
            <span className={`${bar} block h-2.5 w-2/3`} />
            <span className={`${bar} block h-2.5 w-1/2`} />
            <div className="grid grid-cols-3 gap-3 pt-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-14 rounded-lg bg-white/[0.06]" />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="flex size-full items-center justify-center gap-4 p-6 sm:gap-6 sm:p-8">
      {[0, 1].map((i) => (
        <div key={i} className={`h-full max-h-[340px] w-[38%] max-w-[170px] rounded-[22px] border border-white/10 bg-white/[0.04] p-3 ${i ? 'translate-y-6' : '-translate-y-2'}`}>
          <div className={`h-1/2 rounded-xl ${tint}`} />
          <span className={`${bar} mt-3 block h-2 w-3/4`} />
          <span className={`${bar} mt-2 block h-2 w-1/2`} />
          <span className={`${bar} mt-2 block h-2 w-2/3`} />
        </div>
      ))}
    </div>
  )
}

/**
 * A case-study card. `media` replaces the image panel's contents (the Engineering page uses it for its drawings).
 *
 * `motion` (the division pages' Selected Work) adds the Studio image motion: the image panel wipes open from the top
 * as the card scrolls in, the project text rises just behind it, and the image itself links to the case study and
 * eases into a slow zoom on hover (pointer devices only). Re-keying the list replays it on every filter or page change.
 */
export function CaseCard({ c, flip, card, panel, media, motion = false }: { c: Case; flip: boolean; card: string; panel: string; media?: ReactNode; motion?: boolean }) {
  const panelClass = `relative aspect-[4/3] overflow-hidden rounded-[16px] border border-white/[0.08] lg:aspect-auto lg:min-h-[440px] lg:rounded-[22px] ${flip ? 'lg:order-2' : ''}`
  const bodyClass = 'flex flex-col justify-center px-3 pt-1 pb-4 sm:px-5 lg:px-8 lg:py-8'
  const picture =
    media ??
    (c.image ? (
      <img
        src={c.image}
        alt={`${c.title} preview`}
        loading="lazy"
        decoding="async"
        className={`absolute inset-0 size-full ${c.contain ? 'object-contain p-6 sm:p-8' : 'object-cover'}`}
        style={{ background: c.contain?.bg }}
      />
    ) : (
      <Placeholder mock={c.mock ?? 'browser'} />
    ))
  const body = (
    <>
      <p className="font-mono text-[11px] tracking-[0.18em] text-(--accent) uppercase">{c.label}</p>
        <h3 className="mt-3 text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] text-white md:text-[34px]">{c.title}</h3>
        <p className="mt-4 text-[15px] leading-[1.6] text-white/60 md:text-[16px]">{c.description}</p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {c.tags.map((t) => (
            <li key={t} className="rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 text-[11px] leading-none font-semibold tracking-[0.06em] text-white/85 uppercase">
              {t}
            </li>
          ))}
        </ul>
        <a
          href={c.href}
          className="group mt-8 flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-6 text-[15px] font-semibold text-white transition-colors hover:border-[color-mix(in_srgb,var(--accent)_60%,transparent)] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
        >
          View case study
          <img alt="" src="/assets/arrow-white.svg" className="size-4 transition-transform group-hover:translate-x-0.5" />
        </a>
    </>
  )

  if (motion)
    return (
      <article className="grid gap-6 rounded-[24px] border border-white/[0.08] p-3 sm:p-4 md:gap-8 lg:grid-cols-2 lg:rounded-[32px]" style={{ backgroundColor: card }}>
        <Reveal variant="clip" className={panelClass} style={{ backgroundColor: panel }}>
          <a href={c.href} tabIndex={-1} aria-hidden className="group/media absolute inset-0 block">
            <div className="absolute inset-0 transition-transform duration-[900ms] ease-[cubic-bezier(0.2,0,0,1)] group-hover/media:scale-[1.03]">{picture}</div>
          </a>
        </Reveal>
        <Reveal delay={120} className={bodyClass}>
          {body}
        </Reveal>
      </article>
    )

  return (
    <article className="grid gap-6 rounded-[24px] border border-white/[0.08] p-3 sm:p-4 md:gap-8 lg:grid-cols-2 lg:rounded-[32px]" style={{ backgroundColor: card }}>
      <div className={panelClass} style={{ backgroundColor: panel }}>
        {picture}
      </div>
      <div className={bodyClass}>{body}</div>
    </article>
  )
}

/**
 * The showcase's white pill filter (a tab list). `counts`, when given, shows each option's number of projects (by id).
 *
 * The options stay on one row. When they don't fit, the row scrolls sideways inside the pill (touch, trackpad, or a
 * mouse wheel turned into sideways scrolling while there is further to go), the cut-off edge fades to show there is
 * more, and the chosen option is scrolled into view. When they fit, it is exactly the plain pill.
 */
export function ShowcaseFilter({
  label,
  options,
  value,
  controls,
  onChange,
  counts,
}: {
  label: string
  options: PortfolioFilter[]
  value: string
  controls: string
  onChange: (id: string) => void
  counts?: Record<string, number>
}) {
  const rowRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: false, end: false })

  useEffect(() => {
    const row = rowRef.current
    if (!row) return
    const measure = () => {
      const max = row.scrollWidth - row.clientWidth
      const start = max > 1 && row.scrollLeft > 1
      const end = max > 1 && row.scrollLeft < max - 1
      setEdges((e) => (e.start === start && e.end === end ? e : { start, end }))
    }
    // A vertical wheel scrolls the row sideways, but only while it can still move that way: then the page scrolls.
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return
      const max = row.scrollWidth - row.clientWidth
      if (max <= 1) return
      if ((e.deltaY < 0 && row.scrollLeft <= 0) || (e.deltaY > 0 && row.scrollLeft >= max - 1)) return
      e.preventDefault()
      row.scrollLeft += e.deltaY
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(row)
    row.addEventListener('scroll', measure, { passive: true })
    row.addEventListener('wheel', wheel, { passive: false })
    return () => {
      ro.disconnect()
      row.removeEventListener('scroll', measure)
      row.removeEventListener('wheel', wheel)
    }
  }, [options.length])

  // Keep the chosen option in view (sideways only, so the page itself never jumps).
  useEffect(() => {
    const row = rowRef.current
    const el = row?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!row || !el || row.scrollWidth <= row.clientWidth + 1) return
    const pad = 32
    const left = el.offsetLeft - row.offsetLeft
    const right = left + el.offsetWidth
    if (left - pad < row.scrollLeft) row.scrollTo({ left: Math.max(0, left - pad), behavior: 'smooth' })
    else if (right + pad > row.scrollLeft + row.clientWidth) row.scrollTo({ left: right + pad - row.clientWidth, behavior: 'smooth' })
  }, [value])

  const fade = edges.start || edges.end ? `linear-gradient(to right, ${edges.start ? 'transparent, #000 40px' : '#000'}, ${edges.end ? '#000 calc(100% - 40px), transparent' : '#000'})` : undefined
  return (
    <div className="flex max-w-full rounded-full bg-card p-1.5">
      <div
        ref={rowRef}
        role="tablist"
        aria-label={label}
        className="no-scrollbar flex min-w-0 items-center gap-0.5 overflow-x-auto overscroll-x-contain rounded-full sm:gap-1"
        style={{ maskImage: fade, WebkitMaskImage: fade }}
      >
        {options.map((f) => {
          const selected = f.id === value
          return (
            <button
              key={f.id}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={controls}
              onClick={() => onChange(f.id)}
              className={`flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full px-3.5 text-[15px] leading-none whitespace-nowrap transition-colors sm:px-7 sm:text-[16px] ${
                selected ? 'bg-tint-2 font-semibold text-text-main' : 'font-medium text-text-sub-1 hover:text-text-main'
              }`}
            >
              {f.label}
              {counts?.[f.id] !== undefined && <span className="font-mono text-[11px] font-normal text-text-sub-2">{counts[f.id]}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const arrow = 'flex size-11 cursor-pointer items-center justify-center rounded-full text-text-sub-1 transition-colors hover:text-text-main disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:text-text-sub-1'

/** The showcase's white pagination pill: previous, page numbers, next. */
export function ShowcasePagination({ page, pages, onPage }: { page: number; pages: number; onPage: (n: number) => void }) {
  const goTo = onPage
  return (
    <nav aria-label="Project pages" className="mt-10 flex max-w-full items-center gap-1 rounded-full bg-card p-1.5 md:mt-12">
      <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => goTo(page - 1)} className={arrow}>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-current stroke-2">
          <path d="m15 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => {
        const current = n === page
        return (
          <button
            key={n}
            type="button"
            aria-label={`Page ${n}`}
            aria-current={current ? 'page' : undefined}
            onClick={() => goTo(n)}
            className={`min-h-11 min-w-11 cursor-pointer rounded-full px-3 text-[15px] leading-none transition-colors sm:text-[16px] ${
              current ? 'bg-tint-2 font-semibold text-text-main' : 'font-medium text-text-sub-1 hover:text-text-main'
            }`}
          >
            {n}
          </button>
        )
      })}
      <button type="button" aria-label="Next page" disabled={page === pages} onClick={() => goTo(page + 1)} className={arrow}>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-current stroke-2">
          <path d="m9 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </nav>
  )
}

/**
 * Division showcase: an accent-coloured cut-out, rounded at the top, holding the pill filter, four
 * alternating case-study cards per page and pagination. Content and colours come from `DIVISIONS`.
 */
export function DivisionShowcase({ division }: { division: DivisionKey }) {
  const d: Division = DIVISIONS[division]
  const [filter, setFilter] = useState('All')
  const options = [ALL_FILTER, ...PORTFOLIO_FILTERS[division]]
  const matches = d.cases.filter((c) => filter === ALL_FILTER.id || c.filters.includes(filter))
  const { page, setPage, pages, shown, goTo, panelRef } = usePages(matches)
  const panelId = `${division}-panel`

  return (
    <section id={`${division}-work`} className="relative overflow-hidden bg-surface pt-4 md:pt-6 xl:pt-3" style={{ '--accent': d.accent } as CSSProperties}>
      <div className="relative left-1/2 w-screen -translate-x-1/2 rounded-t-[28px] bg-(--accent) px-4 pt-14 pb-12 sm:px-6 md:rounded-t-[40px] md:px-10 md:pt-20 md:pb-16 xl:pt-[76px] xl:pb-20">
        <div className="mx-auto flex max-w-[1100px] flex-col items-center">
          <ShowcaseFilter
            label={`${d.name} work`}
            options={options}
            value={filter}
            controls={panelId}
            onChange={(f) => {
              setFilter(f)
              setPage(1)
            }}
          />

          <div ref={panelRef} id={panelId} role="tabpanel" className="mt-8 flex w-full flex-col gap-5 md:mt-12 md:gap-6">
            {shown.map((c, i) => (
              <CaseCard key={c.label} c={c} flip={i % 2 === 1} card={d.card} panel={d.panel} />
            ))}
            {shown.length === 0 && (
              <p className="rounded-[24px] border border-white/[0.08] px-6 py-14 text-center text-[16px] text-white/70" style={{ backgroundColor: d.card }}>
                No {(options.find((o) => o.id === filter)?.label ?? filter).toLowerCase()} projects are published yet.
              </p>
            )}
          </div>

          <ShowcasePagination page={page} pages={pages} onPage={goTo} />

          <div className="mt-12 flex w-full items-center justify-between">
            {/* On the division's own colour (lavender or green), so the mark and name stay dark ink in both themes. */}
            <div className="flex flex-col items-center gap-2 text-ink">
              <AurelMark width={64} height={59} color="#000" />
              <p className="font-mono text-[11.605px] leading-[1.19] tracking-[0.9284px]">{d.name}</p>
            </div>
            <div className="flex items-center gap-1">
              <SocialIcon label="Instagram" href={d.social.instagram} icon={<InstagramIcon />} />
              <SocialIcon label="X" href={d.social.x} icon={<XIcon />} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** A division's quote. It is the pinned stage of the reveal into whatever follows (see App). */
export function DivisionQuote({ division }: { division: DivisionKey }) {
  const q = QUOTES[division]
  return (
    <section className="flex bg-surface xl:min-h-screen xl:items-center xl:justify-center">
      <AurelQuote
        source={division}
        lines={q.lines}
        attribution={q.attribution}
        className="w-full py-20 md:py-28 xl:py-32"
        quoteClassName="max-w-[44rem] text-[20px] font-medium tracking-[-0.01em] text-text-main sm:text-[24px] lg:text-[28px]"
        markStyle={{ color: q.accent }}
      />
    </section>
  )
}
