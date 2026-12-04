/*
  Project media, shared by every kind of project (content/projects.ts and the Studio case studies in content/studio).

  A `src` is a file the site serves (/assets/…, /uploads/…), a direct link to an image, GIF or video file hosted
  elsewhere, or a YouTube or Vimeo link (played in the platform's own player). See cms/media.ts for how each is told
  apart. An empty `src` means "no media": the site leaves it out.
*/

/** How a video plays. Each is optional; where it is left out the spot's own default applies (see `playback`). */
export type Playback = {
  autoplay?: boolean
  loop?: boolean
  muted?: boolean
  controls?: boolean
}

/**
 * A project's film: the media that represents it in the homepage's Featured Work player. A video file, a GIF, or a
 * YouTube/Vimeo link, with a poster shown while it loads (and instead of it where it can't play). Never the cover
 * image: a project without a film shows its cover as a still, marked "Film coming soon".
 */
export type FilmMedia = Playback & { src: string; poster?: string }

/** One piece of a project's gallery (shown at the end of its case study), or of a case-study section. */
export type GalleryItem = Playback & {
  src: string
  /** For screen readers. Images only. */
  alt?: string
  caption?: string
  /** Still shown before a video plays. */
  poster?: string
}

/**
 * The playback a spot uses: its defaults, overridden by what the media sets. Featured Work previews default to
 * autoplay, loop and muted, without controls; gallery videos to controls only.
 */
export function playback(m: Playback | undefined, defaults: Required<Playback>): Required<Playback> {
  return {
    autoplay: m?.autoplay ?? defaults.autoplay,
    loop: m?.loop ?? defaults.loop,
    muted: m?.muted ?? defaults.muted,
    controls: m?.controls ?? defaults.controls,
  }
}

export const FILM_PLAYBACK: Required<Playback> = { autoplay: true, loop: true, muted: true, controls: false }
export const GALLERY_PLAYBACK: Required<Playback> = { autoplay: false, loop: false, muted: false, controls: true }
