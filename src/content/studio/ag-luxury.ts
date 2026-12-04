import type { Pic, StudioCase } from './types'

/*
  AG Luxury — a luxury real estate landing page, with its mobile version. Web design, UI/UX, 2025.
  Sources: the AG Luxury Figma presentation (Portfolio file, node 308:1008) for the hero, the apartments and project
  heroes, the mobile screens and the phone render; the AG Luxury Behance presentation for the task, result, typography,
  grid, colour, the full homepage and the facilities section.

  Flags (see the batch report): the typography slide spells Montserrat "MONRSERRAT"; corrected here. Butler is not on
  Google Fonts, so its specimen uses the site's fallback. Figures on the page (98% client satisfaction, 5-star rated
  residences, units delivered) are page content, not verified results, and are not repeated as claims.
*/

const wide = (name: string, w: number, h: number, widths: number[], alt: string): Pic => ({ name, w, h, widths, alt })

const hero = wide('hero', 1600, 1090, [900, 1600], 'The AG Luxury hero: “Live Where Luxury Feels Like Home”, with Schedule a tour, beside an arched photo of a modern apartment block with planted balconies.')
const render = wide('phone-render', 1500, 1125, [900, 1500], 'The AG Luxury mobile hero on an iPhone, half-buried in dark sand.')

