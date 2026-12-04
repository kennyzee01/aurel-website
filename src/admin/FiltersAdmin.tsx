import { useState } from 'react'
import { ALL_FILTER, filterId, type PortfolioFilter } from '../content/filters'
import { DISCIPLINES, type Discipline } from '../content/projects'
import { records, type Item } from './portfolioData'
import { collection, setCollection, useAdmin } from './store'
import { Btn, Icon, confirmAction, cx, inputCls, toast } from './ui'

/*
  Projects › Filters: each division's portfolio filters (collection `portfolioFilters`, content/filters.ts), shown after
  "All" on the division's page and in the homepage showcase. Filters are added, renamed, reordered and deleted here;
  projects are put under them in each project's Overview (its `categories` hold filter ids, so a rename never loses them).
*/

type Filters = Record<Discipline, PortfolioFilter[]>

const DIVISION_NAMES: Record<Discipline, string> = { studio: 'Aurel Studio', engineering: 'Aurel Engineering' }

const swap = <T,>(a: T[], i: number, j: number) => {
  const n = [...a]
  ;[n[i], n[j]] = [n[j], n[i]]
  return n
}

/** The projects of a division under a filter, with the filters each one shows today (a case study may read its own from its category). */
const projectsUnder = (division: Discipline, id: string) => records().filter((r) => r.division === division && r.project.categories.includes(id))

/**
 * Deletes a filter and takes it off its projects, which keep every other filter and stay published (still under
 * "All"). Projects are written with the filters they show today, minus this one.
 */
function deleteFilter(filters: Filters, division: Discipline, f: PortfolioFilter) {
  for (const source of ['projects', 'studioCases'] as const) {
    const under = projectsUnder(division, f.id).filter((r) => r.source === source)
    if (!under.length) continue
    setCollection(
      source,
      collection<Item[]>(source).map((x) => {
        const r = under.find((y) => y.slug === x.slug)
        return r ? { ...x, categories: r.project.categories.filter((c) => c !== f.id) } : x
      }),
      `Removed the ${f.label} filter from its projects`,
    )
  }
  setCollection('portfolioFilters', { ...filters, [division]: filters[division].filter((x) => x.id !== f.id) }, `Deleted the ${DIVISION_NAMES[division]} filter ${f.label}`)
}

/** A filter's name, saved when the field is left (or Enter is pressed); an empty or duplicate name is refused. */
function NameField({ f, taken, onSave }: { f: PortfolioFilter; taken: string[]; onSave: (label: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  const value = draft ?? f.label
  const clean = value.trim()
  const problem = !clean ? 'A filter needs a name.' : taken.includes(clean.toLowerCase()) ? 'Another filter here already has this name.' : ''
  const commit = () => {
    if (draft === null) return
    if (!problem && clean !== f.label) onSave(clean)
    else if (problem) toast(`${problem} Kept “${f.label}”.`, 'error')
    setDraft(null)
  }
  return (
    <div className="min-w-0 flex-1">
      <input
        value={value}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Escape') setDraft(null)
        }}
        aria-label={`Name of the ${f.label} filter`}
        aria-invalid={!!problem || undefined}
        className={cx(inputCls, 'h-9 py-1.5', problem && 'border-[#d92d20]')}
      />
      {problem && draft !== null && <span className="mt-1 block text-[11.5px] text-danger">{problem}</span>}
    </div>
  )
}

