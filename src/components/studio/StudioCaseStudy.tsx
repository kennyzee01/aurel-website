import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Reveal, wrap } from '../CaseStudyKit'
import { RelatedProjects } from '../RelatedProjects'
import { usePageMeta } from '../usePageMeta'
import { Footer } from '../../sections/Footer'
import { Header } from '../../sections/Header'
import { picSrc, type Mark, type Pic, type Section, type StudioCase } from '../../content/studio/types'
import { embedOf } from '../../cms/media'
import { Words } from '../Motion'

/*
  The Aurel Studio case study template. Built from the Savora case study's visual language (type scale, numbered
  section labels, editorial figures, alternating section tones, the in-motion film block) but driven entirely by
  data (content/studio/*), so each project shows only the sections its own material supports.

  The project's colours arrive as CSS variables (--ink, --accent, --deep, --soft, --tint), so every project keeps
  its identity while the structure, rhythm and typography stay Aurel's. The Savora page itself is separate and
  unchanged.
*/

const h2 = 'text-[clamp(2.5rem,5.6vw,5.5rem)] leading-[0.95] font-semibold tracking-[-0.04em] text-balance'
const body = 'text-[17px] leading-[1.65] text-[var(--ink-80)] md:text-[18px]'
const h3 = 'text-[21px] leading-[1.2] font-semibold tracking-[-0.015em] md:text-[25px]'
const eyebrow = 'font-mono text-[11px] leading-none tracking-[0.18em] uppercase'

