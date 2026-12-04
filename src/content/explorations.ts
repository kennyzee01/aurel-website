/**
 * The brands in the homepage marquee: Aurel's own projects, and brands explored in independent (self-initiated)
 * concepts. Spotify and Slack are independent concepts, not clients.
 *
 * Edit this list to replace, add, remove or reorder brands (or use the admin: Homepage → Independent explorations);
 * the marquee adapts.
 * - `brand`: the name. Always kept: it is the text shown when there is no logo, and the logo's accessible name.
 * - `logo`: optional logo image (SVG, PNG with transparency, WebP or JPG) at its own proportions (`width` / `height`,
 *   e.g. its SVG viewBox or its pixel size). Kept when the display switches to the name, so switching back loses
 *   nothing.
 * - `display`: 'logo' shows the logo instead of the name; 'name' shows the name as a text wordmark. Left out, a brand
 *   with a logo shows the logo beside its name (for marks and crests), and one without shows its name. A brand set to
 *   'logo' without a logo falls back to its name.
 * - `logoColour`: 'text' (the default) draws the logo in the wordmark's colour, so a single-colour logo stays legible
 *   in light and dark mode; 'original' keeps the file's own colours.
 * - `href`: optional case-study route. Leave it out until that case study exists: the brand then stays
 *   presentational rather than linking somewhere unfinished.
 */
export type Exploration = {
  brand: string
  logo?: { src: string; width: number; height: number }
  display?: 'logo' | 'name'
  logoColour?: 'text' | 'original'
  href?: string
}

/** What a brand shows: its logo only when chosen and present; otherwise its name. */
export const showsLogo = (e: Exploration) => e.display === 'logo' && !!e.logo?.src

const B = '/assets/brands'

/*
  Logos: Spotify and Slack are their official logos. Grouby, Aura, Savora, Dreamfund and Glorious Kiddies Schools (GKS)
  are the projects' own logos, taken from their project files; Nexora shows the mark from its site beside its name.
  Passpadi and Noma have no logo file yet, so they show their names. Replace any of them in the admin.
*/
export const EXPLORATIONS: Exploration[] = [
  { brand: 'Spotify', logo: { src: `${B}/spotify.svg`, width: 559, height: 168 }, display: 'logo' },
  { brand: 'Slack', logo: { src: `${B}/slack.svg`, width: 498, height: 127 }, display: 'logo' },
  { brand: 'Grouby', logo: { src: `${B}/grouby.webp`, width: 682, height: 180 }, display: 'logo' },
  { brand: 'Passpadi', display: 'name' },
  // A mark rather than a wordmark: shown beside the name.
  { brand: 'Nexora', logo: { src: `${B}/nexora-mark.svg`, width: 20, height: 20 } },
  { brand: 'Aura', logo: { src: `${B}/aura.webp`, width: 757, height: 240 }, display: 'logo' },
  { brand: 'Noma', display: 'name' },
  { brand: 'Savora', logo: { src: `${B}/savora.webp`, width: 795, height: 238 }, display: 'logo' },
  // Glorious Kiddies Schools: its crest beside its short name.
  { brand: 'GKS', logo: { src: `${B}/gks.webp`, width: 491, height: 400 } },
  { brand: 'Dreamfund', logo: { src: `${B}/dreamfund.svg`, width: 100, height: 18 }, display: 'logo' },
]
