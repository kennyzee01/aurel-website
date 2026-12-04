import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Reveal, wrap } from '../CaseStudyKit'
import { RelatedProjects } from '../RelatedProjects'
import { usePageMeta } from '../usePageMeta'
import { Footer } from '../../sections/Footer'
import { Header } from '../../sections/Header'
import { picSrc, type Mark, type Pic, type Section, type StudioCase } from '../../content/studio/types'
import { embedOf } from '../../cms/media'
import { CaseFilm } from '../CaseFilm'
import { ProjectPresentation } from '../ProjectPresentation'
import { MediaView, isEmbed } from '../ProjectMedia'
import { GALLERY_PLAYBACK, playback, type GalleryItem } from '../../content/media'
import { Words } from '../Motion'
import { Button } from '../Button'
import { stageLabel } from '../../content/projects'
import { setBrief } from '../../start/brief'
import { Framed, Laptop, Phone, PhoneCluster, isScreen, type Tilt } from '../Device'
import { Diagram } from './Diagram'
import { LiveScreen } from './LiveScreen'
import { LIVE_MOCKUPS, type LiveMockup } from '../../content/studio/mockups'
import { DIAGRAMS } from '../../content/studio/diagrams'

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
function Rich({ text, light = false }: { text: string; light?: boolean }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/).map((part, i) =>
        part.startsWith('*') ? (
          <span key={i} className={light ? 'text-[var(--accent-on-dark)]' : 'text-[var(--accent-text)]'}>
            {part.slice(1, -1)}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  )
}

/** `sizes` for a picture cropped to fill a box of the given aspect (object-cover): a wider picture is drawn wider than
 *  the box by its overhang, so the browser should pick a source for that width. */
const coverSizes = (pic: Pic, box: number, lg: number, vw: number, sm?: number) => {
  const f = Math.max(1, pic.w / pic.h / box)
  return `(min-width: 1024px) ${Math.round(lg * f)}px, ${sm ? `(min-width: 640px) ${Math.round(sm * f)}vw, ` : ''}${Math.round(vw * f)}vw`
}

