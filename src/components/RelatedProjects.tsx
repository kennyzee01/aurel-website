import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { DISCIPLINES, RELATED_PLACEHOLDERS, projectsFor, type Discipline, type ProjectImage } from '../content/projects'
import { Media, text, wrap } from './PageKit'
import { STUDIO_CASES } from '../content/studio'
import { picSrc } from '../content/studio/types'

export type RelatedItem = { key: string; title: string; category: string; href?: string; image?: ProjectImage }

/**
 * The cards for a division's "Other projects" row: its published projects (except the one being viewed), then that
 * division's temporary placeholders. Add a project to PROJECTS and it appears here; nothing in the component changes.
 */
export function relatedItems(division: Discipline, currentSlug?: string): RelatedItem[] {
  const published = projectsFor(division)
    .filter((o) => o.slug !== currentSlug && (division !== 'engineering' || o.engineering))
    .map((o) => ({
      key: o.slug,
      title: o.title,
      category: o.engineering?.services[0] ?? o.type.split(' · ')[0],
      href: o.href,
      image: o.engineering?.preview ?? o.image,
    }))
  // Studio case studies built on the shared template (content/studio).
  const cases =
    division === 'studio'
      ? STUDIO_CASES.filter((c) => c.slug !== currentSlug).map((c) => ({
          key: c.slug,
          title: c.name,
          category: c.category,
          href: `/studio/${c.slug}`,
          image: { src: picSrc(c.slug, c.card, c.card.widths?.[0]), alt: '', width: c.card.w, height: c.card.h, fit: 'contain' as const, bg: c.theme.tint },
        }))
      : []
  const placeholders = RELATED_PLACEHOLDERS[division].map((x) => ({ key: `placeholder-${x.title}`, ...x }))
  return [...published, ...cases, ...placeholders]
}

/**
 * "More from Aurel Studio / Engineering": one row of project cards that scrolls sideways (arrows, swipe or trackpad).
 * Each arrow moves one card and is muted at its end of the row; both hide when every card fits. The division's accent
 * marks the eyebrow and the focus and hover states. An item without `href` is a placeholder (not a link).
 */
export function RelatedProjects({ division, currentSlug, className = 'bg-surface' }: { division: Discipline; currentSlug?: string; className?: string }) {
  const d = DISCIPLINES[division]
  const items = relatedItems(division, currentSlug)
  const id = `related-${division}`
  const track = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: true })
  const measure = useCallback(() => {
    const t = track.current
    if (!t) return
    setEdge({ start: t.scrollLeft <= 2, end: t.scrollLeft + t.clientWidth >= t.scrollWidth - 2 })
  }, [])
  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure, items.length])
  const go = (dir: 1 | -1) => {
    const t = track.current
    const card = t?.firstElementChild as HTMLElement | null
    if (!t || !card) return
    const gap = parseFloat(getComputedStyle(t).columnGap) || 0
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    t.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: smooth ? 'smooth' : 'auto' })
  }
  if (!items.length) return null
  const focus = 'focus-visible:outline-2 focus-visible:outline-[var(--accent)]'
  const arrow = `flex size-11 cursor-pointer items-center justify-center rounded-full border border-fg/10 text-text-sub-1 transition-colors hover:border-[var(--accent)] hover:text-text-main ${focus} focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-35 disabled:hover:border-fg/10 disabled:hover:text-text-sub-1`
  return (
    <section aria-labelledby={`${id}-title`} className={`text-text-main ${className}`} style={{ '--accent': d.accent } as CSSProperties}>
      <div className={`${wrap} py-20 md:py-28`}>
        <div className="flex items-end justify-between gap-6 border-t border-fg/15 pt-6">
          <div>
            <p className={`${text.mono} m-0 flex items-center gap-2.5 text-text-sub-2`}>
              <span aria-hidden className="size-1.5 rounded-full bg-[var(--accent)]" />
              More from {d.name}
            </p>
            <h2 id={`${id}-title`} className={`m-0 mt-5 ${text.h3}`}>
              Other projects
            </h2>
          </div>
          <div className={`flex shrink-0 gap-2 ${edge.start && edge.end ? 'invisible' : ''}`}>
            <button type="button" aria-label="Previous projects" aria-controls={`${id}-track`} disabled={edge.start} onClick={() => go(-1)} className={arrow}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-current stroke-2">
                <path d="m15 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button type="button" aria-label="Next projects" aria-controls={`${id}-track`} disabled={edge.end} onClick={() => go(1)} className={arrow}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-current stroke-2">
                <path d="m9 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
        <ul id={`${id}-track`} ref={track} onScroll={measure} className="no-scrollbar mt-10 flex snap-x snap-mandatory list-none gap-4 overflow-x-auto p-0 md:mt-12 md:gap-6">
          {items.map((it) => {
            const body = (
              <>
                <span className="relative block aspect-[4/3] overflow-hidden rounded-[14px] border border-fg/[0.08] bg-tint-2" style={it.image?.bg ? { background: it.image.bg } : undefined}>
                  {it.image ? (
                    <Media image={{ ...it.image, alt: '' }} sizes="(min-width: 1024px) 38vw, 80vw" className="transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
                  ) : (
                    // Placeholder thumbnail: a faint drawing grid until the project has a picture.
                    <span
                      aria-hidden
                      className="absolute inset-0"
                      style={{ backgroundImage: 'linear-gradient(rgba(0,0,16,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,16,0.05) 1px, transparent 1px)', backgroundSize: '28px 28px', backgroundPosition: 'center' }}
                    />
                  )}
                </span>
                <span className={`mt-5 block ${text.mono} text-text-sub-2`}>{it.category}</span>
                <span className="mt-3 block text-[20px] leading-[1.2] font-medium tracking-[-0.02em] text-text-main md:text-[22px]">{it.title}</span>
              </>
            )
            return (
              <li key={it.key} className="w-[78%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/2.6)]">
                {it.href ? (
                  <a href={it.href} className={`group block ${focus} focus-visible:outline-offset-8`}>
                    {body}
                  </a>
                ) : (
                  <div>{body}</div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
