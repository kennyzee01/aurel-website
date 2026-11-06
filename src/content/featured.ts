/**
 * The homepage's Featured work. Studio case studies shown after the division's own projects, in this order (managed in
 * the admin: Projects, "Featured on homepage"). Projects from content/projects are featured unless marked
 * `_featured: false`.
 */
export const FEATURED_STUDIO_CASES: string[] = ['grouby', 'dreamfund', 'passpadi', 'homiez', 'ag-luxury']

export const isFeatured = (p: object) => (p as { _featured?: boolean })._featured !== false
