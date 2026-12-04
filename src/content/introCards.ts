/*
  The project cards drifting along the arc in each division's homepage intro (sections/DivisionIntro.tsx).

  Cards take these images in order and repeat the list if there are more cards than images, so neighbouring cards
  never show the same picture. Use each division's own work only. Cards are portrait (about 4:5) and small, so:

    position   CSS object-position, to keep the important part of a landscape image in frame. Default centre.
    fit        'contain' for a phone screen or cut-out that must be seen whole; shown on `bg`, with a little padding.
    edge       true for images with a white background (drawings, renders), so the card keeps a visible edge.

  The Engineering drawing crops in public/assets/engineering/intro/ are 480 × 600 details of the case-study sheets,
  framed on the same focus points the case studies use.
*/

export type IntroCard = {
  src: string
  position?: string
  fit?: 'contain'
  bg?: string
  edge?: boolean
}

const S = '/assets/studio'
const E = '/assets/engineering'

export const INTRO_CARDS: Record<'studio' | 'engineering', IntroCard[]> = {
  // One card per project, alternating product, website and brand work.
  studio: [
    { src: '/assets/savora/brand-hero-900.webp' }, // Savora: brand
    { src: `${S}/newcly/hero-900.webp`, position: '50% 0%' }, // Newcly: website
    { src: `${S}/homiez/hero-dark-900.webp`, position: '46% 50%' }, // Homiez: product
    { src: `${S}/urban-threads/hero-900.webp`, position: '40% 30%' }, // Urban Threads: website
    { src: `${S}/grouby/brand-bag-800.webp`, position: '72% 50%', bg: '#ffffff' }, // Grouby: brand
    { src: `${S}/suresay/reviews-480.webp`, fit: 'contain', bg: '#E9EBF5' }, // SureSay: product
    { src: `${S}/ag-luxury/hero-900.webp`, position: '6% 50%' }, // AG Luxury: website
    { src: '/assets/works/spotify-halloween/cover-800.webp', position: '22% 50%' }, // Spotify Halloween: visual concept
    { src: `${S}/dreamfund/for-schools-900.webp`, position: '78% 50%' }, // Dreamfund: website
    { src: `${S}/passpadi/lifestyle-900.webp`, position: '42% 50%' }, // Passpadi: product
    { src: `${S}/athletiq/home-480.webp`, fit: 'contain', bg: '#E3EFF7' }, // AthletiQ: product
  ],
  // Visualisations, layouts, schedules and details from all four engineering projects, mixed.
  engineering: [
    { src: `${E}/residence-1200.webp`, edge: true }, // Residential electrical layout: the house, visualised
    { src: `${E}/intro/rd-power.webp`, edge: true }, // Residential development, E-03: board DB-A and power points
    { src: `${E}/intro/srf-solar.webp`, edge: true }, // Student residence, E-04: inverter, battery and solar
    { src: `${E}/intro/rb-tanks.webp`, edge: true }, // Residential building, M2-02: water storage
    { src: `${E}/intro/rel-kitchen.webp`, edge: true }, // Residential electrical layout: kitchen services
    { src: `${E}/residential-development/db-a-connected-1200.webp`, position: '30% 30%', edge: true }, // Residential development: board A schematic
    { src: `${E}/intro/rb-lighting.webp`, edge: true }, // Residential building, E2-02: ground floor lighting
    { src: `${E}/intro/srf-drainage.webp`, edge: true }, // Student residence, M-03: drainage
    { src: `${E}/walkthrough/poster.jpg` }, // Residential electrical layout: the lighting plan, lit
    { src: `${E}/intro/rd-septic.webp`, edge: true }, // Residential development, M-08: septic, manhole and WC details
    { src: `${E}/intro/rel-sketch.webp`, edge: true }, // Residential electrical layout: the concept sketch
  ],
}
