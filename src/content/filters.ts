import type { Discipline } from './projects'

/**
 * The portfolio filters of each division, in display order after "All": the Studio and Engineering pages' Selected Work
 * and the homepage showcase all read them from here, and a project sits under a filter when its `categories` hold that
 * filter's `id`. Managed in the admin (Projects › Filters, collection `portfolioFilters`).
 *
 * `id` never changes once a filter exists, so renaming one (its `label`) keeps every project under it. The first filters'
 * ids are their original names, as projects stored them before the filters were editable.
 */
export type PortfolioFilter = { id: string; label: string }

/** The first option of every filter: the division's published projects, all of them. */
export const ALL_FILTER: PortfolioFilter = { id: 'All', label: 'All' }

export const PORTFOLIO_FILTERS: Record<Discipline, PortfolioFilter[]> = {
  studio: [
    { id: 'Website', label: 'Website' },
    { id: 'Product', label: 'Product' },
    // Work that was built, not only designed. Tag a project with it alongside Website or Product.
    { id: 'Development', label: 'Development' },
  ],
  engineering: [
    { id: 'Electrical design', label: 'Electrical design' },
    { id: 'Mechanical services', label: 'Mechanical services' },
    { id: 'Solar & power systems', label: 'Solar & power systems' },
  ],
}

/** A new filter's id: from its name, kept unique among both divisions' filters. */
export function filterId(label: string, all: Record<Discipline, PortfolioFilter[]>): string {
  const base =
    label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'filter'
  const taken = new Set([...all.studio, ...all.engineering].map((f) => f.id.toLowerCase()))
  let id = base
  for (let i = 2; taken.has(id); i++) id = `${base}-${i}`
  return id
}

/**
 * Engineering projects saved before the filters were editable carry 'Electrical' / 'Mechanical', and the Engineering
 * page filtered on their services instead. Such a project's filters become the services that are filters, which is what
 * the page showed. Anything already current passes through unchanged.
 */
const LEGACY_ENGINEERING = ['Electrical', 'Mechanical']
export function migrateEngineeringCategories<T extends { discipline?: string; categories?: string[]; engineering?: { services?: string[] } }>(p: T, filters: PortfolioFilter[]): T {
  if (p.discipline !== 'engineering' || !p.categories?.some((c) => LEGACY_ENGINEERING.includes(c))) return p
  const ids = new Set(filters.map((f) => f.id))
  return { ...p, categories: (p.engineering?.services ?? []).filter((s) => ids.has(s)) }
}