function DivisionFilters({ division, filters }: { division: Discipline; filters: Filters }) {
  const list = filters[division]
  const [name, setName] = useState('')
  const save = (next: PortfolioFilter[], what: string) => setCollection('portfolioFilters', { ...filters, [division]: next }, what)
  const labels = (except?: string) => list.filter((f) => f.id !== except).map((f) => f.label.toLowerCase())
  const clean = name.trim()
  const addProblem = clean && (labels().includes(clean.toLowerCase()) || clean.toLowerCase() === ALL_FILTER.label.toLowerCase()) ? 'There is already a filter with this name.' : ''
  const add = () => {
    if (!clean || addProblem) return
    save([...list, { id: filterId(clean, filters), label: clean }], `Added the ${DIVISION_NAMES[division]} filter ${clean}`)
    setName('')
    toast(`${clean} added. Put projects under it from each project’s Overview.`)
  }
  return (
    <section className="rounded-[18px] border edge-10 bg-card p-4 sm:p-5">
      <h2 className="m-0 flex items-center gap-2 text-[15px] font-semibold">
        <span aria-hidden className="size-2.5 rounded-full" style={{ background: DISCIPLINES[division].accent }} />
        {DIVISION_NAMES[division]}
      </h2>
      <p className="m-0 mt-1 mb-4 text-[12.5px] leading-[1.5] text-text-sub-2">
        Shown after “All” on the {DIVISION_NAMES[division]} page and in its homepage showcase, in this order. “All” is always first and shows every published project.
      </p>
      <ol className="m-0 list-none space-y-2 p-0">
        <li className="flex items-center gap-2 rounded-[12px] border border-dashed edge-15 px-3 py-2 text-[13px] text-text-sub-1">
          <span className="w-5 text-center font-mono text-[11px] text-text-sub-2">–</span>
          <span className="flex-1 font-medium text-text-main">All</span>
          <span className="text-[12px]">Always first</span>
        </li>
        {list.map((f, i) => {
          const under = projectsUnder(division, f.id)
          return (
            <li key={f.id} className="flex flex-wrap items-start gap-2 rounded-[12px] border edge-10 px-3 py-2 sm:flex-nowrap">
              <span className="mt-2.5 w-5 text-center font-mono text-[11px] text-text-sub-2">{i + 1}</span>
              <NameField f={f} taken={labels(f.id).concat(ALL_FILTER.label.toLowerCase())} onSave={(label) => save(list.map((x) => (x.id === f.id ? { ...x, label } : x)), `Renamed the filter ${f.label} to ${label}`)} />
              <span className="mt-2 shrink-0 text-[12px] text-text-sub-2" title={under.map((r) => r.title).join(', ') || undefined}>
                {under.length ? `${under.length} project${under.length === 1 ? '' : 's'}` : 'No projects yet'}
              </span>
              <span className="flex shrink-0 items-center">
                <Btn size="sm" tone="ghost" title="Move up" aria-label={`Move ${f.label} up`} disabled={i === 0} onClick={() => save(swap(list, i, i - 1), `Reordered the ${DIVISION_NAMES[division]} filters`)}>
                  <Icon name="up" className="size-3.5" />
                </Btn>
                <Btn size="sm" tone="ghost" title="Move down" aria-label={`Move ${f.label} down`} disabled={i === list.length - 1} onClick={() => save(swap(list, i, i + 1), `Reordered the ${DIVISION_NAMES[division]} filters`)}>
                  <Icon name="down" className="size-3.5" />
                </Btn>
                <Btn
                  size="sm"
                  tone="ghost"
                  title="Delete filter"
                  aria-label={`Delete the ${f.label} filter`}
                  onClick={async () => {
                    const ok = await confirmAction({
                      title: `Delete the ${f.label} filter?`,
                      body: under.length
                        ? `${under.length} project${under.length === 1 ? ' is' : 's are'} under it (${under.map((r) => r.title).join(', ')}). ${under.length === 1 ? 'It stays' : 'They stay'} published, under “All” and any other filters; only this filter is taken off. Nothing changes on the website until you publish, and Discard brings it back.`
                        : 'No projects are under it. It leaves the website once you publish.',
                      action: 'Delete filter',
                      danger: true,
                    })
                    if (!ok) return
                    deleteFilter(filters, division, f)
                    toast(`${f.label} deleted.`)
                  }}
                >
                  <Icon name="trash" className="size-3.5" />
                </Btn>
              </span>
            </li>
          )
        })}
      </ol>
      <form
        className="mt-4 flex flex-wrap items-start gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          add()
        }}
      >
        <div className="min-w-[12rem] flex-1">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={division === 'studio' ? 'e.g. Motion Graphics' : 'e.g. Fire safety'} aria-label={`New ${DIVISION_NAMES[division]} filter`} className={inputCls} />
          {addProblem && <span className="mt-1 block text-[11.5px] text-danger">{addProblem}</span>}
        </div>
        <Btn type="submit" disabled={!clean || !!addProblem}>
          <Icon name="plus" className="size-3.5" /> Add filter
        </Btn>
      </form>
    </section>
  )
}

/** Both divisions' filters, side by side: the same controls, separate lists. */
export function FiltersManager() {
  useAdmin()
  const filters = collection<Filters>('portfolioFilters')
  return (
    <div className="space-y-4">
      <p className="m-0 max-w-[75ch] text-[13px] leading-[1.5] text-text-sub-1">
        Each division has its own filters. Add, rename, reorder or delete them here, then put projects under them in each project’s <strong className="font-medium text-text-main">Overview › Filters</strong> (only the division’s own filters are offered). A
        renamed filter keeps its projects. When there are more filters than fit, the website scrolls them sideways on one row.
      </p>
      <div className="grid gap-4 xl:grid-cols-2">
        <DivisionFilters division="studio" filters={filters} />
        <DivisionFilters division="engineering" filters={filters} />
      </div>
    </div>
  )
}
