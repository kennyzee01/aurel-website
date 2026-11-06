/**
 * Brands explored in Aurel's independent (self-initiated) design concepts, shown in the homepage marquee.
 * None of these are clients.
 *
 * Edit this list to replace, add, remove or reorder brands; the marquee adapts.
 * - By default a brand shows as a text wordmark in the site's type.
 * - `logo`: optional single-colour logo file (in /public/assets/brands/) shown before the name, at its own
 *   proportions (`width` / `height`, e.g. its SVG viewBox). It takes the wordmark's colour.
 * - `href`: optional case-study route. Leave it out until that case study exists: the brand then stays
 *   presentational rather than linking somewhere unfinished.
 */
export type Exploration = {
  brand: string
  logo?: { src: string; width: number; height: number }
  href?: string
}

export const EXPLORATIONS: Exploration[] = [
  { brand: 'Spotify' },
  { brand: 'Airbnb' },
  { brand: 'Uber' },
  { brand: 'Netflix' },
  { brand: 'Slack' },
  { brand: 'Notion' },
  { brand: 'Figma' },
  { brand: 'Stripe' },
  { brand: 'Apple' },
  { brand: 'YouTube' },
  { brand: 'Duolingo' },
]
