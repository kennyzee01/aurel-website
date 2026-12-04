import { useState, type CSSProperties, type ReactNode } from 'react'
import { Reveal } from '../components/CaseStudyKit'
import { Label, text } from '../components/PageKit'
import { ALL_FILTER, type PortfolioFilter } from '../content/filters'
import { CaseCard, ShowcaseFilter, ShowcasePagination, type Case } from './DivisionShowcase'
import { usePages } from './usePages'

/** One project in a division's Selected Work: its card text, the filters it sits under, and its picture. */
export type WorkItem = {
  key: string
  card: Omit<Case, 'filters' | 'image' | 'contain' | 'mock'>
  filters: string[]
  media: ReactNode
}

/**
 * A division page's Selected Work, shared by Aurel Studio and Aurel Engineering so the two never drift apart.
 *
 * Layout (from the Engineering page): an accent cut-out, rounded at the top, holding a centred header, the white pill
 * filter, four alternating case-study cards per page and the pagination pill. Motion (from the Studio page): each
 * card's image wipes open as it scrolls in, with its text rising just behind, and zooms slowly on hover; changing the
 * filter or page replays it for the new cards. Only the content and the colours differ between divisions.
 */
export function SelectedWork({
  id,
  name,
  accent,
  card,
  panel,
  label,
  title,
  intro,
  filters,
  counts = false,
  items,
}: {
  /** Section id, the hero's "Explore our work" target. */
  id: string
  /** Division name, for the filter's accessible label. */
  name: string
  /** Division accent: the cut-out, and the project labels on the cards. */
  accent: string
  /** Near-black card colour and the image panel behind each picture. */
  card: string
  panel: string
  label: string
  title: ReactNode
  intro: ReactNode
  /** Filter options after "All" (content/filters.ts); items match by id. The filter is shown when there is more than one. */
  filters: PortfolioFilter[]
  /** Show each filter's number of projects. */
  counts?: boolean
  items: WorkItem[]
}) {
  const [filter, setFilter] = useState(ALL_FILTER.id)
  const options = [ALL_FILTER, ...filters]
  const matches = items.filter((it) => filter === ALL_FILTER.id || it.filters.includes(filter))
  const { page, setPage, pages, shown, goTo, panelRef } = usePages(matches)
  const titleId = `${id}-title`
  const panelId = `${id}-panel`

  return (
    <section id={id} aria-labelledby={titleId} className="bg-surface pt-4 md:pt-6" style={{ '--accent': accent } as CSSProperties}>
      <div className="rounded-t-[28px] bg-(--accent) px-4 pt-14 pb-16 sm:px-6 md:rounded-t-[40px] md:px-10 md:pt-20 md:pb-24 xl:px-[100px]">
        <div className="mx-auto max-w-[1240px]">
          <Reveal className="mx-auto flex max-w-[52rem] flex-col items-center text-center">
            <Label ink>{label}</Label>
            <h2 id={titleId} className={`mt-8 max-w-[18ch] ${text.h2}`}>
              {title}
            </h2>
            <p className="mt-6 max-w-[36rem] text-pretty text-[17px] leading-[1.6] text-text-main/80 md:mt-8">{intro}</p>
          </Reveal>

          <div className="mt-12 flex flex-col items-center md:mt-16">
            {options.length > 2 && (
              <ShowcaseFilter
                label={`${name} work`}
                options={options}
                value={filter}
                controls={panelId}
                counts={counts ? Object.fromEntries(options.map((o) => [o.id, o.id === ALL_FILTER.id ? items.length : items.filter((it) => it.filters.includes(o.id)).length])) : undefined}
                onChange={(f) => {
                  setFilter(f)
                  setPage(1)
                }}
              />
            )}
            <div ref={panelRef} key={`${filter}-${page}`} id={panelId} role="tabpanel" className="ew-swap mt-8 flex w-full flex-col gap-5 md:mt-12 md:gap-6">
              {shown.map((it, i) => (
                <CaseCard key={it.key} motion flip={i % 2 === 1} card={card} panel={panel} media={it.media} c={{ ...it.card, filters: it.filters }} />
              ))}
              {shown.length === 0 && (
                <p className="rounded-[24px] border border-white/[0.08] px-6 py-14 text-center text-[16px] text-white/70" style={{ backgroundColor: card }}>
                  No {(options.find((o) => o.id === filter)?.label ?? filter).toLowerCase()} projects are published yet.
                </p>
              )}
            </div>
            <ShowcasePagination page={page} pages={pages} onPage={goTo} />
          </div>
        </div>
      </div>
    </section>
  )
}
