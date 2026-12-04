import type { Playback } from './media'

/**
 * The homepage's Project Videos (sections/PortfolioGallery.tsx): six panels that drift sideways under the hero.
 *
 * Each panel is one project slot. In the row its video plays muted and looping, as a living preview; clicking it opens
 * the expanded player (components/ProjectVideoPlayer.tsx) with sound and controls. `src` is the full film: a video file
 * the site serves (/media/…, /uploads/…), a direct link to a video file elsewhere, or a YouTube/Vimeo link (shown as its
 * poster in the row and played in the platform's player when opened). A slot with no video shows its poster, or the
 * "Video coming soon" placeholder.
 * Managed in the admin: Project Videos › Homepage gallery.
 */
export type GalleryPanel = Playback & {
  src: string
  /** Still shown before the video plays, and instead of it where it can't (reduced motion, data saver, no video). */
  poster?: string
  alt?: string
  /** The project's name, shown under the panel and in the player. Defaults to the linked project's name, then "Project 1" etc. */
  title?: string
  /** Optional: the portfolio project (by slug) the slot shows. The player links to its case study. */
  project?: string
  /**
   * Lighter encodings of `src` for the looping preview in the row (made by scripts/encode-video.mjs): `mp4` (H.264,
   * 960 wide, silent), `webm` (VP9, the same, smaller) and `mobile` (H.264, 640 wide). They belong to one particular
   * `src`, so the admin clears them when the video is replaced; without them the row plays `src` itself.
   */
  preview?: { mp4?: string; webm?: string; mobile?: string }
}

const slot = (n: number): GalleryPanel => {
  const base = `/media/home/project-${n}`
  return {
    src: `${base}.mp4`,
    poster: `${base}.jpg`,
    title: `Project ${n}`,
    preview: { mp4: `${base}-preview.mp4`, webm: `${base}-preview.webm`, mobile: `${base}-preview-sm.mp4` },
  }
}

export const PORTFOLIO_PANELS: GalleryPanel[] = Array.from({ length: 6 }, (_, i) => slot(i + 1))

/** The name a slot shows: its own, else its linked project's (resolved by the caller), else "Project n". */
export const panelName = (panel: GalleryPanel, index: number, projectTitle?: string) => panel.title || projectTitle || `Project ${index + 1}`
