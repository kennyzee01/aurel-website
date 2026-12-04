import type { Discipline } from './projects'

/*
  The Works archive (/works): pieces of work published on their own, without a case study.

  To publish something, add its image(s) to public/assets/works/ (WebP, about 1600px on the long side for
  landscape work and 900px wide for screens) and add one entry below. Newest first: the gallery keeps this order.

    single   one image, shown with its title; opens full screen.
    group    several images under one name (screens of a flow, a set of drawings); shown as one item with its
             cover, and opened as a collection with arrows and a counter.

  An image without `src` is a placeholder: it keeps its proportions and is clearly labelled as such on the page.
  Replace it by adding the file and setting `src`.
*/

export type WorkImage = {
  /** Path under /public. Leave out for a labelled placeholder. */
  src?: string
  width: number
  height: number
  /** What the image shows, for screen readers. */
  alt: string
  /** Background behind images with transparent or white edges. */
  bg?: string
}

type Base = { id: string; title: string; division: Discipline }
export type WorkItem = (Base & { type: 'single'; image: WorkImage }) | (Base & { type: 'group'; images: WorkImage[]; cover?: WorkImage })

/** The image a work is shown by in the gallery. */
export const coverOf = (w: WorkItem): WorkImage => (w.type === 'single' ? w.image : (w.cover ?? w.images[0] ?? emptyOf(w)))
/**
 * Every image in a work, in viewing order: the work's own gallery only. A collection with no images yet shows its
 * cover if it has one, or a labelled placeholder, so it is never empty.
 */
export const imagesOf = (w: WorkItem): WorkImage[] => (w.type === 'single' ? [w.image] : w.images.length ? w.images : [w.cover ?? emptyOf(w)])
const emptyOf = (w: WorkItem): WorkImage => ({ width: 4, height: 3, alt: `${w.title}: images to come` })

const SCREEN = { width: 860, height: 1864 }