/** Splits "plain *accent* plain" into spans, the starred parts in the accent colour. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/).map((part, i) =>
        part.startsWith('*') ? (
          <span key={i} className="text-[var(--accent-text)]">
            {part.slice(1, -1)}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  )
}

/** Responsive WebP from /assets/studio/<slug>/. */
function Img({ slug, pic, sizes, eager = false, className = '', style }: { slug: string; pic: Pic; sizes: string; eager?: boolean; className?: string; style?: CSSProperties }) {
  // Removed in the admin: nothing is shown.
  if (!picSrc(slug, pic)) return null
  const src = (w: number) => `/assets/studio/${slug}/${pic.name}-${w}.webp`
  return (
    <img
      src={picSrc(slug, pic)}
      srcSet={pic.src ? undefined : pic.widths.map((w) => `${src(w)} ${w}w`).join(', ')}
      sizes={sizes}
      width={pic.w}
      height={pic.h}
      alt={pic.alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className={className}
      style={style}
    />
  )
}

function Label({ n, children, light = false }: { n: string; children: ReactNode; light?: boolean }) {
  return (
    <p className={`flex items-center gap-3 font-mono text-[11px] leading-none tracking-[0.2em] uppercase ${light ? 'text-white/70' : 'text-[var(--ink-60)]'}`}>
      <span className={light ? 'text-white' : 'text-[var(--ink)]'}>{n}</span>
      <span aria-hidden className={`h-px w-8 ${light ? 'bg-white/40' : 'bg-[var(--ink-30)]'}`} />
      <span>{children}</span>
    </p>
  )
}

function Caption({ fig, children, light = false, className = '' }: { fig: string; children: ReactNode; light?: boolean; className?: string }) {
  return (
    <figcaption className={`flex gap-3 text-[13px] leading-[1.5] ${light ? 'text-white/65' : 'text-[var(--ink-60)]'} ${className}`}>
      <span className={`shrink-0 font-mono text-[11px] leading-[1.75] tracking-[0.12em] uppercase ${light ? 'text-white' : 'text-[var(--ink)]'}`}>Fig. {fig}</span>
      <span className="max-w-[60ch]">{children}</span>
    </figcaption>
  )
}

/** A numbered annotation dot over an image, paired with a numbered note. */
function Dot({ n, x, y, delay }: { n: number; x: number; y: number; delay: number }) {
  return (
    <Reveal
      as="span"
      variant="pop"
      delay={delay}
      aria-hidden
      className="absolute z-10 -mt-3.5 -ml-3.5 grid size-7 place-items-center rounded-full bg-[var(--ink)] text-[12px] font-semibold text-white shadow-[0_0_0_5px_var(--accent-35)]"
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      {n}
    </Reveal>
  )
}

const tones = { white: 'bg-surface', soft: 'bg-[var(--soft)]', tint: 'bg-[var(--tint)]', deep: 'bg-[var(--deep)] text-white' }
const pad = `${wrap} py-24 md:py-32 lg:py-40`
/** Device renders carry their own frame; this only lifts them off the page. */
const device = 'block h-auto w-full drop-shadow-[0_40px_50px_rgba(0,0,0,0.18)]'

/* ------------------------------------------------------------------------------------------------------------------ */

export function StudioCaseStudy({ cs }: { cs: StudioCase }) {
  usePageMeta(cs.meta.title, cs.meta.description)
  const { theme } = cs
  const mix = (c: string, p: number) => `color-mix(in srgb, ${c} ${p}%, transparent)`
  const vars = {
    '--ink': theme.ink,
    '--ink-80': mix(theme.ink, 80),
    '--ink-60': mix(theme.ink, 62),
    '--ink-30': mix(theme.ink, 30),
    '--ink-15': mix(theme.ink, 15),
    '--accent': theme.accent,
    '--accent-35': mix(theme.accent, 35),
    // Accent used as text on white: darkened just enough to stay legible.
    '--accent-text': `color-mix(in srgb, ${theme.accent} 82%, ${theme.ink})`,
    '--on-accent': theme.onAccent,
    '--deep': theme.deep,
    '--soft': theme.soft,
    '--tint': theme.tint,
  } as CSSProperties

  let n = 0
  const next = () => String(++n).padStart(2, '0')
  // Figure numbers come from the data, so they stay right however often a section renders.
  const figStarts = cs.sections.reduce<number[]>((acc, _s, i) => [...acc, (acc[i - 1] ?? 1) + (i ? figCount(cs.sections[i - 1]) : 0)], [])

  return (
    <>
      <Header />
      <main className="text-[var(--ink)]" style={vars}>
        <Hero cs={cs} />
        {cs.sections.map((s, i) => (
          <Block key={i} s={s} slug={cs.slug} n={next()} fig={counter(figStarts[i])} />
        ))}
        <section aria-labelledby="cs-close" className="bg-page">
          <div className={`${wrap} pt-24 pb-20 md:pt-36 lg:pt-44 lg:pb-28`}>
            <Reveal>
              <h2 id="cs-close" className="max-w-[17ch] text-[clamp(2.75rem,7vw,7rem)] leading-[0.94] font-semibold tracking-[-0.05em]">
                <Rich text={cs.closing.title} />
              </h2>
            </Reveal>
            <Reveal as="p" delay={120} className={`${body} mt-10 max-w-[38rem]`}>
              {cs.closing.body}
            </Reveal>
            <p className={`${eyebrow} mt-12 text-[var(--ink-60)]`}>{cs.attribution}</p>
          </div>
        </section>
        <RelatedProjects division="studio" currentSlug={cs.slug} />
      </main>
      <Footer subject={`Project enquiry (via the ${cs.meta.title.split(' —')[0]} case study)`} />
    </>
  )
}

/* Hero ------------------------------------------------------------------------------------------------------------- */

function Hero({ cs }: { cs: StudioCase }) {
  const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
  const { hero } = cs
  return (
    <section id="top" aria-labelledby="cs-title" className="relative overflow-hidden bg-page">
      <div aria-hidden className="cs-enter-wipe absolute inset-y-0 right-0 hidden w-[36%] bg-[var(--accent)] lg:block" style={d(200)} />
      <div className={`${wrap} relative grid gap-y-10 pt-6 pb-20 md:pt-10 lg:min-h-[calc(100svh-90px)] lg:grid-cols-12 lg:gap-x-8 lg:pb-12`}>
        <div className="relative z-10 flex flex-col lg:col-span-7 lg:py-6">
          <p className={`hero-rise ${eyebrow} flex items-center gap-3 text-[var(--ink-60)]`} style={d(0)}>
            <span className="whitespace-nowrap text-[var(--ink)]">Aurel Studio</span>
            <span aria-hidden className="h-px w-8 shrink-0 bg-[var(--ink-30)]" />
            <span className="whitespace-nowrap">{hero.number}</span>
          </p>
          <h1 id="cs-title" className="mt-8 max-w-[11ch] text-[clamp(3.2rem,min(9.6vw,14svh),7.5rem)] leading-[0.9] font-semibold tracking-[-0.05em] md:mt-10">
            <Words start={80} step={50}>
              {Rich({ text: hero.title })}
            </Words>
          </h1>
          <div className="mt-8 grid max-w-[46rem] gap-4 md:mt-10 md:grid-cols-2 md:gap-10">
            <p className="text-[20px] leading-[1.3] font-medium tracking-[-0.01em] md:text-[22px]">
              <Words start={330} step={30}>
                {hero.lead}
              </Words>
            </p>
            <p className="text-[16px] leading-[1.6] text-[var(--ink-80)]">
              <Words start={420} step={12}>
                {hero.intro}
              </Words>
            </p>
          </div>
          <dl className="hero-rise mt-12 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[var(--ink-15)] pt-5 sm:grid-cols-4 lg:mt-auto lg:max-w-[46rem]" style={d(800)}>
            {hero.facts.map(([k, v]) => (
              <div key={k}>
                <dt className="font-mono text-[10.5px] tracking-[0.16em] text-[var(--ink-60)] uppercase">{k}</dt>
                <dd className="mt-1.5 text-[14px] leading-[1.35] font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative lg:col-span-5">
          <div aria-hidden className="cs-enter-wipe absolute inset-x-[-1rem] top-[14%] bottom-[-5rem] bg-[var(--accent)] sm:inset-x-[-1.5rem] lg:hidden" style={d(200)} />
          <div className="relative mx-auto flex h-full w-full max-w-[520px] items-center justify-center py-4 lg:max-w-none lg:py-0">
            <div className="relative w-[78%] sm:w-[70%] lg:w-[min(96%,560px)]">
              {hero.second && (
                <div className="cs-enter-wipe absolute -right-[8%] bottom-[2%] w-[38%] lg:-right-[14%]" style={d(900)}>
                  <Img slug={cs.slug} pic={hero.second} sizes="(min-width: 1024px) 220px, 30vw" className={device} />
                </div>
              )}
              <div className="cs-enter-rise relative" style={d(480)}>
                <Img slug={cs.slug} pic={hero.main} eager sizes="(min-width: 1024px) 560px, 78vw" className={device} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** How many numbered figures a section shows (keep in step with the section layouts). */
function figCount(s: Section) {
  switch (s.kind) {
    case 'overview':
      return s.visual ? 1 : 0
    case 'statement':
      return s.images?.length && s.caption ? 1 : 0
    case 'process':
      return s.figures.length + (s.compare ? 1 : 0)
    case 'annotated':
    case 'gallery':
      return s.caption ? 1 : 0
    case 'video':
      return 1
    case 'outcome':
      return s.image ? 1 : 0
    default:
      return 0
  }
}

/** Hands out figure numbers in order from `start`. A fresh one per render, so double renders don't skip numbers. */
const counter = (start: number) => {
  let i = start
  return () => String(i++).padStart(2, '0')
}

/* Sections --------------------------------------------------------------------------------------------------------- */

function Block({ s, slug, n, fig }: { s: Section; slug: string; n: string; fig: () => string }) {
  switch (s.kind) {
    case 'overview':
      return <Overview s={s} slug={slug} n={n} fig={fig} />
    case 'statement':
      return <Statement s={s} slug={slug} n={n} fig={fig} />
    case 'priorities':
      return <Priorities s={s} n={n} />
    case 'research':
      return <Research s={s} n={n} />
    case 'table':
      return <Table s={s} n={n} />
    case 'personas':
      return <Personas s={s} slug={slug} n={n} />
    case 'process':
      return <Process s={s} slug={slug} n={n} fig={fig} />
    case 'journey':
      return <Journey s={s} slug={slug} n={n} />
    case 'annotated':
      return <Annotated s={s} slug={slug} n={n} fig={fig} />
    case 'gallery':
      return <Gallery s={s} slug={slug} n={n} fig={fig} />
    case 'system':
      return <System s={s} slug={slug} n={n} />
    case 'video':
      return <Film s={s} slug={slug} n={n} fig={fig} />
    case 'outcome':
      return <Outcome s={s} slug={slug} n={n} fig={fig} />
  }
}

type P<K extends Section['kind']> = { s: Extract<Section, { kind: K }>; slug: string; n: string; fig: () => string }

/** Section heading row: label and title on the left, an intro paragraph on the right. */
function Head({ n, label, title, intro, light = false, id }: { n: string; label: string; title: string; intro?: string; light?: boolean; id: string }) {
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-8">
      <div className="lg:col-span-7">
        <Reveal>
          <Label n={n} light={light}>
            {label}
          </Label>
        </Reveal>
        <Reveal className="mt-10 md:mt-14">
          <h2 id={id} className={`${h2} max-w-[15ch]`}>
            <Rich text={title} />
          </h2>
        </Reveal>
      </div>
      {intro && (
        <Reveal as="p" delay={150} className={`${light ? 'text-[17px] leading-[1.65] text-white/80 md:text-[18px]' : body} lg:col-span-4 lg:col-start-9 lg:self-end`}>
          {intro}
        </Reveal>
      )}
    </div>
  )
}

function Overview({ s, slug, n, fig }: P<'overview'>) {
  const id = `cs-${n}`
  const pos = [
    'absolute top-[10%] right-[8%] w-[42%] sm:w-[30%] lg:top-[8%] lg:right-[10%] lg:w-[22%]',
    'absolute top-[24%] left-[8%] w-[40%] sm:left-[14%] sm:w-[28%] lg:top-[16%] lg:left-[38%] lg:w-[20%]',
    'absolute top-[40%] left-[4%] hidden w-[24%] lg:block lg:top-[26%] lg:left-[10%] lg:w-[17%]',
  ]
  return (
    <section aria-labelledby={id} className="bg-surface">
      <div className={`${wrap} grid gap-y-10 pt-24 pb-16 md:pt-32 lg:grid-cols-12 lg:gap-x-8 lg:pt-40 lg:pb-24`}>
        <Reveal className="lg:col-span-12">
          <Label n={n}>{s.label}</Label>
        </Reveal>
        <div className="lg:col-span-7">
          <Reveal>
            <h2 id={id} className={`${h2} max-w-[14ch]`}>
              <Rich text={s.title} />
            </h2>
          </Reveal>
          {s.body.map((p, i) => (
            <Reveal as="p" key={i} delay={120 + i * 60} className={`${body} mt-8 max-w-[36rem]`}>
              {p}
            </Reveal>
          ))}
        </div>
        <Reveal as="dl" delay={200} className="self-end border-t border-[var(--ink)] lg:col-span-4 lg:col-start-9">
          {s.facts.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-[var(--ink-15)] py-3.5">
              <dt className="pt-0.5 font-mono text-[10.5px] tracking-[0.16em] text-[var(--ink-60)] uppercase">{k}</dt>
              <dd className="text-[15px] leading-[1.45]">{v}</dd>
            </div>
          ))}
        </Reveal>
      </div>
      {s.visual && (
        <figure className={`${wrap} pb-24 md:pb-32 lg:pb-40`}>
          <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[4/3] lg:aspect-[16/9]" style={{ background: s.visual.bg ?? 'var(--tint)' }}>
            {s.visual.screens.slice(0, 3).map((p, i) => (
              <Reveal key={p.name} delay={i * 150} className={pos[i]}>
                <Img slug={slug} pic={p} sizes="(min-width: 1024px) 320px, 42vw" className={device} />
              </Reveal>
            ))}
          </div>
          <Caption fig={fig()} className="mt-4">
            {s.visual.caption}
          </Caption>
        </figure>
      )}
    </section>
  )
}

function Statement({ s, slug, n, fig }: P<'statement'>) {
  const id = `cs-${n}`
  const imgs = s.images ?? []
  const pos = ['absolute top-0 left-0 w-full sm:w-[66%]', 'absolute top-[40%] right-0 w-[54%] sm:top-[8%] sm:w-[36%]', 'absolute bottom-0 left-[6%] w-[58%] sm:right-[14%] sm:left-auto sm:w-[42%]']
  return (
    <section aria-labelledby={id} className="bg-[var(--deep)] text-white">
      <div className={pad}>
        <Reveal>
          <Label n={n} light>
            {s.label}
          </Label>
        </Reveal>
        <h2 id={id} className="mt-10 text-[clamp(3rem,8.2vw,8.5rem)] leading-[0.9] font-semibold tracking-[-0.05em] md:mt-14">
          <Reveal as="span" className="block">
            {s.lines[0]}
          </Reveal>
          <Reveal as="span" delay={160} className="block text-[var(--accent)] lg:pl-[14%]">
            {s.lines[1]}
          </Reveal>
        </h2>
        <div className="mt-14 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-x-8">
          <div className={imgs.length ? 'lg:col-span-4 lg:pt-8' : 'lg:col-span-6'}>
            <Reveal as="p" className="text-[18px] leading-[1.6] text-white/85 md:text-[20px]">
              {s.body}
            </Reveal>
            {s.points && (
              <ol className="mt-10">
                {s.points.map((p, i) => (
                  <Reveal as="li" key={p.title} delay={i * 90} className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-t border-white/20 py-5">
                    <span className="font-mono text-[12px] text-[var(--accent)]">0{i + 1}</span>
                    <div>
                      <h3 className="text-[17px] leading-[1.3] font-semibold">{p.title}</h3>
                      <p className="mt-1.5 text-[15px] leading-[1.55] text-white/70">{p.text}</p>
                    </div>
                  </Reveal>
                ))}
              </ol>
            )}
          </div>
          {imgs.length > 0 && (
            <figure className="lg:col-span-8">
              <div className="relative aspect-[4/5] sm:aspect-[3/2]">
                {imgs.slice(0, 3).map((p, i) => (
                  <Reveal key={p.name} variant="clip" delay={i * 200} className={pos[i]}>
                    <Img slug={slug} pic={p} sizes="(min-width: 1024px) 560px, 100vw" className="block aspect-[3/2] h-auto w-full object-cover" />
                  </Reveal>
                ))}
              </div>
              {s.caption && (
                <Caption fig={fig()} light className="mt-5">
                  {s.caption}
                </Caption>
              )}
            </figure>
          )}
        </div>
        {s.closing && (
          <Reveal as="p" className="mt-20 max-w-[50rem] text-[clamp(1.5rem,2.6vw,2.5rem)] leading-[1.22] font-medium tracking-[-0.02em] lg:mt-32 lg:ml-[33.33%]">
            {s.closing.split(/(\*[^*]+\*)/).map((part, i) =>
              part.startsWith('*') ? (
                <span key={i} className="text-[var(--accent)]">
                  {part.slice(1, -1)}
                </span>
              ) : (
                <span key={i}>{part}</span>
              ),
            )}
          </Reveal>
        )}
      </div>
    </section>
  )
}

function Priorities({ s, n }: Omit<P<'priorities'>, 'slug' | 'fig'>) {
  const id = `cs-${n}`
  return (
    <section aria-labelledby={id} className={tones[s.tone ?? 'soft']}>
      <div className={pad}>
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
            <Reveal>
              <Label n={n}>{s.label}</Label>
            </Reveal>
            <Reveal className="mt-10 md:mt-14">
              <h2 id={id} className={`${h2} max-w-[14ch] text-[clamp(2.4rem,4.6vw,4.5rem)]`}>
                <Rich text={s.title} />
              </h2>
            </Reveal>
            {s.intro && (
              <Reveal as="p" delay={120} className={`${body} mt-8 max-w-[30rem]`}>
                {s.intro}
              </Reveal>
            )}
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ol>
              {s.items.map((it, i) => (
                <Reveal as="li" key={it.title} delay={i * 110} className="grid grid-cols-[4.5rem_1fr] gap-x-4 border-t border-[var(--ink-30)] py-8 md:grid-cols-[7rem_1fr] md:py-10">
                  <span aria-hidden className="font-display text-[44px] leading-[0.9] text-[var(--accent-text)] md:text-[64px]">
                    0{i + 1}
                  </span>
                  <div>
                    <h3 className={h3}>{it.title}</h3>
                    <p className={`${body} mt-3 max-w-[32rem]`}>{it.text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
            {s.note && <p className="border-t border-[var(--ink-30)] pt-5 text-[13px] leading-[1.5] text-[var(--ink-60)]">{s.note}</p>}
          </div>
        </div>
      </div>
    </section>
  )
}

function Research({ s, n }: Omit<P<'research'>, 'slug' | 'fig'>) {
  const id = `cs-${n}`
  return (
    <section aria-labelledby={id} className="bg-surface">
      <div className={pad}>
        <Head n={n} label={s.label} title={s.title} intro={s.body} id={id} />
        <ol className="mt-16 grid gap-x-12 gap-y-12 md:grid-cols-2 lg:mt-24 lg:gap-x-16">
          {s.questions.map((q, i) => {
            const top = Math.max(...q.results.map((r) => r[1]))
            return (
              <Reveal as="li" key={q.q} delay={(i % 2) * 100} className="border-t border-[var(--ink)] pt-5">
                <p className="flex gap-4">
                  <span className="font-mono text-[12px] leading-[1.9] text-[var(--ink-60)]">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-[18px] leading-[1.35] font-semibold tracking-[-0.01em] md:text-[19px]">{q.q}</span>
                </p>
                <ul className="mt-5 space-y-2.5 pl-9">
                  {q.results.map(([label, v]) => (
                    <li key={label}>
                      <div className="flex items-baseline justify-between gap-4 text-[14px]">
                        <span className={v === top ? 'font-semibold' : 'text-[var(--ink-80)]'}>{label}</span>
                        <span className="font-mono text-[13px] tabular-nums">{v}%</span>
                      </div>
                      <div className="mt-1.5 h-[6px] overflow-hidden rounded-full bg-[var(--ink-15)]">
                        <div className="h-full rounded-full" style={{ width: `${v}%`, background: v === top ? 'var(--accent)' : 'var(--ink-30)' }} />
                      </div>
                    </li>
                  ))}
                </ul>
                {q.note && <p className="mt-3 pl-9 text-[13px] leading-[1.5] text-[var(--ink-60)]">{q.note}</p>}
              </Reveal>
            )
          })}
        </ol>
        {s.note && <p className="mt-14 border-t border-[var(--ink-15)] pt-5 text-[13px] leading-[1.5] text-[var(--ink-60)]">{s.note}</p>}
        {(s.asked || s.insights) && (
          <div className="mt-20 grid gap-12 lg:mt-28 lg:grid-cols-12 lg:gap-x-8">
            {s.asked && (
              <Reveal className="lg:col-span-5">
                <p className={`${eyebrow} text-[var(--ink)]`}>Interviews</p>
                <p className={`${body} mt-5`}>{s.asked.intro}</p>
                <ol className="mt-6">
                  {s.asked.list.map((q, i) => (
                    <li key={q} className="grid grid-cols-[2rem_1fr] border-t border-[var(--ink-15)] py-3 text-[15px] leading-[1.5] text-[var(--ink-80)]">
                      <span className="font-mono text-[11px] leading-[1.9] text-[var(--ink-60)]">{String(i + 1).padStart(2, '0')}</span>
                      {q}
                    </li>
                  ))}
                </ol>
              </Reveal>
            )}
            {s.insights && (
              <Reveal delay={120} className={`bg-[var(--deep)] p-6 text-white sm:p-10 ${s.asked ? 'lg:col-span-6 lg:col-start-7' : 'lg:col-span-12'}`}>
                <p className={`${eyebrow} text-white/70`}>Key insights</p>
                <ul className="mt-6">
                  {s.insights.map((t) => (
                    <li key={t} className="border-t border-white/15 py-4 text-[17px] leading-[1.5] first:border-t-0 first:pt-0 md:text-[18px]">
                      {t}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

function Table({ s, n }: Omit<P<'table'>, 'slug' | 'fig'>) {
  const id = `cs-${n}`
  return (
    <section aria-labelledby={id} className={tones[s.tone ?? 'soft']}>
      <div className={pad}>
        <Head n={n} label={s.label} title={s.title} intro={s.body} id={id} />
        <Reveal className="mt-16 overflow-x-auto lg:mt-24">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr>
                <th className="border-b border-[var(--ink)] py-3 pr-4 text-[13px] font-semibold" />
                {s.columns.map((c) => (
                  <th key={c} scope="col" className={`${eyebrow} border-b border-[var(--ink)] px-2 py-3 text-center text-[10px] leading-[1.4] font-normal text-[var(--ink-60)]`}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.rows.map((r) => (
                <tr key={r.name}>
                  <th scope="row" className="border-b border-[var(--ink-15)] py-4 pr-4 text-[16px] font-semibold">
                    {r.name}
                  </th>
                  {r.cells.map((c, i) => (
                    <td key={i} className="border-b border-[var(--ink-15)] px-2 py-4 text-center">
                      {typeof c === 'boolean' ? (
                        c ? (
                          <span className="inline-grid size-6 place-items-center rounded-full bg-[var(--accent)] text-[var(--on-accent)]" aria-label="Yes">
                            <svg viewBox="0 0 24 24" aria-hidden className="size-3.5 fill-none stroke-current stroke-[3]">
                              <path d="m5 12 5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </span>
                        ) : (
                          <span className="inline-block h-px w-4 bg-[var(--ink-30)] align-middle" aria-label="No" />
                        )
                      ) : (
                        <span className="text-[14px]">{c}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
        {s.note && <p className="mt-8 text-[13px] leading-[1.5] text-[var(--ink-60)]">{s.note}</p>}
      </div>
    </section>
  )
}

function Personas({ s, slug, n }: Omit<P<'personas'>, 'fig'>) {
  const id = `cs-${n}`
  return (
    <section aria-labelledby={id} className="bg-[var(--tint)]">
      <div className={pad}>
        <Head n={n} label={s.label} title={s.title} intro={s.body} id={id} />
        <div className="mt-16 grid gap-16 lg:mt-24 lg:grid-cols-2 lg:gap-x-10">
          {s.personas.map((p, i) => (
            <Reveal key={p.name} delay={i * 140} className="grid gap-6 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:gap-8">
              {p.image && <Img slug={slug} pic={p.image} sizes="(min-width: 1024px) 260px, 40vw" className="block aspect-[4/5] h-auto w-full object-cover object-top" />}
              <div className={p.image ? '' : 'sm:col-span-2'}>
                <p className={`${eyebrow} text-[var(--ink-60)]`}>Persona 0{i + 1}</p>
                <h3 className="mt-3 text-[clamp(1.75rem,2.6vw,2.25rem)] leading-[1.05] font-semibold tracking-[-0.03em]">{p.name}</h3>
                <p className="mt-1.5 text-[15px] text-[var(--ink-60)]">{p.meta}</p>
                <p className="mt-5 text-[15px] leading-[1.6] text-[var(--ink-80)]">{p.background}</p>
              </div>
              <div className="grid gap-6 sm:col-span-2 sm:grid-cols-2">
                {(
                  [
                    ['Goals', p.goals],
                    ['Pain points', p.pains],
                  ] as const
                ).map(([t, list]) => (
                  <div key={t} className="border-t border-[var(--ink-30)] pt-4">
                    <p className={`${eyebrow} text-[10px]`}>{t}</p>
                    <ul className="mt-3 space-y-2">
                      {list.map((x) => (
                        <li key={x} className="text-[14px] leading-[1.55] text-[var(--ink-80)]">
                          {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Reveal>
          ))}
        </div>

        {s.empathy && (
          <Reveal className="mt-20 lg:mt-28">
            <p className={`${eyebrow} text-[var(--ink)]`}>Empathy map</p>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr>
                    <th className="w-[16%] border-b border-[var(--ink)] py-3" />
                    {s.empathy.names.map((nm) => (
                      <th key={nm} className="border-b border-[var(--ink)] py-3 pr-6 text-[15px] font-semibold">
                        {nm}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {s.empathy.rows.map((r) => (
                    <tr key={r.label} className="align-top">
                      <th scope="row" className={`${eyebrow} border-b border-[var(--ink-15)] py-4 pr-4 text-[10px] font-normal text-[var(--ink-60)]`}>
                        {r.label}
                      </th>
                      {r.cells.map((c, i) => (
                        <td key={i} className="border-b border-[var(--ink-15)] py-4 pr-6">
                          <ul className="space-y-1.5">
                            {c.map((x) => (
                              <li key={x} className="text-[14px] leading-[1.5] text-[var(--ink-80)]">
                                {x}
                              </li>
                            ))}
                          </ul>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        )}
        {s.note && <p className="mt-10 text-[13px] leading-[1.5] text-[var(--ink-60)]">{s.note}</p>}
      </div>
    </section>
  )
}

function Process({ s, slug, n, fig }: P<'process'>) {
  const id = `cs-${n}`
  const span = { wide: 'lg:col-span-8', half: 'lg:col-span-6', narrow: 'lg:col-span-4' }
  return (
    <section aria-labelledby={id} className="bg-[var(--soft)]">
      <div className={pad}>
        <Head n={n} label={s.label} title={s.title} intro={s.body} id={id} />
        {s.steps && (
          <ol className="mt-16 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
            {s.steps.map((st, i) => (
              <Reveal as="li" key={st.title} delay={i * 90} className="border-t border-[var(--ink-30)] pt-5">
                <p className="flex items-center gap-3">
                  <span className="grid size-6 place-items-center rounded-full bg-[var(--ink)] text-[11px] font-semibold text-white">{i + 1}</span>
                  <span className="text-[17px] font-semibold tracking-[-0.01em]">{st.title}</span>
                </p>
                <p className="mt-3 text-[15px] leading-[1.55] text-[var(--ink-80)]">{st.text}</p>
              </Reveal>
            ))}
          </ol>
        )}
        {s.figures.length > 0 && (
          <div className="mt-16 grid gap-x-8 gap-y-14 lg:mt-24 lg:grid-cols-12">
            {s.figures.map((f, i) => (
              <Reveal as="figure" key={f.image.name} delay={(i % 2) * 120} className={`${span[f.span ?? 'half']} ${f.device ? 'mx-auto w-[min(70vw,320px)] lg:w-auto' : ''}`}>
                <Img slug={slug} pic={f.image} sizes="(min-width: 1024px) 760px, 100vw" className={f.device ? device : 'block h-auto w-full bg-white ring-1 ring-[var(--ink-15)]'} />
                <Caption fig={fig()} className="mt-4">
                  {f.caption}
                </Caption>
              </Reveal>
            ))}
          </div>
        )}
        {s.compare && (
          <figure className="mt-20 lg:mt-28">
            <div className="mx-auto grid max-w-[760px] grid-cols-2 items-end gap-6 sm:gap-12">
              <Reveal>
                <p className={`${eyebrow} mb-4 text-[10px] text-[var(--ink-60)]`}>{s.compare.labels?.[0] ?? 'Wireframe'}</p>
                <Img slug={slug} pic={s.compare.before} sizes="(min-width: 1024px) 340px, 44vw" className={s.compare.device ? device : 'block h-auto w-full rounded-[18px] bg-white ring-1 ring-[var(--ink-15)]'} />
              </Reveal>
              <Reveal delay={160}>
                <p className={`${eyebrow} mb-4 text-[10px] text-[var(--ink-60)]`}>{s.compare.labels?.[1] ?? 'Final design'}</p>
                <Img slug={slug} pic={s.compare.after} sizes="(min-width: 1024px) 340px, 44vw" className={device} />
              </Reveal>
            </div>
            <Caption fig={fig()} className="mx-auto mt-6 max-w-[760px]">
              {s.compare.caption}
            </Caption>
          </figure>
        )}
      </div>
    </section>
  )
}

function Journey({ s, slug, n }: Omit<P<'journey'>, 'fig'>) {
  const id = `cs-${n}`
  const tints = s.tints ?? ['var(--soft)']
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLLIElement | null)[]>([])
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step))
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])
  return (
    <section aria-labelledby={id} className="cs-bg overflow-hidden" style={{ backgroundColor: tints[active % tints.length] }}>
      <div className={`${wrap} pt-24 md:pt-32 lg:pt-40`}>
        <Head n={n} label={s.label} title={s.title} intro={s.body} id={id} />
      </div>
      <ol className={`${wrap} pt-10 pb-20 md:pb-28 lg:pt-14 lg:pb-32`}>
        {s.steps.map((st, i) => {
          const flip = i % 2 === 1
          return (
            <li
              key={st.title}
              ref={(el) => {
                refs.current[i] = el
              }}
              data-step={i}
              className="grid items-center gap-y-12 py-14 md:py-20 lg:min-h-[86svh] lg:grid-cols-12 lg:gap-x-8"
            >
              <Reveal className={`lg:col-span-5 ${flip ? 'lg:order-2 lg:col-start-8' : ''}`}>
                <p className={`${eyebrow} flex items-center gap-4 text-[var(--ink-60)]`}>
                  <span className="grid size-8 place-items-center rounded-full bg-[var(--accent)] font-sans text-[13px] font-semibold tracking-normal text-[var(--on-accent)]">{i + 1}</span>
                  {st.eyebrow}
                </p>
                <h3 className="mt-8 text-[clamp(2.1rem,4vw,3.6rem)] leading-[0.98] font-semibold tracking-[-0.04em]">{st.title}</h3>
                <p className={`${body} mt-6 max-w-[30rem]`}>{st.text}</p>
                {st.notes && (
                  <ul className="mt-8 grid gap-x-6 sm:grid-cols-2">
                    {st.notes.map((nt) => (
                      <li key={nt.title} className="border-t border-[var(--ink-30)] py-3.5">
                        <p className="text-[15px] font-semibold">{nt.title}</p>
                        <p className="mt-1 text-[14px] leading-[1.5] text-[var(--ink-80)]">{nt.text}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </Reveal>
              <figure className={`relative mx-auto ${st.screens.length > 1 ? 'w-[min(88vw,520px)]' : 'w-[min(66vw,330px)]'} ${flip ? 'lg:order-1 lg:col-span-6 lg:col-start-1' : 'lg:col-span-6 lg:col-start-7'} lg:w-full`}>
                {st.screens.length > 1 ? (
                  <div className="grid grid-cols-2 items-start gap-[6%] lg:mx-auto lg:w-[min(100%,calc((100svh-120px)*0.98))]">
                    {st.screens.slice(0, 2).map((p, k) => (
                      <Reveal key={p.name} delay={120 + k * 160} className={k === 1 ? 'mt-[18%]' : ''}>
                        <Img slug={slug} pic={p} sizes="(min-width: 1024px) 300px, 42vw" className={device} />
                      </Reveal>
                    ))}
                  </div>
                ) : (
                  <Reveal delay={120} className="mx-auto lg:w-[min(64%,calc((100svh-120px)*0.49))]">
                    <Img slug={slug} pic={st.screens[0]} sizes="(min-width: 1024px) 380px, 66vw" className={device} />
                  </Reveal>
                )}
              </figure>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function Marks({ marks }: { marks: Mark[] }) {
  return (
    <ol className="grid gap-x-6 sm:grid-cols-2">
      {marks.map((m, i) => (
        <li key={m.title} className="border-t border-[var(--ink-15)] py-3.5">
          <p className="flex items-center gap-2.5 text-[15px] font-semibold">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[var(--ink)] text-[11px] text-white">{i + 1}</span>
            {m.title}
          </p>
          <p className="mt-1.5 text-[14px] leading-[1.5] text-[var(--ink-80)]">{m.text}</p>
        </li>
      ))}
    </ol>
  )
}

function Annotated({ s, slug, n, fig }: P<'annotated'>) {
  const id = `cs-${n}`
  return (
    <section aria-labelledby={id} className={tones[s.tone ?? 'white']}>
      <div className={`${wrap} grid gap-y-14 py-24 md:py-32 lg:grid-cols-12 lg:gap-x-8 lg:py-40`}>
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <Reveal>
            <Label n={n}>{s.label}</Label>
          </Reveal>
          <Reveal className="mt-10 md:mt-14">
            <h2 id={id} className={`${h2} max-w-[13ch] text-[clamp(2.4rem,4.8vw,4.5rem)]`}>
              <Rich text={s.title} />
            </h2>
          </Reveal>
          <Reveal as="p" delay={120} className={`${body} mt-8 max-w-[34rem]`}>
            {s.body}
          </Reveal>
          <div className="mt-10">
            <Marks marks={s.marks} />
          </div>
        </div>
        <figure className="lg:col-span-6 lg:col-start-7">
          <div className={`grid items-start gap-[6%] ${s.side?.length ? 'grid-cols-[1.15fr_1fr]' : 'mx-auto w-[min(76vw,380px)]'}`}>
            <Reveal className="relative">
              <Img slug={slug} pic={s.image} sizes="(min-width: 1024px) 380px, 60vw" className={device} />
              {s.marks.map((m, i) => (
                <Dot key={m.title} n={i + 1} x={m.x} y={m.y} delay={300 + i * 90} />
              ))}
            </Reveal>
            {s.side && (
              <div className="mt-[28%] grid gap-8">
                {s.side.map((p, i) => (
                  <Reveal key={p.name} delay={200 + i * 140}>
                    <Img slug={slug} pic={p} sizes="(min-width: 1024px) 320px, 40vw" className={device} />
                  </Reveal>
                ))}
              </div>
            )}
          </div>
          {s.caption && (
            <Caption fig={fig()} className="mt-8">
              {s.caption}
            </Caption>
          )}
        </figure>
      </div>
    </section>
  )
}

function Gallery({ s, slug, n, fig }: P<'gallery'>) {
  const id = `cs-${n}`
  const deep = s.tone === 'deep'
  return (
    <section aria-labelledby={id} className={`${tones[s.tone ?? 'soft']} overflow-hidden`}>
      <div className={pad}>
        <Head n={n} label={s.label} title={s.title} intro={s.body} light={deep} id={id} />
        {s.layout === 'phones' ? (
          <figure className="mt-16 lg:mt-24">
            <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-4 md:gap-8 md:overflow-visible md:px-0 lg:grid-cols-6">
              {s.images.map((p, i) => (
                <Reveal as="li" key={p.name} delay={(i % 6) * 70} className={`w-[56%] shrink-0 snap-start sm:w-[34%] md:w-auto ${i % 2 ? 'md:mt-[22%]' : ''}`}>
                  <Img slug={slug} pic={p} sizes="(min-width: 1024px) 200px, (min-width: 768px) 24vw, 56vw" className={device} />
                </Reveal>
              ))}
            </ul>
            {s.caption && (
              <Caption fig={fig()} light={deep} className="mt-8">
                {s.caption}
              </Caption>
            )}
          </figure>
        ) : (
          <figure className="mt-16 lg:mt-24">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
              {s.images.map((p, i) => (
                <Reveal key={p.name} variant="clip" delay={(i % 3) * 120} className={['lg:col-span-7', 'lg:col-span-5 lg:mt-[18%]', 'lg:col-span-5', 'lg:col-span-7 lg:mt-[-10%]'][i % 4]}>
                  <Img slug={slug} pic={p} sizes="(min-width: 1024px) 700px, 100vw" className="block h-auto w-full" />
                </Reveal>
              ))}
            </div>
            {s.caption && (
              <Caption fig={fig()} light={deep} className="mt-8">
                {s.caption}
              </Caption>
            )}
          </figure>
        )}
      </div>
    </section>
  )
}

/** Loads a project's typeface from Google Fonts for its specimen, once, unless the page already has it. */
function useSpecimenFont(family?: string) {
  useEffect(() => {
    if (!family) return
    const href = `https://fonts.googleapis.com/css2?family=${family.trim().replace(/ /g, '+')}:wght@400&display=swap`
    if ([...document.querySelectorAll('link[rel="stylesheet"]')].some((l) => (l as HTMLLinkElement).href.includes(`family=${family.trim().replace(/ /g, '+')}`))) return
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href })
    document.head.appendChild(link)
  }, [family])
}

function System({ s, slug, n }: Omit<P<'system'>, 'fig'>) {
  const id = `cs-${n}`
  useSpecimenFont(s.type?.stack ? s.type.family : undefined)
  return (
    <section aria-labelledby={id}>
      <div className="bg-[var(--accent)] text-[var(--on-accent)]">
        <div className={pad}>
          <Reveal>
            <p className="flex items-center gap-3 font-mono text-[11px] leading-none tracking-[0.2em] uppercase opacity-80">
              <span>{n}</span>
              <span aria-hidden className="h-px w-8 bg-current opacity-50" />
              <span>{s.label}</span>
            </p>
          </Reveal>
          <Reveal className="mt-10 md:mt-14">
            <h2 id={id} className="max-w-[13ch] text-[clamp(3rem,7.6vw,7.5rem)] leading-[0.9] font-semibold tracking-[-0.05em]">
              {s.title.split(/(\*[^*]+\*)/).map((part, i) => (part.startsWith('*') ? <span key={i} className="text-[var(--deep)]">{part.slice(1, -1)}</span> : <span key={i}>{part}</span>))}
            </h2>
          </Reveal>
          <Reveal as="p" delay={150} className="mt-10 max-w-[36rem] text-[18px] leading-[1.6] opacity-90 md:text-[20px] lg:ml-[50%]">
            {s.body}
          </Reveal>
          <div className="mt-20 lg:mt-28">
            <h3 className={`${eyebrow}`}>A — Colour</h3>
            <ul className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:flex lg:h-[360px]">
              {s.colours.map((c, i) => {
                const dark = luminance(c.hex) < 0.45
                return (
                  <Reveal
                    as="li"
                    key={c.hex}
                    delay={i * 70}
                    className={`flex min-h-[160px] flex-col justify-between p-4 outline outline-1 -outline-offset-1 outline-white/45 ${i === 0 ? 'col-span-2 sm:col-span-3 lg:flex-[1.7]' : 'lg:flex-1'}`}
                    style={{ background: c.hex, color: dark ? '#fff' : '#111' }}
                  >
                    <span className="text-[15px] leading-[1.2] font-semibold">{c.name}</span>
                    <span>
                      <span className="block font-mono text-[12px] tracking-[0.06em]">{c.hex}</span>
                      <span className="mt-1 block text-[13px] leading-[1.35] opacity-80">{c.role}</span>
                    </span>
                  </Reveal>
                )
              })}
            </ul>
            {s.colourNote && <p className="mt-4 text-[13px] leading-[1.5] opacity-85">{s.colourNote}</p>}
          </div>
        </div>
      </div>
      <div className="bg-[var(--soft)]">
        <div className={`${wrap} grid gap-y-16 py-24 md:py-32 lg:grid-cols-12 lg:gap-x-8 lg:py-40`}>
          {s.logo && (
            <div className="grid items-center gap-10 lg:col-span-12 lg:grid-cols-12 lg:gap-x-8">
              <Reveal className="grid aspect-[4/3] place-items-center bg-white lg:col-span-7">
                <Img slug={slug} pic={s.logo.image} sizes="(min-width: 1024px) 420px, 70vw" className="block h-auto w-[52%]" />
              </Reveal>
              <div className="lg:col-span-4 lg:col-start-9">
                <h3 className={`${eyebrow} text-[var(--ink)]`}>B — Logo</h3>
                <p className={`${body} mt-5`}>{s.logo.text}</p>
              </div>
            </div>
          )}
          {s.type && (
          <div className="lg:col-span-5">
            <h3 className={`${eyebrow} text-[var(--ink)]`}>{s.logo ? 'C' : 'B'} — Typography</h3>
            <p className={`mt-8 text-[clamp(3rem,6vw,5.5rem)] leading-[0.95] tracking-[-0.03em] ${s.type.stack ? 'font-normal' : 'font-semibold'}`} style={s.type.stack ? { fontFamily: s.type.stack } : undefined}>
              {s.type.family}
            </p>
            <p className={`${body} mt-6 max-w-[30rem]`}>{s.type.text}</p>
          </div>
          )}
          {s.applications && (
            <div className="lg:col-span-12">
              <h3 className={`${eyebrow} text-[var(--ink)]`}>{String.fromCharCode(66 + (s.logo ? 1 : 0) + (s.type ? 1 : 0))} — In use</h3>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                {s.applications.map((a, i) => (
                  <Reveal as="figure" key={a.image.name} variant="clip" delay={i * 120} className={i === 1 ? 'lg:mt-[16%]' : ''}>
                    <Img slug={slug} pic={a.image} sizes="(min-width: 1024px) 440px, 100vw" className="block aspect-[4/5] h-auto w-full object-cover" />
                    <figcaption className={`${eyebrow} mt-3 text-[10px] text-[var(--ink-60)]`}>{a.label}</figcaption>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function luminance(hex: string) {
  const v = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function Film({ s, slug, n, fig }: P<'video'>) {
  const id = `cs-${n}`
  const ref = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  return (
    <section aria-labelledby={id} className="bg-[var(--deep)] text-white" data-asset={s.asset} data-video={s.video?.src ? 'ready' : 'VIDEO_PENDING'}>
      <div className={pad}>
        <Head n={n} label={s.label} title={s.title} intro={s.body} light id={id} />
        <Reveal as="figure" delay={100} className="mt-14 lg:mt-20">
          <div className="relative aspect-video overflow-hidden bg-black">
            {s.video?.src && embedOf(s.video.src) ? (
              // A YouTube or Vimeo film, added from the admin: the platform's own player.
              <iframe
                src={embedOf(s.video.src)!.embed}
                title={s.video.label || s.title}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="absolute inset-0 size-full border-0"
              />
            ) : s.video?.src ? (
              <>
                <video
                  ref={ref}
                  className="absolute inset-0 size-full"
                  poster={s.video.poster}
                  preload="none"
                  playsInline
                  controls={started}
                  onPlay={() => setStarted(true)}
                  aria-label={s.video.label}
                >
                  <source src={s.video.src} type="video/mp4" />
                </video>
                {!started && (
                  <button
                    type="button"
                    onClick={() => {
                      setStarted(true)
                      void ref.current?.play()
                    }}
                    className="group absolute inset-0 flex cursor-pointer items-end justify-start bg-gradient-to-t from-black/55 via-transparent to-transparent p-5 focus-visible:outline-none sm:p-8"
                  >
                    <span className="flex items-center gap-4 rounded-full bg-white py-2 pr-6 pl-2 text-[var(--ink)] transition-transform duration-200 group-hover:-translate-y-0.5">
                      <span aria-hidden className="grid size-11 place-items-center rounded-full bg-[var(--accent)]">
                        <svg viewBox="0 0 24 24" className="ml-0.5 size-4 fill-white">
                          <path d="M7 4.5v15l13-7.5z" />
                        </svg>
                      </span>
                      <span className="text-[15px] font-semibold">Play the film</span>
                      {s.video.duration && <span className="font-mono text-[12px] opacity-60">{s.video.duration}</span>}
                    </span>
                  </button>
                )}
              </>
            ) : (
              // VIDEO_PENDING: the film has not been supplied yet. Set `video` in the case study data to replace this frame.
              <div className="absolute inset-0 grid place-items-center">
                {s.still && <Img slug={slug} pic={s.still} sizes="(min-width: 1024px) 1240px, 100vw" className="absolute inset-0 size-full object-cover opacity-35" />}
                <div className="relative flex flex-col items-center gap-4 text-center">
                  <span aria-hidden className="grid size-14 place-items-center rounded-full border border-white/40">
                    <svg viewBox="0 0 24 24" className="ml-0.5 size-5 fill-white/80">
                      <path d="M7 4.5v15l13-7.5z" />
                    </svg>
                  </span>
                  <span className="font-mono text-[11px] tracking-[0.2em] text-white/70 uppercase">Film coming soon</span>
                </div>
              </div>
            )}
          </div>
          <Caption fig={fig()} light className="mt-5">
            {s.video?.src ? s.video.label : 'The product film for this case study is in production.'}
          </Caption>
        </Reveal>
      </div>
    </section>
  )
}

function Outcome({ s, slug, n, fig }: P<'outcome'>) {
  const id = `cs-${n}`
  return (
    <section aria-labelledby={id} className="bg-surface">
      <div className={pad}>
        <Head n={n} label={s.label} title={s.title} intro={s.body} id={id} />
        {s.image && (
          <Reveal as="figure" variant="clip" className="mt-16 lg:mt-24">
            <Img slug={slug} pic={s.image} sizes="(min-width: 1024px) 1240px, 100vw" className="block h-auto w-full" />
            <Caption fig={fig()} className="mt-4">
              {s.image.alt}
            </Caption>
          </Reveal>
        )}
        <ol className="mt-20 lg:mt-28">
          {s.items.map((it, i) => (
            <Reveal as="li" key={it.title} delay={i * 100} className="grid gap-x-8 gap-y-3 border-t border-[var(--ink-30)] py-8 md:grid-cols-12 md:py-10">
              <span aria-hidden className="font-display text-[40px] leading-none text-[var(--accent-text)] md:col-span-2 md:text-[56px]">
                0{i + 1}
              </span>
              <h3 className={`${h3} md:col-span-5`}>{it.title}</h3>
              <p className={`${body} md:col-span-5`}>{it.text}</p>
            </Reveal>
          ))}
        </ol>
        {s.note && <p className="border-t border-[var(--ink-30)] pt-5 text-[13px] leading-[1.5] text-[var(--ink-60)]">{s.note}</p>}
        {s.reflection && (
          <Reveal className="mt-20 grid gap-10 bg-[var(--tint)] p-6 sm:p-10 lg:mt-28 lg:grid-cols-12 lg:gap-x-8 lg:p-16">
            <div className="lg:col-span-5">
              <p className={`${eyebrow} text-[var(--ink-60)]`}>Reflection</p>
              <h3 className="mt-5 text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.05] font-semibold tracking-[-0.03em]">{s.reflection.title}</h3>
              <p className={`${body} mt-5`}>{s.reflection.body}</p>
            </div>
            <ul className="lg:col-span-6 lg:col-start-7">
              {s.reflection.list.map((q) => (
                <li key={q} className="border-b border-[var(--ink-30)] py-4 text-[17px] leading-[1.45] first:pt-0 md:text-[19px]">
                  {q}
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  )
}
