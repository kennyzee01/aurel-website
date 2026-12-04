import type { CSSProperties, ReactNode } from 'react'
import { Reveal } from '../components/CaseStudyKit'
import { RelatedProjects } from '../components/RelatedProjects'
import { ProjectGallery } from '../components/ProjectGallery'
import { CompareSlider } from '../components/CompareSlider'
import { CircuitExplorer } from '../components/EngineeringDrawings'
import { DisciplineTag, Label, Media, PageShell, Pending, text, useInView, wrap } from '../components/PageKit'
import { DISCIPLINES, type Project } from '../content/projects'
import { Words } from '../components/Motion'
import { embedOf, isVideoSrc } from '../cms/media'
import { CaseFilm } from '../components/CaseFilm'
import { ProjectPresentation } from '../components/ProjectPresentation'
import { MediaView } from '../components/ProjectMedia'
import { GALLERY_PLAYBACK } from '../content/media'

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

/**
 * The shared case-study page (/works/:slug). Every section reads from content/projects.ts. A section whose content
 * has not been supplied yet stays in place as a clearly marked gap, so the structure is visible and nothing is invented.
 */
export function CaseStudyPage({ project: p }: { project: Project }) {
  const d = DISCIPLINES[p.discipline]
  const s = p.study ?? {}
  const portrait = p.image.height > p.image.width

  const sections: Array<{ label: string; hint: string; body?: ReactNode }> = [
    { label: 'Overview', hint: 'What the project is, who it is for and what it covers.', body: s.overview ?? p.summary },
    { label: 'The brief', hint: 'The problem or opportunity, in the client’s terms.', body: s.brief ?? p.problem },
    { label: 'Approach', hint: 'How the problem was framed and which direction was chosen, and why.', body: s.approach },
    {
      label: 'Process',
      hint: 'The main stages of the work.',
      body: s.process && (
        <ol className="space-y-4">
          {s.process.map((step, i) => (
            <li key={step} className="grid grid-cols-[2.5rem_1fr] gap-2">
              <span className="pt-1 font-mono text-[11px] text-text-sub-2">{String(i + 1).padStart(2, '0')}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      ),
    },
  ]

  return (
    <PageShell
      title={`${p.title} — ${d.name} case study`}
      description={p.summary ?? `${p.title}: a ${p.type.toLowerCase()} project by ${d.name}.`}
      cta={{ heading: 'Have a problem in mind?', subject: `Project enquiry (via the ${p.title} case study)` }}
    >
      {/* Hero */}
      <section aria-labelledby="page-title" className="bg-page" style={{ '--accent': d.accent } as CSSProperties}>
        <div className={`${wrap} pt-8 pb-14 md:pt-14 md:pb-20`}>
          <p className={`hero-rise flex flex-wrap items-center gap-x-3 gap-y-2 ${text.mono} text-text-sub-1`} style={delay(0)}>
            <a href={d.href} className="text-text-main hover:underline">
              {d.name}
            </a>
            <span aria-hidden className="h-px w-8 bg-fg/20" />
            <a href="/works" className="hover:text-text-main hover:underline">
              Works
            </a>
            <span aria-hidden className="h-px w-8 bg-fg/20" />
            <span>Case study</span>
          </p>
          <div className="mt-8 grid gap-8 md:mt-12 lg:grid-cols-12 lg:items-end lg:gap-x-10">
            <h1 id="page-title" className={`lg:col-span-7 ${text.title}`}>
              <Words start={80} step={50}>
                {p.title}
              </Words>
            </h1>
            <p className={`lg:col-span-5 ${text.lede}`}>
              {p.summary ? (
                <Words start={330} step={14}>
                  {p.summary}
                </Words>
              ) : (
                <Pending>Project summary to be supplied</Pending>
              )}
            </p>
          </div>
          <dl className="hero-rise mt-12 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-fg/10 pt-5 md:grid-cols-4" style={delay(650)}>
            <div>
              <dt className={`${text.mono} text-[10px] text-text-sub-2`}>Discipline</dt>
              <dd className="mt-2">
                <DisciplineTag discipline={p.discipline} />
              </dd>
            </div>
            <div>
              <dt className={`${text.mono} text-[10px] text-text-sub-2`}>Type</dt>
              <dd className="mt-2 text-[14px] leading-[1.4]">{p.type}</dd>
            </div>
            <div className="col-span-2">
              <dt className={`${text.mono} text-[10px] text-text-sub-2`}>Deliverables</dt>
              <dd className="mt-2 text-[14px] leading-[1.4]">{p.deliverables?.join(', ') ?? <Pending />}</dd>
            </div>
          </dl>
        </div>
        {/* Without a cover (a project started from its presentation), the opening has no picture of its own. */}
        {p.image.src ? (
          <div className={`${wrap} pb-20 md:pb-28`}>
            <div
              className={`cs-enter-wipe relative mx-auto overflow-hidden rounded-[20px] border border-fg/[0.06] md:rounded-[28px] ${portrait ? 'aspect-[4/5] max-w-[560px]' : ''}`}
              style={{ ...delay(250), aspectRatio: portrait ? undefined : `${p.image.width} / ${p.image.height}`, background: p.image.bg ?? '#f0f0f0' }}
            >
              <Media image={p.image} eager sizes="100vw" />
            </div>
          </div>
        ) : (
          <div className="pb-8 md:pb-12" />
        )}
      </section>

      {p.presentation?.src && (
        <section aria-label="Project presentation" className="bg-page">
          <Reveal className={`${wrap} pb-20 md:pb-28`}>
            <ProjectPresentation p={p.presentation} name={p.title} />
          </Reveal>
        </section>
      )}

      {/* Story */}
      <section aria-label="The project" className="bg-surface">
        <div className={`${wrap} py-24 md:py-32`}>
          <div className="mx-auto max-w-[1000px]">
            {sections.map((sec, i) => (
              <Reveal key={sec.label} className="grid gap-5 border-t border-fg/10 py-10 md:grid-cols-[14rem_1fr] md:gap-10 md:py-14">
                <h2>
                  <Label n={String(i + 1).padStart(2, '0')}>{sec.label}</Label>
                </h2>
                <div className="text-[18px] leading-[1.6] text-text-main md:text-[20px]">
                  {sec.body ?? (
                    <div className="rounded-[14px] border border-dashed border-fg/20 px-5 py-4">
                      <Pending>{sec.label} to be supplied</Pending>
                      <p className="mt-2 text-[14px] leading-[1.5] text-text-sub-2">{sec.hint}</p>
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Work: interactive drawings, comparisons and figures */}
      <section aria-labelledby="deliverables-title" className="bg-page">
        <div className={`${wrap} py-24 md:py-32`}>
          <Reveal className="mx-auto max-w-[1000px]">
            <Label n={String(sections.length + 1).padStart(2, '0')}>Deliverables</Label>
            <h2 id="deliverables-title" className={`mt-8 ${text.h2}`}>
              The work itself.
            </h2>
          </Reveal>
          <div className="mx-auto mt-14 flex max-w-[1240px] flex-col gap-20">
            {s.circuits && (
              <Reveal>
                <p className={`${text.mono} mb-5 text-text-sub-2`}>Follow a circuit</p>
                <CircuitExplorer id="case-circuits" />
              </Reveal>
            )}
            {s.compare && <Compare c={s.compare} />}
            {s.figures?.map((f) => (
              <Reveal as="figure" key={f.src} className="m-0">
                <div className="relative overflow-hidden rounded-[18px] border border-fg/[0.06]" style={{ aspectRatio: `${f.width} / ${f.height}`, background: f.bg }}>
                  <Media image={f} sizes="(min-width: 1240px) 1240px, 100vw" />
                </div>
                <figcaption className="mt-4 text-[14px] text-text-sub-1">{f.caption}</figcaption>
              </Reveal>
            ))}
            {!s.circuits && !s.compare && !s.figures?.length && (
              <div className="mx-auto w-full max-w-[1000px] rounded-[14px] border border-dashed border-fg/20 px-5 py-4">
                <Pending>Process images and final deliverables to be supplied</Pending>
              </div>
            )}
          </div>

          <div className="mx-auto mt-24 grid max-w-[1000px] gap-5 border-t border-fg/10 pt-10 md:grid-cols-[14rem_1fr] md:gap-10">
            <h2>
              <Label n={String(sections.length + 2).padStart(2, '0')}>Outcome</Label>
            </h2>
            <div className="text-[18px] leading-[1.6] md:text-[20px]">
              {p.outcome ?? (
                <div className="rounded-[14px] border border-dashed border-fg/20 px-5 py-4">
                  <Pending>Outcome to be confirmed</Pending>
                  <p className="mt-2 text-[14px] leading-[1.5] text-text-sub-2">Only verified results are published here.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* The project's Film (the admin's Film field), when it has one: optional, so without it there's no section. */}
      {p.video?.src && (
        <section aria-labelledby="film-title" className="bg-page">
          <div className={`${wrap} pb-24 md:pb-32`}>
            <Reveal className="mx-auto max-w-[1000px]">
              <Label n={String(sections.length + 3).padStart(2, '0')}>Film</Label>
              <h2 id="film-title" className={`mt-8 ${text.h2}`}>
                {p.title} in motion.
              </h2>
            </Reveal>
            <Reveal as="figure" className="mx-auto mt-14 max-w-[1240px]">
              <div className="relative aspect-video overflow-hidden rounded-[18px] bg-black">
                {isVideoSrc(p.video.src) && !embedOf(p.video.src) && !/\.gif(\?|#|$)/i.test(p.video.src) ? (
                  <CaseFilm key={p.video.src} src={p.video.src} poster={p.video.poster} label={`The ${p.title} film`} pill={{ circle: 'bg-[#010172]', text: 'text-[#000010]' }} />
                ) : (
                  <MediaView src={p.video.src} poster={p.video.poster} pb={GALLERY_PLAYBACK} title={`The ${p.title} film`} fit="contain" className="absolute inset-0 size-full" />
                )}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      <ProjectGallery items={p.gallery} title={`More from ${p.title}.`} />

      {/* More from the division: published projects, then temporary placeholders. */}
      <RelatedProjects division={p.discipline} currentSlug={p.slug} />
    </PageShell>
  )
}

function Compare({ c }: { c: NonNullable<NonNullable<Project['study']>['compare']> }) {
  const [ref, seen] = useInView<HTMLElement>(0.4)
  const portrait = c.height > c.width
  return (
    <figure ref={ref} className={`m-0 w-full ${portrait ? 'mx-auto max-w-[460px]' : ''}`}>
      <CompareSlider wireframe={c.wireframe} product={c.product} width={c.width} height={c.height} wireframeAlt={c.wireframeAlt} productAlt={c.productAlt} show={seen} className="rounded-[16px] border border-fg/[0.08] bg-card" />
      <figcaption className="mt-4 text-[14px] text-text-sub-1">{c.caption}</figcaption>
    </figure>
  )
}