export const WORKS: WorkItem[] = [
  /* Aurel Studio ------------------------------------------------------------------------------------------------- */
  {
    id: 'savora-meal-match',
    title: 'Savora — Meal Match',
    division: 'studio',
    type: 'group',
    images: [
      { src: '/assets/savora/mood-860.webp', ...SCREEN, alt: 'Savora Meal Match, step one: choosing a mood.' },
      { src: '/assets/savora/time-860.webp', ...SCREEN, alt: 'Savora Meal Match, step two: choosing the time of day.' },
      { src: '/assets/savora/craving-860.webp', ...SCREEN, alt: 'Savora Meal Match, step three: choosing a craving.' },
      { src: '/assets/savora/results-860.webp', ...SCREEN, alt: 'Savora Meal Match results: meals suggested from the three choices.' },
    ],
  },
  {
    // An independent concept: a Halloween theme for the Spotify app. Not commissioned by or affiliated with Spotify.
    id: 'spotify-halloween-concept',
    title: 'Spotify Halloween — independent concept',
    division: 'studio',
    type: 'group',
    images: [
      { src: '/assets/works/spotify-halloween/cover-1600.webp', width: 1600, height: 1600, alt: 'Independent concept: “Happy Halloween” over an iPhone showing a Halloween-themed Spotify splash screen, with a hanging lantern and a haunted forest behind.' },
      { src: '/assets/works/spotify-halloween/splash-1600.webp', width: 1600, height: 1600, alt: 'The Halloween splash screen: the Spotify logo over a moonlit graveyard with bats, spiders and glowing jack-o’-lanterns.' },
      { src: '/assets/works/spotify-halloween/home-1600.webp', width: 1600, height: 1454, alt: 'The Halloween home screen: playlist tiles with small pumpkins and cobwebs over a dark purple moonlit background, beside a carved pumpkin.' },
      { src: '/assets/works/spotify-halloween/home-full-1600.webp', width: 1600, height: 1600, alt: 'The full Halloween home screen: playlists, today’s biggest hits, fresh new music and the mini player, in the haunted theme.' },
      { src: '/assets/works/spotify-halloween/player-1600.webp', width: 1600, height: 1600, alt: 'The Halloween now-playing screen: album art, track title, progress bar and controls over a graveyard backdrop, with Lyrics preview.' },
    ],
  },
  {
    id: 'savora-brand',
    title: 'Savora — brand',
    division: 'studio',
    type: 'single',
    image: { src: '/assets/savora/brand-hero-1672.webp', width: 1672, height: 941, alt: 'The Savora wordmark and tagline, “Find your next favourite meal”, surrounded by plated food.' },
  },
  {
    id: 'savora-checkout',
    title: 'Savora — checkout',
    division: 'studio',
    type: 'group',
    images: [
      { src: '/assets/savora/home-860.webp', ...SCREEN, alt: 'Savora home screen.' },
      { src: '/assets/savora/checkout-860.webp', ...SCREEN, alt: 'Savora checkout: the order summary.' },
      { src: '/assets/savora/payment-860.webp', ...SCREEN, alt: 'Savora payment screen.' },
    ],
  },

  /* Aurel Engineering -------------------------------------------------------------------------------------------- */
  {
    id: 'residential-electrical-plan',
    title: 'Residential electrical layout',
    division: 'engineering',
    type: 'single',
    image: {
      src: '/assets/works/electrical-plan-1774.webp',
      width: 1774,
      height: 888,
      bg: '#ffffff',
      alt: 'Electrical floor plan of a home, with lighting circuits in red, socket circuits in blue and AC circuits in green running from a central distribution board, and a symbol legend.',
    },
  },
  {
    id: 'residence-visualised',
    title: 'Residence — visualised',
    division: 'engineering',
    type: 'group',
    images: [
      {
        src: '/assets/engineering/residence-1600.webp',
        width: 1600,
        height: 800,
        alt: 'A daylight cutaway render of the residence from the electrical plan, furnished.',
      },
      {
        src: '/assets/engineering/walkthrough/poster.jpg',
        width: 1280,
        height: 720,
        alt: 'The same residence at night, lit only by the fittings on its electrical drawing.',
      },
    ],
  },
  {
    id: 'student-residence-services',
    title: 'Student residence — services drawings',
    division: 'engineering',
    type: 'group',
    images: [
      {
        src: '/assets/engineering/student-residence/e-02-1600.webp',
        width: 1600,
        height: 1112,
        alt: 'Typical floor lighting and fan points layout of the student residence.',
      },
      {
        src: '/assets/engineering/student-residence/m-02-1600.webp',
        width: 1600,
        height: 1130,
        alt: 'Ground floor cold water and fire-fighting layout of the student residence, with the storage tanks and pumps.',
      },
      {
        src: '/assets/engineering/student-residence/e-04-1600.webp',
        width: 1600,
        height: 1144,
        alt: 'Distribution board schematic with the inverter, battery and solar panel connections.',
      },
    ],
  },
  {
    id: 'residential-development-services',
    title: 'Four duplexes — services drawings',
    division: 'engineering',
    type: 'group',
    images: [
      {
        src: '/assets/engineering/residential-development/e-03-1600.webp',
        width: 1600,
        height: 1141,
        alt: 'Ground floor power and communication layout of four duplexes.',
      },
      {
        src: '/assets/engineering/residential-development/e-06-1600.webp',
        width: 1600,
        height: 1143,
        alt: 'Distribution board schematic: the supply to each duplex and the schedules of its two boards.',
      },
      {
        src: '/assets/engineering/residential-development/m-08-1600.webp',
        width: 1600,
        height: 1134,
        alt: 'Septic tank, soakaway and manhole details with the septic-tank sizing table.',
      },
    ],
  },
  {
    id: 'residential-building-services',
    title: 'Duplex and 2-bedroom building — services drawings',
    division: 'engineering',
    type: 'group',
    images: [
      {
        src: '/assets/engineering/residential-building/e2-03-1600.webp',
        width: 1600,
        height: 1133,
        alt: 'Ground floor power and communication layout of the duplex.',
      },
      {
        src: '/assets/engineering/residential-building/e2-09-1600.webp',
        width: 1600,
        height: 1132,
        alt: 'Board schedules and the supply diagram for the duplex’s five boards.',
      },
      {
        src: '/assets/engineering/residential-building/e2-10-1600.webp',
        width: 1600,
        height: 1132,
        alt: 'Site plan with solar fence lighting around the duplex and the 2-bedroom building.',
      },
    ],
  },
  {
    id: 'placeholder-solar-diagram',
    title: 'Solar PV system diagram',
    division: 'engineering',
    type: 'single',
    image: { width: 1400, height: 1000, alt: 'Placeholder for a solar PV system diagram.' },
  },
]