/** Responsive WebP from /assets/studio/<slug>/. */
function Img({ slug, pic, sizes, eager = false, className = '', style, tilt }: { slug: string; pic: Pic; sizes: string; eager?: boolean; className?: string; style?: CSSProperties; tilt?: Tilt }) {
  // Removed in the admin: nothing is shown.
  if (!picSrc(slug, pic)) return null
  // A bare screen given the device look is put in a phone.
  if (className === device && isScreen(pic))
    return (
      <Phone tilt={tilt} style={style} crop={pic.h / pic.w > 2.3}>
        <Img slug={slug} pic={pic} sizes={sizes} eager={eager} className="block h-auto w-full" />
      </Phone>
    )
  const src = (w: number) => `/assets/studio/${slug}/${pic.name}-${w}.webp`
  // A photographic mockup whose screen is drawn live over the photo, at the display's resolution (LiveScreen.tsx).
  const live = !pic.src ? LIVE_MOCKUPS[`${slug}/${pic.name}`] : undefined
  if (live) return <LiveImg slug={slug} pic={pic} live={live} sizes={sizes} eager={eager} className={className} style={style} />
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

function LiveImg({ slug, pic, live, sizes, eager, className, style }: { slug: string; pic: Pic; live: LiveMockup; sizes: string; eager: boolean; className: string; style?: CSSProperties }) {
  const ref = useRef<HTMLImageElement>(null)
  const src = (w: number) => `/assets/studio/${slug}/${pic.name}-${w}.webp`
  return (
    <>
      <img
        ref={ref}
        src={picSrc(slug, pic)}
        srcSet={pic.widths.map((w) => `${src(w)} ${w}w`).join(', ')}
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
      <LiveScreen img={ref} base={`/assets/studio/${slug}/${pic.name}`} spec={live} aspect={pic.w / pic.h} />
    </>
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

const tones = { white: 'bg-surface', soft: 'bg-[var(--soft)]', tint: 'bg-[var(--tint)]', deep: 'bg-[var(--deep)] text-white', accent: 'bg-[var(--accent)] text-white' }
const pad = `${wrap} py-20 md:py-24 lg:py-28`
/** Device renders carry their own frame; this only lifts them off the page. */
const device = 'block h-auto w-full drop-shadow-[0_40px_50px_rgba(0,0,0,0.18)]'

/* ------------------------------------------------------------------------------------------------------------------ */

/** Loads the case study's display typeface from Google Fonts, once per family. */
function useDisplayFont(display: StudioCase['theme']['display']) {
  useEffect(() => {
    if (!display) return
    const id = `cs-font-${display.family.replace(/\s+/g, '-')}`
    if (document.getElementById(id)) return
    const link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    const axis = display.italic ? 'ital,wght@0,400;0,500;0,600;0,700;1,500' : 'wght@400;500;600;700;800'
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(display.family).replace(/%20/g, '+')}:${axis}&display=swap`
    document.head.appendChild(link)
  }, [display])
}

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
    '--accent-on-dark': theme.onDark ?? theme.accent,
    ...(theme.display && {
      '--cs-display': `'${theme.display.family}', var(--font-sans, system-ui), sans-serif`,
      '--cs-weight': theme.display.weight ?? 600,
      '--cs-track': theme.display.tracking ?? '-0.04em',
    }),
  } as CSSProperties
  useDisplayFont(theme.display)

  let n = 0
  const next = () => String(++n).padStart(2, '0')
  // A section added in the admin with nothing in it yet is left out (and takes no number).
  // Films are optional: a film section without a video of its own plays the project's Film (the admin's Film field),
  // and with neither it is left out. A project with a Film but no film section gets one, before the outcome.
  const film = cs.video?.src ? { src: cs.video.src, poster: cs.video.poster ?? '', label: `The ${cs.name} film.` } : undefined
  const story = film && !cs.sections.some((s) => s.kind === 'video') ? withFilmSection(cs.sections, cs.name) : cs.sections
  const sections = story
    .filter((s) => !isEmptyStory(s))
    .map((s) => (s.kind === 'video' && !s.video?.src && film ? { ...s, video: film } : s))
    .filter((s) => s.kind !== 'video' || !!s.video?.src)
  // Figure numbers come from the data, so they stay right however often a section renders.
  const figStarts = sections.reduce<number[]>((acc, _s, i) => [...acc, (acc[i - 1] ?? 1) + (i ? figCount(sections[i - 1]) : 0)], [])
  const gallery = (cs.gallery ?? []).filter((m) => m.src)

  return (
    <>
      <Header />
      {/* Drawn for light: the brand colours keep their light palette in dark mode too (see index.css). */}
      <main data-theme="light" data-cs-font={theme.display ? '' : undefined} className="bg-page text-[var(--ink)]" style={vars}>
        <Hero cs={cs} />
        {cs.presentation?.src && (
          <section aria-label="Project presentation" className="bg-page">
            <Reveal className={`${wrap} py-16 md:py-24`}>
              <ProjectPresentation p={cs.presentation} name={cs.name} />
            </Reveal>
          </section>
        )}
        {sections.map((s, i) => (
          <Block key={i} s={s} slug={cs.slug} n={s.kind === 'showcase' && !s.title && !s.label ? '' : next()} fig={counter(figStarts[i])} />
        ))}
        {gallery.length > 0 && (
          <MediaSection
            s={{ label: 'Gallery', title: `More from *${cs.name}*.`, media: gallery, tone: 'white' }}
            n={next()}
            fig={counter((figStarts[sections.length - 1] ?? 1) + (sections.length ? figCount(sections[sections.length - 1]) : 0))}
          />
        )}
        {(cs.closing.title || cs.closing.body) && (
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
        )}
        {!cs.cta?.hide && <StartSimilar cs={cs} />}
        <RelatedProjects division="studio" currentSlug={cs.slug} />
      </main>
      <Footer subject={`Project enquiry (via the ${cs.meta.title.split(' —')[0]} case study)`} />
    </>
  )
}

/* Hero ------------------------------------------------------------------------------------------------------------- */

/** How the page opens, as the project's art direction chooses (`hero.layout`). */
function Hero({ cs }: { cs: StudioCase }) {
  if (cs.hero.layout === 'stage') return <StageHero cs={cs} />
  if (cs.hero.layout === 'scene' && picSrc(cs.slug, cs.hero.backdrop) && cs.hero.screens?.length) return <SceneHero cs={cs} />
  if (cs.hero.layout === 'cinema' && picSrc(cs.slug, cs.hero.backdrop)) return <CinemaHero cs={cs} />
  return <SplitHero cs={cs} />
}

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

function HeroEyebrow({ cs, light = false }: { cs: StudioCase; light?: boolean }) {
  return (
    <p className={`hero-rise ${eyebrow} flex items-center gap-3 ${light ? 'text-white/65' : 'text-[var(--ink-60)]'}`} style={delay(0)}>
      <span className={`whitespace-nowrap ${light ? 'text-white' : 'text-[var(--ink)]'}`}>Aurel Studio</span>
      <span aria-hidden className={`h-px w-8 shrink-0 ${light ? 'bg-white/40' : 'bg-[var(--ink-30)]'}`} />
      <span className="whitespace-nowrap">{cs.hero.number}</span>
    </p>
  )
}

/** Below a stage or cinema opening: the overview, the facts and the live link, on the page. */
function HeroDetails({ cs }: { cs: StudioCase }) {
  const { hero } = cs
  return (
    <section aria-label="About the project" className="bg-page">
      <div className={`${wrap} grid gap-x-8 gap-y-12 py-16 md:py-24 lg:grid-cols-12`}>
        <div className="lg:col-span-6">
          <Reveal as="p" className="text-[22px] leading-[1.35] font-medium tracking-[-0.015em] md:text-[28px]">
            {hero.intro}
          </Reveal>
          {(cs.liveUrl || stageLabel(cs.stage)) && (
            <Reveal delay={120} className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
              {cs.liveUrl && <Button href={cs.liveUrl} label="View Live Website" external variant="dark" flat borderClassName="border-fg" className="px-7 py-[18px]" labelClassName="text-[16px]" />}
              {stageLabel(cs.stage) && (
                <p className="flex items-center gap-2.5 text-[14px] leading-[1.4] font-medium text-[var(--ink-80)]">
                  <span aria-hidden className="size-2 shrink-0 rounded-full bg-[var(--accent)]" />
                  {cs.liveUrl ? `Live · ${stageLabel(cs.stage)}` : stageLabel(cs.stage)}
                </p>
              )}
            </Reveal>
          )}
        </div>
        <Reveal as="dl" delay={150} className="grid grid-cols-2 gap-x-6 gap-y-6 self-end border-t border-[var(--ink-15)] pt-6 lg:col-span-5 lg:col-start-8">
          {hero.facts.map(([k, v]) => (
            <div key={k}>
              <dt className="font-mono text-[10.5px] tracking-[0.16em] text-[var(--ink-60)] uppercase">{k}</dt>
              <dd className="mt-1.5 text-[15px] leading-[1.35] font-medium">{v}</dd>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}

/**
 * The stage: the project's name-sized title over its main screen, on the project's deep colour, the device rising out
 * of the bottom edge. For products whose screens are the strongest material.
 */
function StageHero({ cs }: { cs: StudioCase }) {
  const { hero } = cs
  const tall = (p: Pic) => p.h > p.w * 1.3
  return (
    <>
      <section id="top" aria-labelledby="cs-title" className="relative overflow-hidden bg-[var(--deep)] text-white">
        <div className={`${wrap} relative pt-8 md:pt-12`}>
          <HeroEyebrow cs={cs} light />
          <h1 id="cs-title" className="mx-auto mt-10 max-w-[14ch] text-center text-[clamp(2.9rem,min(7vw,10svh),6.75rem)] leading-[0.92] font-semibold tracking-[-0.05em] text-balance md:mt-12">
            <Words start={80} step={50}>
              {Rich({ text: hero.title, light: true })}
            </Words>
          </h1>
          <p className="mx-auto mt-6 max-w-[34rem] text-center text-[17px] leading-[1.4] text-white/75 md:text-[20px]">
            <Words start={330} step={30}>
              {hero.lead}
            </Words>
          </p>
          <div className="relative mx-auto mt-12 flex max-w-[980px] items-end justify-center gap-[5%] md:mt-14">
            {hero.second && (
              <div className={`cs-enter-rise hidden translate-y-[6%] sm:block ${tall(hero.second) ? 'w-[24%]' : 'w-[34%]'}`} style={delay(700)}>
                <Img slug={cs.slug} pic={hero.second} sizes="(min-width: 1024px) 240px, 25vw" className={device} />
              </div>
            )}
            <div className={`cs-enter-rise relative translate-y-[12%] ${tall(hero.main) ? 'w-[52%] sm:w-[32%]' : 'w-[88%] sm:w-[58%]'}`} style={delay(480)}>
              <Img slug={cs.slug} pic={hero.main} eager sizes="(min-width: 1024px) 560px, 80vw" className={device} />
            </div>
          </div>
        </div>
      </section>
      <HeroDetails cs={cs} />
    </>
  )
}

/**
 * The scene: a photograph of the world the product lives in, full-bleed, with the product's real screens standing in
 * it as phones, rising out of the bottom edge; the title on the photograph's quiet side.
 */
function SceneHero({ cs }: { cs: StudioCase }) {
  const { hero } = cs
  const screens = (hero.screens ?? []).slice(0, 3)
  return (
    <>
      <section id="top" aria-labelledby="cs-title" className="relative overflow-hidden bg-[var(--deep)] text-white">
        <div className="cs-enter-rise absolute inset-0" style={delay(0)}>
          <Img slug={cs.slug} pic={hero.backdrop!} eager sizes="100vw" className="size-full object-cover" />
        </div>
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--deep)_92%,transparent),color-mix(in_srgb,var(--deep)_80%,transparent)_42%,color-mix(in_srgb,var(--deep)_30%,transparent)_70%,color-mix(in_srgb,var(--deep)_75%,transparent))] lg:bg-[linear-gradient(90deg,color-mix(in_srgb,var(--deep)_94%,transparent),color-mix(in_srgb,var(--deep)_70%,transparent)_40%,transparent_72%)]" />
        <div className={`${wrap} relative grid gap-y-14 pt-8 md:pt-12 lg:min-h-[calc(100svh-90px)] lg:max-h-[1000px] lg:grid-cols-12 lg:gap-x-8 lg:pt-0`}>
          <div className="lg:col-span-6 lg:self-center lg:py-24">
            <HeroEyebrow cs={cs} light />
            <h1 id="cs-title" className="mt-10 max-w-[11ch] text-[clamp(2.9rem,min(6.6vw,11svh),6.5rem)] leading-[0.92] font-semibold tracking-[-0.05em] md:mt-12">
              <Words start={120} step={50}>
                {Rich({ text: hero.title, light: true })}
              </Words>
            </h1>
            <p className="mt-7 max-w-[28rem] text-[18px] leading-[1.45] text-white/80 md:text-[20px]">
              <Words start={380} step={30}>
                {hero.lead}
              </Words>
            </p>
          </div>
          <div className="cs-enter-rise relative -mb-[20%] self-end sm:mx-auto sm:w-[84%] lg:col-span-6 lg:-mr-[8%] lg:-mb-[14%] lg:w-[116%] lg:max-w-[820px] lg:justify-self-end" style={delay(520)}>
            <PhoneCluster bare={screens.map((p) => !isScreen(p))} screens={screens.map((p, i) => <Img key={i} slug={cs.slug} pic={p} eager sizes="(min-width: 1024px) 260px, 36vw" className="block h-auto w-full" />)} />
          </div>
        </div>
      </section>
      <HeroDetails cs={cs} />
    </>
  )
}

/** The cinema: one full-bleed product moment or photograph, the title set over its lower edge. */
function CinemaHero({ cs }: { cs: StudioCase }) {
  const { hero } = cs
  return (
    <>
      <section id="top" aria-labelledby="cs-title" className="relative overflow-hidden bg-[var(--deep)] text-white">
        <div className="relative h-[58svh] min-h-[320px] lg:h-[calc(100svh-90px)] lg:max-h-[960px] lg:min-h-[600px]">
          <div className="cs-enter-rise absolute inset-0" style={delay(0)}>
            <Img slug={cs.slug} pic={hero.backdrop!} eager sizes="100vw" className="size-full object-cover" />
          </div>
          {/* Legibility: the project's deep colour rises from the bottom edge under the title. */}
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,var(--deep)_0%,color-mix(in_srgb,var(--deep)_70%,transparent)_28%,transparent_62%)]" />
        </div>
        <div className={`${wrap} relative z-10 -mt-24 pb-14 md:-mt-32 lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:pb-16`}>
          <HeroEyebrow cs={cs} light />
          <div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-12 lg:items-end lg:gap-8">
            <h1 id="cs-title" className="max-w-[13ch] text-[clamp(2.9rem,min(7vw,11svh),6.5rem)] leading-[0.92] font-semibold tracking-[-0.05em] lg:col-span-8">
              <Words start={120} step={50}>
                {Rich({ text: hero.title, light: true })}
              </Words>
            </h1>
            <p className="max-w-[30rem] text-[18px] leading-[1.4] text-white/80 md:text-[20px] lg:col-span-4">
              <Words start={360} step={30}>
                {hero.lead}
              </Words>
            </p>
          </div>
        </div>
      </section>
      <HeroDetails cs={cs} />
    </>
  )
}

/** The split: the words on the left, the device on an accent panel on the right. */
function SplitHero({ cs }: { cs: StudioCase }) {
  const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
  // A website's desktop page goes in a laptop (a long page shows its first screenful, from the top).
  const site = /^website/i.test(cs.category) && !isScreen(cs.hero.main) && cs.hero.main.w > cs.hero.main.h * 0.45
  const { hero } = cs
  const photo = hero.layout === 'photo' && hero.backdrop && picSrc(cs.slug, hero.backdrop) ? hero.backdrop : undefined
  return (
    <section id="top" aria-labelledby="cs-title" className="relative overflow-hidden bg-page">
      {!photo && <div aria-hidden className="cs-enter-wipe absolute inset-y-0 right-0 hidden w-[36%] bg-[var(--accent)] lg:block" style={d(200)} />}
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
          {(cs.liveUrl || stageLabel(cs.stage)) && (
            <div className="hero-rise mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 md:mt-10 lg:mb-10" style={d(700)}>
              {cs.liveUrl && <Button href={cs.liveUrl} label="View Live Website" external variant="dark" flat borderClassName="border-fg" className="px-7 py-[18px]" labelClassName="text-[16px]" />}
              {/* A live project that is still being built says so beside its link. */}
              {stageLabel(cs.stage) && (
                <p className="flex items-center gap-2.5 text-[14px] leading-[1.4] font-medium text-[var(--ink-80)]">
                  <span aria-hidden className="size-2 shrink-0 rounded-full bg-[var(--accent)]" />
                  {cs.liveUrl ? `Live · ${stageLabel(cs.stage)}` : stageLabel(cs.stage)}
                </p>
              )}
            </div>
          )}
          <dl className="hero-rise mt-12 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[var(--ink-15)] pt-5 sm:grid-cols-4 lg:mt-auto lg:max-w-[46rem]" style={d(800)}>
            {hero.facts.map(([k, v]) => (
              <div key={k}>
                <dt className="font-mono text-[10.5px] tracking-[0.16em] text-[var(--ink-60)] uppercase">{k}</dt>
                <dd className="mt-1.5 text-[14px] leading-[1.35] font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {photo ? (
          // The product photographed in use: the photograph fills the column, cropped (never stretched).
          <figure className="cs-enter-rise relative m-0 aspect-[4/5] overflow-hidden rounded-[24px] sm:aspect-[5/4] lg:col-span-5 lg:aspect-auto lg:min-h-[560px]" style={d(300)}>
            <Img slug={cs.slug} pic={photo} eager sizes="(min-width: 1024px) 44vw, 100vw" className="absolute inset-0 block size-full object-cover" />
          </figure>
        ) : (
        <div className="relative lg:col-span-5">
          <div aria-hidden className="cs-enter-wipe absolute inset-x-[-1rem] top-[14%] bottom-[-5rem] bg-[var(--accent)] sm:inset-x-[-1.5rem] lg:hidden" style={d(200)} />
          <div className="relative mx-auto flex h-full w-full max-w-[520px] items-center justify-center py-4 lg:max-w-none lg:py-0">
            {site ? (
              // A website: the desktop page in a laptop, set across the accent panel's edge, the phone page beside it.
              <div className="relative w-[96%] lg:-ml-[8%] lg:w-[min(112%,680px)]">
                <div className="cs-enter-rise relative" style={d(480)}>
                  <Laptop>
                    <Img slug={cs.slug} pic={hero.main} eager sizes="(min-width: 1024px) 700px, 90vw" className="block" />
                  </Laptop>
                </div>
                {hero.second && (
                  <div className="cs-enter-rise absolute -right-[3%] -bottom-[8%] w-[24%] lg:-right-[6%]" style={d(900)}>
                    <Img slug={cs.slug} pic={hero.second} sizes="(min-width: 1024px) 180px, 24vw" className={device} />
                  </div>
                )}
              </div>
            ) : (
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
            )}
          </div>
        </div>
        )}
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
    case 'story':
      return (s.media ?? []).filter((m) => m.src && m.caption).length
    case 'showcase':
      return s.caption ? 1 : 0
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
    case 'story':
      return <MediaSection s={s} n={n} fig={fig} />
    case 'showcase':
      return <Showcase s={s} slug={slug} n={n} fig={fig} />
  }
}

/* Showcase: the visual moments between explanations ------------------------------------------------------------- */

type Shot = Pic | GalleryItem
const isPic = (x: Shot): x is Pic => 'name' in x
const shotSrc = (slug: string, x: Shot) => (isPic(x) ? picSrc(slug, x) : x.src)
const LOOP = { autoplay: true, loop: true, muted: true, controls: false }

function ShotView({ slug, shot, sizes, className = '' }: { slug: string; shot: Shot; sizes: string; className?: string }) {
  if (isPic(shot)) return <Img slug={slug} pic={shot} sizes={sizes} className={className} />
  return <MediaView src={shot.src} poster={shot.poster} alt={shot.alt} title={shot.caption} pb={playback(shot, LOOP)} className={className} />
}

function Showcase({ s, slug, n, fig }: P<'showcase'>) {
  const shots = (s.shots ?? []).filter((x) => shotSrc(slug, x))
  if (!shots.length) return null
  const tone = s.tone ?? (s.layout === 'stage' ? 'tint' : 'white')
  const dark = tone === 'deep' || tone === 'accent'
  const id = `cs-${n || 'show'}`
  const head =
    s.title || s.label ? (
      s.title ? (
        <Head n={n} label={s.label ?? ''} title={s.title} intro={s.body} light={dark} id={id} />
      ) : (
        <Reveal>
          <Label n={n} light={dark}>
            {s.label}
          </Label>
        </Reveal>
      )
    ) : null
  const caption = s.caption ? (
    <Caption fig={fig()} light={dark} className="mt-5">
      {s.caption}
    </Caption>
  ) : null
  const labelled = s.title ? { 'aria-labelledby': id } : { 'aria-label': s.label || 'Showcase' }

  if (s.layout === 'feature')
    return (
      <section {...labelled} className={`${tones[tone]} overflow-hidden`}>
        <div className={`${wrap} grid items-center gap-x-12 gap-y-12 py-20 md:py-24 lg:grid-cols-12 lg:py-28`}>
          <Reveal as="figure" variant="clip" className={`m-0 lg:col-span-7 ${s.flip ? 'lg:order-2 lg:col-start-6' : ''}`}>
            <ShotView slug={slug} shot={shots[0]} sizes="(min-width: 1024px) 760px, 100vw" className={`block aspect-[4/5] h-auto w-full object-cover sm:aspect-[5/4] lg:aspect-[4/5] ${s.focus === 'bottom' ? 'object-bottom' : s.focus === 'top' ? 'object-top' : ''}`} />
            {caption}
          </Reveal>
          <div className={`lg:col-span-5 ${s.flip ? 'lg:order-1 lg:col-start-1 lg:row-start-1' : 'lg:col-start-8'}`}>
            {s.label && (
              <Reveal>
                <Label n={n} light={dark}>
                  {s.label}
                </Label>
              </Reveal>
            )}
            {s.title && (
              <Reveal className="mt-8 md:mt-10">
                <h2 id={id} className="max-w-[14ch] text-[clamp(2.25rem,4.2vw,4rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-balance">
                  <Rich text={s.title} light={dark} />
                </h2>
              </Reveal>
            )}
            {s.body && (
              <Reveal as="p" delay={120} className={`mt-8 max-w-[32rem] ${dark ? 'text-[17px] leading-[1.65] text-white/80 md:text-[18px]' : body}`}>
                {s.body}
              </Reveal>
            )}
          </div>
        </div>
      </section>
    )

  if (s.layout === 'cluster' || s.layout === 'laptop')
    return (
      <section {...labelled} className={`${tones[tone]} overflow-hidden`} style={tone === 'accent' ? ({ '--accent-text': 'rgba(255,255,255,0.62)' } as CSSProperties) : undefined}>
        <div className={`${wrap} pt-24 md:pt-32`}>
          {head}
          <Reveal as="figure" variant="clip" className={`m-0 ${head ? 'mt-14 lg:mt-20' : ''}`}>
            {s.layout === 'cluster' ? (
              <PhoneCluster
                className="mx-auto -mb-[14%] max-w-[980px] sm:-mb-[10%]"
                bare={shots.slice(0, 3).map((x) => isPic(x) && !isScreen(x))}
                screens={shots.slice(0, 3).map((x, i) => <ShotView key={i} slug={slug} shot={x} sizes="(min-width: 1024px) 340px, 34vw" className="block h-auto w-full" />)}
              />
            ) : (
              <div className="relative mx-auto max-w-[1100px] pb-16 md:pb-24">
                <Laptop className="w-full sm:w-[86%]">
                  <ShotView slug={slug} shot={shots[0]} sizes="(min-width: 1240px) 1000px, 90vw" className="block" />
                </Laptop>
                {shots[1] && (
                  <Phone className="absolute right-0 bottom-6 w-[24%] md:bottom-10 md:w-[20%]">
                    <ShotView slug={slug} shot={shots[1]} sizes="240px" className="block h-auto w-full" />
                  </Phone>
                )}
              </div>
            )}
          </Reveal>
        </div>
        {caption && <div className={`${wrap} pb-10`}>{caption}</div>}
      </section>
    )

  if (s.layout === 'bleed')
    return (
      <section {...labelled} className={`${tones[tone]} overflow-hidden`}>
        {head && <div className={`${wrap} pt-24 pb-14 md:pt-32 md:pb-20`}>{head}</div>}
        <Reveal as="figure" variant="clip" className="m-0">
          <ShotView slug={slug} shot={shots[0]} sizes="100vw" className="block max-h-[92svh] w-full object-cover" />
          {caption && <div className={`${wrap} pb-10`}>{caption}</div>}
        </Reveal>
      </section>
    )

  return (
    <section {...labelled} className={`${tones[tone]} overflow-hidden`}>
      <div className={pad}>
        {head}
        <Reveal as="figure" variant="clip" className={`m-0 ${head ? 'mt-16 lg:mt-24' : ''}`}>
          {s.layout === 'stage' ? (
            <div className="grid place-items-center">
              <ShotView slug={slug} shot={shots[0]} sizes="(min-width: 1240px) 1100px, 100vw" className="block h-auto max-h-[82svh] w-full max-w-[1100px] rounded-[clamp(12px,2vw,28px)] object-contain" />
            </div>
          ) : s.layout === 'pair' ? (
            <div className="grid items-end gap-6 sm:grid-cols-12 lg:gap-8">
              {shots.slice(0, 2).map((x, i) => (
                <div key={i} className={i === 0 ? 'sm:col-span-7' : 'sm:col-span-5'}>
                  <ShotView slug={slug} shot={x} sizes="(min-width: 1024px) 60vw, 100vw" className="block h-auto w-full" />
                </div>
              ))}
            </div>
          ) : (
            <div className="mx-auto grid max-w-[1100px] grid-cols-3 items-end gap-3 sm:gap-6 lg:gap-12">
              {shots.slice(0, 3).map((x, i) => (
                <div key={i} className={i === 1 ? 'lg:-translate-y-12' : ''}>
                  <ShotView slug={slug} shot={x} sizes="(min-width: 1024px) 340px, 33vw" className={device} />
                </div>
              ))}
            </div>
          )}
          {caption}
        </Reveal>
      </div>
    </section>
  )
}

/* The invitation --------------------------------------------------------------------------------------------------- */

/** Start a project services (content/start.ts), read from the case study's category when it doesn't name one. */
const SERVICE_LABEL: Record<string, string> = {
  'product-design': 'product design',
  'website-design': 'website',
  'product-development': 'product development',
  'brand-identity': 'brand identity',
  'motion-video': 'motion and video',
}
function serviceOf(cs: Pick<StudioCase, 'category' | 'cta'>) {
  if (cs.cta?.service) return cs.cta.service
  const c = cs.category.toLowerCase()
  if (c.includes('development')) return 'product-development'
  if (c.startsWith('website')) return 'website-design'
  if (c.includes('brand')) return 'brand-identity'
  return 'product-design'
}

/**
 * After the story: an invitation to start a similar project, opening Start a project with Aurel Studio and the
 * matching service already chosen.
 */
export function StartSimilar({ cs, colors }: { cs: Pick<StudioCase, 'category' | 'cta'>; colors?: { deep: string; accent: string } }) {
  const service = serviceOf(cs)
  const kind = SERVICE_LABEL[service] ?? 'design'
  const title = cs.cta?.title || (service === 'website-design' ? 'Planning a website *of your own?*' : service === 'product-development' ? 'Building something *of your own?*' : 'Designing a product *of your own?*')
  const text = cs.cta?.body || `Tell us what you’re working on. A few questions about the project, the people it’s for and your timing, and the conversation starts there.`
  return (
    <section aria-labelledby="cs-start" className="bg-[var(--deep)] text-white" style={colors && ({ '--deep': colors.deep, '--accent': colors.accent } as CSSProperties)}>
      <div className={`${wrap} grid gap-x-8 gap-y-10 py-20 md:py-28 lg:grid-cols-12 lg:items-end`}>
        <div className="lg:col-span-7">
          <Reveal>
            <p className={`${eyebrow} text-white/65`}>Start a project</p>
          </Reveal>
          <Reveal className="mt-8">
            <h2 id="cs-start" className="max-w-[16ch] text-[clamp(2.5rem,5.2vw,5rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance">
              <Rich text={title} light />
            </h2>
          </Reveal>
        </div>
        <Reveal delay={120} className="lg:col-span-5">
          <p className="m-0 max-w-[30rem] text-[17px] leading-[1.6] text-white/75 md:text-[18px]">{text}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Button
              href="/start"
              label={`Start a ${kind} project`}
              variant="light"
              flat
              className="px-7 py-[18px]"
              labelClassName="text-[16px]"
              onClick={() => setBrief({ area: 'studio', service })}
            />
            <a href="/studio#selected-work" className="text-[15px] font-medium text-white/80 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white">
              See more Studio work
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/** The case study with a film section for the project's Film, placed before its outcome (or at the end). */
function withFilmSection(sections: Section[], name: string): Section[] {
  const film: Section = { kind: 'video', label: 'The film', title: `${name} *in motion.*`, body: '', asset: 'PROJECT_FILM' }
  const at = sections.findIndex((s) => s.kind === 'outcome')
  return at < 0 ? [...sections, film] : [...sections.slice(0, at), film, ...sections.slice(at)]
}

const isEmptyStory = (s: Section) => s.kind === 'story' && !s.title?.trim() && !s.body?.trim() && !(s.media ?? []).some((m) => m.src)

/** Alternating widths and offsets, as in the editorial gallery. */
const SPANS = ['lg:col-span-7', 'lg:col-span-5 lg:mt-[18%]', 'lg:col-span-5', 'lg:col-span-7 lg:mt-[-10%]']

/**
 * A section from the admin's case-study builder (or the project's gallery): a heading and text in the template's
 * section style, then its images, GIFs and videos laid out as the editorial gallery is. Any part may be missing.
 */
function MediaSection({ s, n, fig }: { s: { label: string; title: string; body?: string; media?: GalleryItem[]; tone?: 'soft' | 'white' | 'tint' }; n: string; fig: () => string }) {
  const id = `cs-${n}`
  const media = (s.media ?? []).filter((m) => m.src)
  return (
    <section aria-labelledby={s.title ? id : undefined} aria-label={s.title ? undefined : s.label || 'Section'} className={`${tones[s.tone ?? 'white']} overflow-hidden`}>
      <div className={pad}>
        {s.title ? (
          <Head n={n} label={s.label} title={s.title} intro={s.body} id={id} />
        ) : (
          <>
            {s.label && (
              <Reveal>
                <Label n={n}>{s.label}</Label>
              </Reveal>
            )}
            {s.body && (
              <Reveal as="p" delay={120} className={`${body} mt-10 max-w-[44rem]`}>
                {s.body}
              </Reveal>
            )}
          </>
        )}
        {media.length > 0 && (
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:mt-24 lg:grid-cols-12 lg:gap-8">
            {media.map((m, i) => (
              <Reveal key={`${m.src}-${i}`} variant="clip" delay={(i % 3) * 120} className={media.length === 1 ? 'sm:col-span-2 lg:col-span-12' : SPANS[i % 4]}>
                <figure className="m-0">
                  {isEmbed(m.src) ? (
                    <div className="relative aspect-video overflow-hidden bg-black">
                      <MediaView src={m.src} alt={m.alt} title={m.caption} pb={playback(m, GALLERY_PLAYBACK)} className="absolute inset-0 size-full" />
                    </div>
                  ) : (
                    <Framed>
                      <MediaView src={m.src} poster={m.poster} alt={m.alt} title={m.caption} pb={playback(m, GALLERY_PLAYBACK)} className="block h-auto w-full" />
                    </Framed>
                  )}
                  {m.caption && (
                    <Caption fig={fig()} className="mt-5">
                      {m.caption}
                    </Caption>
                  )}
                </figure>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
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
          {/* The screens at one scale on a shared baseline, running off the panel's lower edge. */}
          <div className="flex justify-center gap-[3%] overflow-hidden px-[4%] pt-[8%] lg:pt-[5%]" style={{ background: s.visual.bg ?? 'var(--tint)' }}>
            {s.visual.screens.slice(0, 3).map((p, i) => (
              <Reveal key={p.name} delay={i * 150} className="-mb-[12%] w-[30%] max-w-[300px] shrink-0 lg:-mb-[8%] lg:w-[22%]">
                <Img slug={slug} pic={p} sizes="(min-width: 1024px) 300px, 30vw" className={device} />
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
              {imgs.every((p) => p.h > p.w * 1.9) ? (
                <Reveal variant="clip">
                  <PhoneCluster className="mx-auto max-w-[720px]" bare={imgs.map((p) => !isScreen(p))} screens={imgs.slice(0, 3).map((p) => <Img key={p.name} slug={slug} pic={p} sizes="(min-width: 1024px) 260px, 32vw" className="block h-auto w-full" />)} />
                </Reveal>
              ) : (
              <div className="relative aspect-[4/5] sm:aspect-[3/2]">
                {imgs.slice(0, 3).map((p, i) => (
                  <Reveal key={p.name} variant="clip" delay={i * 200} className={pos[i]}>
                    <Img slug={slug} pic={p} sizes="(min-width: 1024px) 560px, 100vw" className="block aspect-[3/2] h-auto w-full object-cover" />
                  </Reveal>
                ))}
              </div>
              )}
              {s.caption && (
                <Caption fig={fig()} light className="mt-8">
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
              {p.image && <Img slug={slug} pic={p.image} sizes={coverSizes(p.image, 4 / 5, 260, 92, 40)} className="block aspect-[4/5] h-auto w-full object-cover object-top" />}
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
            {s.figures.map((f, i) => {
              // A diagram redrawn as SVG takes its image's place, across the full width (unless the admin set a new image).
              const dg = !f.image.src ? DIAGRAMS[`${slug}/${f.image.name}`] : undefined
              return (
              <Reveal as="figure" key={f.image.name} delay={(i % 2) * 120} className={`${dg ? 'min-w-0 lg:col-span-12' : span[f.span ?? 'half']} ${f.device ? 'mx-auto w-[min(70vw,320px)] lg:w-auto' : ''}`}>
                {dg ? (
                  <Diagram spec={dg} label={f.image.alt} />
                ) : (
                <Img slug={slug} pic={f.image} sizes="(min-width: 1024px) 760px, 100vw" className={f.device ? device : 'block h-auto w-full bg-white ring-1 ring-[var(--ink-15)]'} />
                )}
                <Caption fig={fig()} className="mt-4">
                  {f.caption}
                </Caption>
              </Reveal>
              )
            })}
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
                      <Reveal key={p.name} delay={120 + k * 160}>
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
          <div className={`grid items-start gap-[6%] ${s.side?.length ? 'grid-cols-2' : 'mx-auto w-[min(76vw,380px)]'}`}>
            <Reveal className="relative">
              <Img slug={slug} pic={s.image} sizes="(min-width: 1024px) 380px, 60vw" className={device} />
              {s.marks.map((m, i) => (
                <Dot key={m.title} n={i + 1} x={m.x} y={m.y} delay={300 + i * 90} />
              ))}
            </Reveal>
            {s.side && (
              <div className="grid gap-8">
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
            <ul
              className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 md:mx-auto md:grid md:max-w-[var(--row)] md:gap-8 md:overflow-visible md:px-0 md:[grid-template-columns:repeat(var(--n),minmax(0,1fr))]"
              style={{ '--n': Math.min(s.images.length, 6), '--row': `${Math.min(s.images.length, 6) * 250}px` } as CSSProperties}
            >
              {s.images.map((p, i) => (
                <Reveal as="li" key={p.name} delay={(i % 6) * 70} className="w-[56%] shrink-0 snap-start sm:w-[34%] md:w-auto">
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
                    <Img slug={slug} pic={a.image} sizes={coverSizes(a.image, 4 / 5, 440, 100)} className="block aspect-[4/5] h-auto w-full object-cover" />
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

function Film({ s, n, fig }: P<'video'>) {
  const id = `cs-${n}`
  return (
    <section aria-labelledby={id} className="bg-[var(--deep)] text-white" data-asset={s.asset}>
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
            ) : s.video?.src && /\.gif(\?|#|$)/i.test(s.video.src) ? (
              <img src={s.video.src} alt={s.video.label} loading="lazy" className="absolute inset-0 size-full object-contain" />
            ) : s.video?.src ? (
              <CaseFilm key={s.video.src} src={s.video.src} poster={s.video.poster} label={s.video.label || s.title} duration={s.video.duration} />
            ) : null}
          </div>
          <Caption fig={fig()} light className="mt-5">
            {s.video?.label}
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
