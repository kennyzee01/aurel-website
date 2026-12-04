/**
 * The homepage's Featured Work: the projects shown in its player, by slug, in order. One list for both divisions: each
 * division's selector shows its own projects from it, in this order. Managed in the admin (Projects → Featured Work, or
 * "Show in Featured Work" on a project). Being featured is independent of having a published case study.
 */
export const FEATURED_WORK: string[] = [
  'savora',
  'grouby',
  'dreamfund',
  'noma',
  'nexora',
  'aura',
  'residential-electrical-layout',
  'student-residential-facility',
  'residential-development-services',
  'residential-building-services',
]

/**
 * Content published before the unified list kept featured work in two places: Studio case studies in a slug list
 * (`featured`), and projects featured unless marked `_featured: false`. This rebuilds the single list from them, in the
 * order the homepage showed them (the division's own projects first, then the case studies).
 */
export function migrateFeatured(legacy: string[] | undefined, projects: Array<{ slug: string; discipline: string; _featured?: boolean }>, fallback: string[]) {
  const own = (d: string) => projects.filter((p) => p.discipline === d && p._featured !== false).map((p) => p.slug)
  const cases = (legacy ?? fallback.filter((s) => !projects.some((p) => p.slug === s))).filter((s) => !projects.some((p) => p.slug === s))
  return [...own('studio'), ...cases, ...own('engineering')]
}