export const agLuxury: StudioCase = {
  slug: 'ag-luxury',
  name: 'AG Luxury',
  meta: {
    title: 'AG Luxury — Aurel Studio case study',
    description: 'AG Luxury: a landing page for a luxury real estate brand that reflects sophistication, exclusivity and timeless elegance while staying easy to navigate. A website design case study by Aurel Studio.',
  },
  theme: { ink: '#1C1C1C', accent: '#690011', onAccent: '#FFFFFF', deep: '#1C1C1C', soft: '#F1F0ED', tint: '#DFDEDA' , display: { family: 'Bodoni Moda', weight: 500, tracking: '-0.02em', italic: true }, onDark: '#DFDEDA'},
  category: 'Website design',
  card: hero,
  attribution: 'Designed by Pelumi Kehinde · Aurel Studio',
  hero: {
    number: 'Case study — AG Luxury',
    title: 'Designed *for royalty.*',
    lead: 'A landing page for AG Luxury, a luxury real estate brand.',
    intro: 'Your dream home is not just about walls and roofs. It’s about the quiet mornings, the laughter shared and the timeless memories created within. The AG Luxury website had to feel that way.',
    facts: [
      ['Project type', 'Landing page'],
      ['Discipline', 'Web design, UI/UX'],
      ['Year', '2025'],
      ['Platforms', 'Desktop and mobile'],
    ],
    main: hero,
    // Art direction: the site on a laptop in a real room, full-bleed (Pexels photo, Pexels licence; page mapped in).
    layout: 'cinema',
    backdrop: { name: 'photo-home', w: 2000, h: 1333, widths: [900, 1600, 2000], alt: 'The AG Luxury home page on a laptop on a coffee table in a living room.' },
    second: wide('mobile-home', 800, 2327, [400, 800], 'The AG Luxury home page on a phone.'),
  },
  sections: [
    {
      kind: 'statement',
      label: 'About the project',
      lines: ['Not just walls and roofs.', 'The memories created within.'],
      body: 'The task: create a website for AG Luxury that reflects sophistication, exclusivity and timeless elegance, while remaining easy to navigate. The keywords: sophistication, exclusivity, easy to navigate.',
      closing: 'The result: a sense of *luxury, clarity and premium appeal*, built through colour, typography, spacing and layout, micro-details, minimalist navigation and imagery.',
    },
    {
      kind: 'process',
      label: 'Guidelines',
      title: 'Built *on a grid.*',
      body: 'The layout sits on a consistent grid with 100px side margins, marked here on the hero, with 32px and 116px spacing in the navigation.',
      figures: [
        { image: wide('grid', 1600, 1411, [900, 1600], 'The hero with its grid overlaid: guide lines marking 100px side margins and 32px and 116px spacing in the navigation.'), caption: 'The hero grid, with its margins and spacing marked.', span: 'wide' },
      ],
    },
    {
      kind: 'process',
      label: 'Homepage',
      title: 'Designed for life, *built for luxury.*',
      body: 'The homepage moves from the hero to the brand story, “Designed for life, built for luxury”, then a full gallery of interiors set on deep burgundy, and on to facilities and the footer.',
      figures: [
        { image: wide('homepage', 1200, 4325, [700, 1200], 'The full AG Luxury homepage: the dark hero, the “Designed for life, built for luxury” story section, a burgundy gallery of interiors, a living-room image and the footer.'), caption: 'The homepage, top to bottom.', span: 'narrow' },
        { image: wide('facilities', 1600, 1132, [900, 1600], 'World-Class Facilities: a carousel of cards for the fitness centre, coworking space, restaurant and swimming pool, with arrows and dots.'), caption: 'World-Class Facilities: a carousel of amenities.', span: 'wide' },
      ],
    },
    {
      kind: 'gallery',
      label: 'Hero sections',
      title: 'One system, *every page.*',
      body: 'Each page opens with the same hero structure: an eyebrow, a serif headline, one action and an arched image.',
      images: [
        hero,
        wide('apartments', 1600, 1090, [900, 1600], 'The apartments hero: “Discover Your Ideal Space” with Download brochure, beside an arched photo of a stone bathroom.'),
        wide('festus', 1200, 817, [700, 1200], 'A completed-project hero, Festus Court: “Where Dreams Were Built and Delivered”, with Schedule a tour and an arched interior photo.'),
        wide('rosa', 1200, 817, [700, 1200], 'An ongoing-project hero, AG Rosa: “Modern living redefined in the heart of the city”, with Schedule a tour, prime location and effortless living.'),
      ],
      caption: 'Home, Apartments, and the Festus Court and AG Rosa project heroes.',
      layout: 'editorial',
      tone: 'soft',
    },
    {
      kind: 'journey',
      label: 'Mobile',
      title: 'Luxury, *in the hand.*',
      body: 'The mobile version keeps the same structure and tone.',
      tints: ['#DFDEDA'],
      steps: [
        {
          eyebrow: 'Mobile',
          title: 'The same welcome, resized.',
          text: 'The hero stacks the headline, “Live Where Luxury Feels Like Home”, above Schedule a tour and the building, and project pages such as AG Rosa follow the same pattern, with their key details beneath the action.',
          screens: [
            wide('mobile-home', 800, 2327, [400, 800], 'The mobile home page: the AG Luxury logo and menu, “Live Where Luxury Feels Like Home”, Schedule a tour, and the apartment building.'),
            wide('mobile-rosa', 800, 2327, [400, 800], 'The mobile AG Rosa page: “Modern living redefined in the heart of the city”, Schedule a tour, prime location and effortless living, and an interior photo.'),
          ],
        },
      ],
    },
    {
      kind: 'system',
      label: 'Typography and colour',
      title: 'Timeless luxury, *modern clarity.*',
      body: 'Butler conveys sophistication and timeless luxury, while Montserrat adds modern clarity and readability. Together they balance exclusivity with usability. Butler Light sets the main headings and hero titles; Montserrat, in light and semibold, sets body text, subheadings, captions and the navigation.',
      colours: [
        { name: 'Deep Burgundy', hex: '#690011', role: 'Brand accent and feature sections' },
        { name: 'Warm Taupe', hex: '#A58465', role: 'Warm detail' },
        { name: 'Light Stone', hex: '#DFDEDA', role: 'Light sections and navigation' },
        { name: 'Rich Black', hex: '#1C1C1C', role: 'Heroes and footer' },
      ],
      type: { family: 'Butler', text: 'Light, for main headings, hero titles and titles. Paired with Montserrat for everything else.' },
    },
    {
      kind: 'video',
      label: 'The site in motion',
      title: 'Walk *through the site.*',
      body: 'A walkthrough of the AG Luxury website, from the hero through the gallery and facilities.',
      asset: 'AG_LUXURY_WEBSITE_VIDEO',
      still: render,
    },
  ],
  closing: {
    title: 'Where luxury *feels like home.*',
    body: 'A website for AG Luxury that carries sophistication, exclusivity and timeless elegance, and stays easy to navigate.',
  },
}
