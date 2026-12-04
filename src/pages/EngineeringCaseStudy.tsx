import { Fragment, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { BoardBreakdown } from '../components/BoardBreakdown'
import { CaseFilm } from '../components/CaseFilm'
import { ProjectPresentation } from '../components/ProjectPresentation'
import { Reveal } from '../components/CaseStudyKit'
import { CompareSlider } from '../components/CompareSlider'
import { CircuitExplorer } from '../components/EngineeringDrawings'
import { EngineeringPlanArt } from '../components/EngineeringPlanArt'
import { RelatedProjects } from '../components/RelatedProjects'
import { ProjectGallery } from '../components/ProjectGallery'
import { useLightbox, type LightboxItem } from '../components/Lightbox'
import { DisciplineTag, Label, PageShell, text, useInView, wrap } from '../components/PageKit'
import { DISCIPLINES, type Artefact, type EngineeringStudy, type Project } from '../content/projects'
import { Words } from '../components/Motion'
import { embedOf } from '../cms/media'

/*
  The engineering case study (/works/:slug for projects with an `engineering` block in content/projects.ts).

  Read top to bottom it follows the work: what the project is, the problem, how it was approached, the drawings
  themselves, the electrical system they describe, how the drawing developed, what it serves, every artefact in one
  place, and where to go next. Every section is built from the project's data and is left out when there is nothing
  true to put in it; drawings open full screen, and details open zoomed onto their part of the sheet.
*/

const GREEN = DISCIPLINES.engineering.accent
const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
const n2 = (i: number) => String(i).padStart(2, '0')

/** An artefact's picture: the whole image, or (for a detail) the sheet panned and zoomed onto its point. */
function ArtefactImage({ a, eager = false, sizes = '(min-width: 1024px) 50vw, 100vw' }: { a: Artefact; eager?: boolean; sizes?: string }) {
  if (!a.focus)
    return (
      <img
        src={a.src}
        srcSet={a.srcSet}
        alt={a.alt}
        width={a.width}
        height={a.height}
        sizes={sizes}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        className={`absolute inset-0 size-full ${a.fit === 'cover' ? 'object-cover' : 'object-contain'}`}
      />
    )
  const half = 50 / a.focus.zoom
  const cx = Math.min(100 - half, Math.max(half, a.focus.x))
  const cy = Math.min(100 - half, Math.max(half, a.focus.y))
  return (
    <img
      src={a.src}
      alt={a.alt}
      width={a.width}
      height={a.height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className="absolute inset-0 size-full max-w-none"
      style={{ transformOrigin: '0 0', transform: `scale(${a.focus.zoom}) translate(${-(cx - half)}%, ${-(cy - half)}%)` }}
    />
  )
}

/** A drawing presented as a sheet: the picture, then a title strip with its number, kind and an Inspect action. */
function Sheet({ a, n, onOpen, large = false }: { a: Artefact; n: number; onOpen: () => void; large?: boolean }) {
  return (
    <figure className="group m-0">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Inspect ${a.title}`}
        className="relative block w-full cursor-zoom-in plan-glow overflow-hidden rounded-[14px] border border-fg/[0.08] bg-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06B211] md:rounded-[18px]"
        style={{ aspectRatio: `${a.width} / ${a.height}`, background: a.bg ?? '#ffffff' }}
      >
        <ArtefactImage a={a} eager={large} sizes={large ? '(min-width: 1440px) 1240px, 100vw' : '(min-width: 1024px) 45vw, 100vw'} />
        <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-2 rounded-full border border-fg/10 bg-white/95 px-3 py-1.5 text-[12px] font-medium text-text-main opacity-0 shadow-[0_1px_2px_rgba(0,0,16,0.06)] transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 max-md:opacity-100">
          <svg viewBox="0 0 24 24" aria-hidden className="size-3.5 fill-none stroke-current stroke-2">
            <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Inspect
        </span>
      </button>
      <figcaption className="mt-4 grid gap-1 border-t border-fg/10 pt-3 sm:grid-cols-[9rem_1fr] sm:gap-6">
        <span className={`${text.mono} text-[10px] text-text-sub-2`}>
          <span style={{ color: GREEN }}>{n2(n)}</span> · {a.kind}
        </span>
        <span className="text-[14px] leading-[1.55] text-text-sub-1">
          <span className="font-medium text-text-main">{a.title}.</span> {a.caption}
        </span>
      </figcaption>
    </figure>
  )
}

/**
 * An artefact's video, presented like a Sheet: the film in the same rounded frame, then the same title strip. Native
 * controls (keyboard and screen-reader accessible); no autoplay or loop. Phones get the smaller encode. If the video
 * cannot load, the artefact's still is shown as a Sheet instead.
 */
function VideoSheet({ a, n, onOpen }: { a: Artefact & { video: NonNullable<Artefact['video']> }; n: number; onOpen: () => void }) {
  const v = a.video
  const [src, setSrc] = useState(v.src)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (window.matchMedia('(max-width: 767px)').matches) setSrc(v.srcSmall)
  }, [v.srcSmall])
  if (failed) return <Sheet a={a} n={n} large onOpen={onOpen} />
  return (
    <figure className="m-0">
      <div className="relative w-full overflow-hidden rounded-[14px] border border-fg/[0.08] bg-[#121a2d] md:rounded-[18px]" style={{ aspectRatio: `${v.width} / ${v.height}` }}>
        <video
          key={src}
          src={src}
          poster={v.poster}
          controls
          playsInline
          preload="metadata"
          aria-label={v.alt}
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#06B211]"
        />
      </div>
      <figcaption className="mt-4 grid gap-1 border-t border-fg/10 pt-3 sm:grid-cols-[9rem_1fr] sm:gap-6">
        <span className={`${text.mono} text-[10px] text-text-sub-2`}>
          <span style={{ color: GREEN }}>{n2(n)}</span> · {v.kind}
        </span>
        <span className="text-[14px] leading-[1.55] text-text-sub-1">
          <span className="font-medium text-text-main">{a.title}.</span> {v.caption}
        </span>
      </figcaption>
    </figure>
  )
}

/** A numbered section: label on the left, content on the right (stacked on small screens). */
function Part({ n, label, id, title, children, wide = false, tone = 'bg-surface' }: { n: number; label: string; id: string; title?: ReactNode; children: ReactNode; wide?: boolean; tone?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={tone}>
      <div className={`${wrap} py-20 md:py-28 lg:py-32`}>
        <Reveal className={`grid gap-6 md:gap-8 ${wide ? '' : 'lg:grid-cols-12 lg:gap-x-10'}`}>
          <div className={wide ? '' : 'lg:col-span-4'}>
            <h2 id={`${id}-title`} className="m-0">
              <Label n={n2(n)}>{label}</Label>
            </h2>
            {title && <p className={`mt-6 max-w-[16ch] ${text.h3}`}>{title}</p>}
          </div>
          {!wide && <div className="lg:col-span-8">{children}</div>}
        </Reveal>
        {wide && <div className="mt-12 md:mt-16">{children}</div>}
      </div>
    </section>
  )
}

function CompareFigure({ c }: { c: NonNullable<NonNullable<Project['study']>['compare']> }) {
  const [ref, seen] = useInView<HTMLElement>(0.4)
  return (
    <figure ref={ref} className="m-0">
      <CompareSlider wireframe={c.wireframe} product={c.product} width={c.width} height={c.height} wireframeAlt={c.wireframeAlt} productAlt={c.productAlt} show={seen} className="rounded-[16px] border border-fg/[0.08] bg-card" />
      <figcaption className="mt-4 text-[14px] leading-[1.55] text-text-sub-1">{c.caption}</figcaption>
    </figure>
  )
}

export function EngineeringCaseStudy({ project: p }: { project: Project & { engineering: EngineeringStudy } }) {
  const e = p.engineering
  const d = DISCIPLINES.engineering

  const film = e.film?.src
    ? { src: e.film.src, poster: e.film.poster, caption: e.film.caption }
    : p.video?.src
      ? { src: p.video.src, poster: p.video.poster, caption: `The ${p.title} film.` }
      : undefined

  // The redrawn presentation sheet is shown only for the plan it was drawn from.
  const presentation = e.systems && p.slug === 'residential-electrical-layout'

  // Every artefact, in one list: the drawings, the presentation sheet, and the visualisation. The gallery and every
  // Inspect button open this list, so the viewer can move through all of it.
  const gallery = useMemo(() => {
    const items: Array<{ item: LightboxItem; artefact?: Artefact }> = e.documentation.map((a) => ({
      artefact: a,
      item: { title: a.title, caption: a.caption, src: a.src, alt: a.alt, width: a.width, height: a.height, bg: a.bg, focus: a.focus, kind: a.kind },
    }))
    if (presentation)
      items.push({
        item: {
          title: 'Presentation sheet',
          kind: 'Visualisation',
          caption: 'The same layout redrawn as a presentation sheet for this site: walls, fittings and every circuit, with the legend and title block.',
          node: <EngineeringPlanArt className="w-full" />,
          alt: 'A redrawn presentation sheet of the electrical layout.',
          width: 1450,
          height: 1080,
        },
      })
    if (e.outcome) {
      const a = e.outcome
      items.push({ artefact: a, item: { title: a.title, caption: a.caption, src: a.src, alt: a.alt, width: a.width, height: a.height, bg: a.bg, kind: a.kind } })
    }
    return items
  }, [e, presentation])
  const lb = useLightbox(gallery.map((g) => g.item))
  const indexOf = (a: Artefact) => gallery.findIndex((g) => g.artefact === a)

  // The hero drawing: the project's chosen one, or the first document. With a chosen hero the documentation grid shows
  // every sheet (and leaves the details to the design sections, where a project has them).
  const lead = e.hero ?? e.documentation[0]
  const rest = e.hero ? e.documentation.filter((a) => !e.designs || a.kind === 'Drawing') : e.documentation.slice(1)
  const sheetNo = (a: Artefact, i: number) => (e.hero ? e.documentation.indexOf(a) + 1 : i + 2)
  const L = (k: keyof NonNullable<EngineeringStudy['labels']>, label: string, title?: string) => ({ label: e.labels?.[k]?.label ?? label, title: e.labels?.[k]?.title ?? title })
  let part = 0
  const next = () => ++part

  return (
    <PageShell
      title={`${p.title} — Aurel Engineering case study`}
      description={p.summary ?? `${p.title}: an Aurel Engineering project.`}
      cta={{ heading: "Let's get the details right.", subline: "Tell us what you're planning. We'll take it from there.", subject: `Project enquiry (via the ${p.title} case study)` }}
    >
      {/* A — Overview: what the project is, at a glance, and the drawing itself. */}
      <section aria-labelledby="page-title" className="bg-page" style={{ '--accent': GREEN } as CSSProperties}>
        <div className={`${wrap} pt-8 pb-12 md:pt-14 md:pb-16`}>
          <p className={`hero-rise flex flex-wrap items-center gap-x-3 gap-y-2 ${text.mono} text-text-sub-1`} style={delay(0)}>
            <a href="/engineering" className="text-text-main hover:underline">
              {d.name}
            </a>
            <span aria-hidden className="h-px w-8 bg-fg/20" />
            <a href="/engineering#engineering-work" className="hover:text-text-main hover:underline">
              Engineering work
            </a>
            <span aria-hidden className="h-px w-8 bg-fg/20" />
            <span>Case study</span>
          </p>
          <div className="mt-8 grid gap-8 md:mt-12 lg:grid-cols-12 lg:items-end lg:gap-x-10">
            <div className="lg:col-span-7">
              <p className={`hero-rise flex items-center gap-2.5 ${text.mono} text-text-main`} style={delay(40)}>
                <span aria-hidden className="size-2 rounded-full" style={{ background: GREEN }} />
                {e.services.join(' · ')}
              </p>
              <h1 id="page-title" className={`mt-5 ${text.title}`}>
                <Words start={80} step={50}>
                  {p.title}
                </Words>
              </h1>
            </div>
            {p.summary && (
              <p className={`lg:col-span-5 ${text.lede}`}>
                <Words start={330} step={14}>
                  {p.summary}
                </Words>
              </p>
            )}
          </div>
          <dl className="hero-rise mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-fg/10 pt-5 md:grid-cols-4" style={delay(650)}>
            <div>
              <dt className={`${text.mono} text-[10px] text-text-sub-2`}>Discipline</dt>
              <dd className="mt-2 ml-0">
                <DisciplineTag discipline="engineering" />
              </dd>
            </div>
            <div>
              <dt className={`${text.mono} text-[10px] text-text-sub-2`}>Type</dt>
              <dd className="mt-2 ml-0 text-[14px] leading-[1.4]">{p.type}</dd>
            </div>
            {e.location && (
              <div>
                <dt className={`${text.mono} text-[10px] text-text-sub-2`}>Location</dt>
                <dd className="mt-2 ml-0 text-[14px] leading-[1.4]">{e.location}</dd>
              </div>
            )}
            {p.deliverables && (
              <div className={e.location ? '' : 'col-span-2'}>
                <dt className={`${text.mono} text-[10px] text-text-sub-2`}>Deliverables</dt>
                <dd className="mt-2 ml-0 text-[14px] leading-[1.4]">{p.deliverables.join(', ')}</dd>
              </div>
            )}
            {e.client && (
              <div>
                <dt className={`${text.mono} text-[10px] text-text-sub-2`}>Client</dt>
                <dd className="mt-2 ml-0 text-[14px] leading-[1.4]">{e.client}</dd>
              </div>
            )}
            {e.designedBy && (
              <div>
                <dt className={`${text.mono} text-[10px] text-text-sub-2`}>Designed by</dt>
                <dd className="mt-2 ml-0 text-[14px] leading-[1.4]">{e.designedBy}</dd>
              </div>
            )}
          </dl>
        </div>
        {lead && (
          <div className={`${wrap} cs-enter-wipe pb-20 md:pb-28`} style={delay(250)}>
            <Sheet a={lead} n={1} large onOpen={() => lb.open(indexOf(lead))} />
          </div>
        )}
      </section>

      {p.presentation?.src && (
        <section aria-label="Project presentation" className="bg-page">
          <Reveal className={`${wrap} pb-20 md:pb-28`}>
            <ProjectPresentation p={p.presentation} name={p.title} />
          </Reveal>
        </section>
      )}

      {/* Overview: the project, its scope and aims. */}
      {(p.study?.overview || e.scope || e.objectives) && (
        <Part n={next()} {...L('overview', 'Overview', 'What the drawing covers.')} id="overview">
          {p.study?.overview && <p className="m-0 text-[18px] leading-[1.6] md:text-[20px]">{p.study.overview}</p>}
          <div className={`grid gap-10 sm:grid-cols-2 ${p.study?.overview ? 'mt-12' : ''}`}>
            {e.scope && (
              <div>
                <p className={`${text.mono} text-text-sub-2`}>Scope</p>
                <ol className="mt-4 border-t border-fg/10">
                  {e.scope.map((s, i) => (
                    <li key={s} className="grid grid-cols-[2.25rem_1fr] border-b border-fg/10 py-3 text-[15px] leading-[1.5]">
                      <span className="pt-0.5 font-mono text-[11px] text-text-sub-2">{n2(i + 1)}</span>
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {e.objectives && (
              <div>
                <p className={`${text.mono} text-text-sub-2`}>Objectives</p>
                <ul className="mt-4 border-t border-fg/10">
                  {e.objectives.map((s) => (
                    <li key={s} className="border-b border-fg/10 py-3 text-[15px] leading-[1.5]">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Part>
      )}

      {/* Project requirements: what the design had to provide. */}
      {e.requirements && (
        <Part n={next()} label="Project requirements" id="requirements" title="What the building needed." tone="bg-page">
          <ul className="m-0 grid list-none gap-px overflow-hidden rounded-[16px] border border-fg/[0.08] bg-fg/[0.08] p-0 sm:grid-cols-2">
            {e.requirements.map((r, i) => (
              <li key={r} className="flex gap-4 bg-surface p-5 text-[15px] leading-[1.55] sm:last:odd:col-span-2 md:p-6">
                <span className="pt-0.5 font-mono text-[11px] text-text-sub-2" style={{ color: GREEN }}>
                  {n2(i + 1)}
                </span>
                {r}
              </li>
            ))}
          </ul>
        </Part>
      )}

      {/* B — The challenge. */}
      {(e.challenge ?? p.problem) && (
        <Part n={next()} label="The challenge" id="challenge" tone="bg-page">
          <p className="m-0 max-w-[40rem] text-[clamp(1.375rem,1.1rem+1vw,2rem)] leading-[1.35] font-medium tracking-[-0.02em] text-balance">{e.challenge ?? p.problem}</p>
        </Part>
      )}

      {/* C — Our approach. */}
      {e.approach && (
        <Part n={next()} {...L('approach', 'Our approach', 'Four stages, in order.')} id="approach" wide>
          <ol className="grid gap-px overflow-hidden rounded-[16px] border border-fg/[0.08] bg-fg/[0.08] sm:grid-cols-2 lg:grid-cols-4">
            {e.approach.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 90} className="flex flex-col bg-surface p-6 md:p-8">
                <span className="font-mono text-[11px] tracking-[0.16em] text-text-sub-2">
                  <span style={{ color: GREEN }}>{n2(i + 1)}</span> / {n2(e.approach!.length)}
                </span>
                <span className="mt-10 text-[22px] leading-[1.15] font-medium tracking-[-0.02em]">{s.title}</span>
                <span className="mt-3 text-[15px] leading-[1.6] text-text-sub-1">{s.text}</span>
              </Reveal>
            ))}
          </ol>
        </Part>
      )}

      {/* Design sections, one per discipline: what was designed, its key drawings and details, and its legend. */}
      {e.designs?.map((s, si) => {
        const [plans, details] = [s.sheets.filter((a) => a.kind !== 'Detail'), s.sheets.filter((a) => a.kind === 'Detail')]
        return (
          <Fragment key={s.id}>
          <Part n={next()} label={s.label} id={`design-${s.id}`} title={s.title} wide tone={si % 2 ? 'bg-page' : 'bg-surface'}>
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-10">
              <Reveal className="lg:col-span-5">
                <span aria-hidden className="block h-0 w-10 border-t-[2.5px]" style={{ borderColor: s.colour }} />
                <p className="mt-6 mb-0 text-[18px] leading-[1.6] md:text-[20px]">{s.intro}</p>
              </Reveal>
              <ul className="m-0 grid list-none gap-px self-start overflow-hidden rounded-[16px] border border-fg/[0.08] bg-fg/[0.08] p-0 sm:grid-cols-2 lg:col-span-7">
                {s.points.map((pt, i) => (
                  <Reveal as="li" key={pt.title} delay={i * 90} className="flex flex-col bg-surface p-6">
                    <span className="font-mono text-[11px] tracking-[0.16em] text-text-sub-2">
                      <span style={{ color: s.colour }}>{n2(i + 1)}</span> / {n2(s.points.length)}
                    </span>
                    <span className="mt-6 text-[19px] leading-[1.2] font-medium tracking-[-0.015em]">{pt.title}</span>
                    <span className="mt-3 text-[14px] leading-[1.6] text-text-sub-1">{pt.text}</span>
                  </Reveal>
                ))}
              </ul>
            </div>
            {plans.length > 0 && (
              <div className="mt-16 grid gap-x-8 gap-y-14 md:grid-cols-2">
                {plans.map((a, i) => (
                  <Reveal key={a.title} delay={(i % 2) * 120}>
                    <Sheet a={a} n={e.documentation.indexOf(a) + 1} onOpen={() => lb.open(indexOf(a))} />
                  </Reveal>
                ))}
              </div>
            )}
            {details.length > 0 && (
              <div className={`mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 ${details.length % 3 === 0 ? 'lg:grid-cols-3' : ''}`}>
                {details.map((a, i) => (
                  <Reveal key={a.title} delay={(i % 3) * 100}>
                    <Sheet a={a} n={e.documentation.indexOf(a) + 1} onOpen={() => lb.open(indexOf(a))} />
                  </Reveal>
                ))}
              </div>
            )}
            {s.legend && (
              <Reveal className="mt-16">
                <p className={`${text.mono} text-text-sub-2`}>From the legend</p>
                <ul className="mt-4 flex list-none flex-wrap gap-2 p-0">
                  {s.legend.map((l) => (
                    <li key={l} className="inline-flex items-center gap-2 rounded-full border border-fg/10 bg-card px-3.5 py-1.5 text-[13px] leading-[1.4]">
                      <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ background: s.colour }} />
                      {l}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </Part>
          {e.board?.after === s.id && (
            <Part n={next()} label={e.board.label ?? 'Circuits and systems'} id="board" title={e.board.title} wide tone="bg-page">
              <p className="m-0 mb-12 max-w-[44rem] text-[18px] leading-[1.6] md:mb-16 md:text-[20px]">{e.board.intro}</p>
              <BoardBreakdown board={e.board} />
            </Part>
          )}
          </Fragment>
        )
      })}

      {/* D — Engineering drawings and documentation. */}
      <Part n={next()} {...L('drawings', 'Drawings and documentation', 'The drawings are the work.')} id="drawings" wide tone="bg-page">
        {e.comparison && (
          <Reveal as="figure" className="m-0 mb-16 md:mb-20">
            <div className="grid gap-4 md:grid-cols-2 md:gap-6">
              {[e.comparison.left, e.comparison.right].map((a) => (
                <button
                  key={a.title}
                  type="button"
                  onClick={() => lb.open(indexOf(a))}
                  aria-label={`Inspect ${a.title}`}
                  className="relative block w-full cursor-zoom-in plan-glow overflow-hidden rounded-[14px] border border-fg/[0.08] bg-card text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06B211]"
                  style={{ aspectRatio: `${a.width} / ${a.height}` }}
                >
                  <ArtefactImage a={a} sizes="(min-width: 768px) 50vw, 100vw" />
                  <span className={`absolute top-3 left-3 rounded-full border border-fg/10 bg-white/95 px-3 py-1.5 ${text.mono} text-[10px] text-text-main`}>{a.title}</span>
                </button>
              ))}
            </div>
            <figcaption className="mt-4 text-[14px] leading-[1.55] text-text-sub-1">{e.comparison.caption}</figcaption>
          </Reveal>
        )}
        <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 md:gap-y-16">
          {rest.map((a, i) => (
            <Reveal key={`${a.title}-${i}`} delay={(i % 2) * 120}>
              <Sheet a={a} n={sheetNo(a, i)} onOpen={() => lb.open(indexOf(a))} />
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-16 md:mt-20">
          <p className={`${text.mono} text-text-sub-2`}>Documentation set</p>
          <table className="mt-4 w-full border-collapse text-left text-[14px] leading-[1.5]">
            <thead className="sr-only">
              <tr>
                <th>Document</th>
                <th>Kind</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(e.designs ? e.documentation.filter((a) => a.kind === 'Drawing') : e.documentation).map((a, i) => (
                <tr key={`${a.title}-${i}`} className="border-t border-fg/10">
                  <td className="py-3 pr-4 font-mono text-[11px] text-text-sub-2">{n2(i + 1)}</td>
                  <td className="w-full py-3 pr-4">{a.title}</td>
                  <td className="py-3 pr-4 whitespace-nowrap text-text-sub-1">{a.kind}</td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-2 text-text-main">
                      <span aria-hidden className="size-1.5 rounded-full" style={{ background: GREEN }} />
                      Included
                    </span>
                  </td>
                </tr>
              ))}
              {e.unpublished?.map((u) => (
                <tr key={u} className="border-t border-fg/10 text-text-sub-2">
                  <td className="py-3 pr-4 font-mono text-[11px]">—</td>
                  <td className="w-full py-3 pr-4">{u}</td>
                  <td className="py-3 pr-4" />
                  <td className="py-3 text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-2">
                      <span aria-hidden className="size-1.5 rounded-full border border-current" />
                      Not published
                    </span>
                  </td>
                </tr>
              ))}
              <tr className="border-t border-fg/10" />
            </tbody>
          </table>
        </Reveal>
      </Part>

      {/* E — Circuit and system details, read straight from the drawing. */}
      {(p.study?.circuits || e.systems) && (
        <Part n={next()} label="Circuits and system" id="system" title="One board, three kinds of circuit." wide>
          {p.study?.circuits && (
            <Reveal>
              <CircuitExplorer id="study-circuits" />
            </Reveal>
          )}
          {e.systems && (
            <div className="mt-14 grid gap-px overflow-hidden rounded-[16px] border border-fg/[0.08] bg-fg/[0.08] sm:grid-cols-2 lg:grid-cols-4">
              {e.systems.map((s, i) => (
                <Reveal key={s.label} delay={i * 90} className="flex flex-col bg-surface p-6 md:p-7">
                  <span aria-hidden className="h-0 w-10 border-t-[2.5px] border-dashed" style={{ borderColor: s.colour }} />
                  <p className="mt-6 text-[19px] leading-[1.2] font-medium tracking-[-0.015em]">{s.label}</p>
                  <ul className="mt-4 space-y-2 text-[14px] leading-[1.5] text-text-sub-1">
                    {s.items.map((it) => (
                      <li key={it} className="flex gap-2.5">
                        <span aria-hidden className="mt-[0.6em] h-px w-2.5 shrink-0 bg-fg/30" />
                        {it}
                      </li>
                    ))}
                  </ul>
                  <p className={`mt-auto pt-6 ${text.mono} text-[10px] text-text-sub-2`}>{s.note}</p>
                </Reveal>
              ))}
            </div>
          )}
          <p className="mt-6 max-w-[48rem] text-[13px] leading-[1.55] text-text-sub-2">
            Circuit types, fittings and outlet ratings are as defined on the drawing's own legend. Cable sizes, protective devices and circuit schedules are not part of the published documentation.
          </p>
        </Part>
      )}

      {/* F — Design development. */}
      {(p.study?.compare || presentation) && (
        <Part n={next()} label="Design development" id="development" title="From a sketch to a sheet anyone can build from." wide tone="bg-page">
          <div className="grid gap-16">
            {p.study?.compare && (
              <Reveal>
                <CompareFigure c={p.study.compare} />
              </Reveal>
            )}
            {presentation && (
              <Reveal as="figure" className="m-0">
                <button
                  type="button"
                  onClick={() => lb.open(gallery.findIndex((g) => g.item.title === 'Presentation sheet'))}
                  aria-label="Inspect the presentation sheet"
                  className="block w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06B211]"
                >
                  <EngineeringPlanArt className="mx-auto w-full max-w-[1100px]" />
                </button>
                <figcaption className="mx-auto mt-4 max-w-[1100px] text-[14px] leading-[1.55] text-text-sub-1">
                  The same layout, redrawn as a presentation sheet: walls, fittings and every circuit, colour-coded as on the original, with its legend and title block.
                </figcaption>
              </Reveal>
            )}
          </div>
        </Part>
      )}

      {/* G — Final outcome: the space the drawing serves. */}
      {e.outcome && (
        <Part n={next()} {...L('outcome', 'The outcome', e.outcome.title + '.')} id="outcome" wide>
          <Reveal>
            {e.outcome.video ? (
              <VideoSheet a={{ ...e.outcome, video: e.outcome.video }} n={e.documentation.length + 1} onOpen={() => lb.open(indexOf(e.outcome!))} />
            ) : (
              <Sheet a={e.outcome} n={e.documentation.length + 1} large onOpen={() => lb.open(indexOf(e.outcome!))} />
            )}
          </Reveal>
          {p.outcome && <p className="mt-10 max-w-[44rem] text-[18px] leading-[1.6] md:text-[20px]">{p.outcome}</p>}
        </Part>
      )}

      {/* The outcome, for a project documented by its drawings alone: what was delivered, stated plainly. */}
      {!e.outcome && e.delivered && (
        <Part n={next()} {...L('outcome', 'The outcome', 'What was delivered.')} id="outcome">
          {p.outcome && <p className="m-0 text-[18px] leading-[1.6] md:text-[20px]">{p.outcome}</p>}
          <ul className={`list-none border-t border-fg/10 p-0 ${p.outcome ? 'mt-10' : 'm-0'}`}>
            {e.delivered.map((d) => (
              <li key={d} className="flex gap-3 border-b border-fg/10 py-3.5 text-[15px] leading-[1.55]">
                <span aria-hidden className="mt-[0.55em] size-1.5 shrink-0 rounded-full" style={{ background: GREEN }} />
                {d}
              </li>
            ))}
          </ul>
        </Part>
      )}

      {/* The project film: the study's own, else the project's Film (the admin's Film field). Without either, no section. */}
      {film && (
        <section aria-labelledby="film-title" className="bg-[#081609] text-white" data-asset="PROJECT_FILM">
          <div className={`${wrap} py-20 md:py-28`}>
            <h2 id="film-title" className="m-0">
              <Label n={n2(next())} light>
                Project film
              </Label>
            </h2>
            <Reveal as="figure" className="m-0 mt-10">
              <div className="relative aspect-video overflow-hidden rounded-[14px] border border-white/10 bg-black md:rounded-[18px]">
                {embedOf(film.src) ? (
                  <iframe
                    src={embedOf(film.src)!.embed}
                    title={film.caption}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="absolute inset-0 size-full border-0"
                  />
                ) : /\.gif(\?|#|$)/i.test(film.src) ? (
                  <img src={film.src} alt={film.caption} loading="lazy" className="absolute inset-0 size-full object-contain" />
                ) : (
                  <CaseFilm key={film.src} src={film.src} poster={film.poster} label={film.caption} pill={{ circle: 'bg-[#06B211]', text: 'text-[#081609]' }} />
                )}
              </div>
              <figcaption className="mt-4 text-[14px] leading-[1.55] text-white/70">{film.caption}</figcaption>
            </Reveal>
          </div>
        </section>
      )}

      {/* H — Gallery: every artefact, one click from full screen. */}
      <Part n={next()} label="Project gallery" id="gallery" title="Every artefact, in one place." wide tone="bg-page">
        <ul className="grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {gallery.map((g, i) => (
            <li key={`${g.item.title}-${i}`}>
              <button
                type="button"
                onClick={() => lb.open(i)}
                className="group block w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06B211]"
              >
                <span className="relative block aspect-[2/1] overflow-hidden rounded-[10px] border border-fg/[0.08] plan-glow bg-white md:rounded-[12px]">
                  {g.artefact ? (
                    <span className="absolute inset-0 block transition-transform duration-700 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.03]">
                      <ArtefactImage a={g.artefact} sizes="(min-width: 1024px) 25vw, 50vw" />
                    </span>
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center p-2">
                      <EngineeringPlanArt className="w-full !rounded-[6px] !border-0" />
                    </span>
                  )}
                </span>
                <span className="mt-3 flex items-baseline gap-2 text-[13px] leading-[1.4]">
                  <span className="font-mono text-[10px] text-text-sub-2">{n2(i + 1)}</span>
                  <span className="font-medium text-text-main">{g.item.title}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {e.pendingVisuals && (
          <div className="mt-12">
            <p className={`${text.mono} text-text-sub-2`}>Visualisations to come</p>
            <ul className="mt-4 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-3 md:gap-4">
              {e.pendingVisuals.map((v) => (
                <li key={v} data-asset="RENDER_PENDING" className="flex aspect-[16/10] flex-col items-center justify-center gap-2 rounded-[12px] border border-dashed border-fg/20 bg-white p-4 text-center">
                  <span className="text-[13px] leading-[1.4] font-medium text-text-main">{v}</span>
                  <span className="font-mono text-[10px] tracking-[0.16em] text-text-sub-2 uppercase">In preparation</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-[48rem] text-[13px] leading-[1.55] text-text-sub-2">
              This project is shown through its drawings. Any visualisations added later will be labelled as renders, not photographs of the completed building.
            </p>
          </div>
        )}
      </Part>

      {/* Gallery media added in the admin; left out when there is none. */}
      <ProjectGallery items={p.gallery} title="More from the project." />

      {/* I — More from Aurel Engineering: published projects first, then the temporary placeholders. */}
      <RelatedProjects division="engineering" currentSlug={p.slug} />
      {lb.view}
    </PageShell>
  )
}
