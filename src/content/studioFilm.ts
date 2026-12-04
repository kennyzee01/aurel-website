/**
 * The film in the Studio page's "What we do" section (sections/ServicesFilm.tsx): one film, the same for every service,
 * in two versions. `desktop` (portrait, 9:16) plays from the large-screen layout up (1024 px wide), `mobile`
 * (landscape, 16:9) below it. A version left empty falls back to the other; with both empty the section shows no film.
 *
 * Edited in the admin: Pages › Studio › Services › Showcase film (collection `studioFilm`). `_removed_*` keep a removed
 * file so it can be restored.
 */
export type FilmVersion = { src: string; poster?: string; _removed_src?: string }

export type StudioFilm = { title: string; desktop: FilmVersion; mobile: FilmVersion }

export const STUDIO_FILM: StudioFilm = {
  title: 'Aurel — Every product begins with someone',
  desktop: { src: '/media/studio/what-we-do/aurel-film-9x16.mp4', poster: '/media/studio/what-we-do/aurel-film-9x16-poster.webp' },
  mobile: { src: '/media/studio/what-we-do/aurel-film-16x9.mp4', poster: '/media/studio/what-we-do/aurel-film-16x9-poster.webp' },
}
