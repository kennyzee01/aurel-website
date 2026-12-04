import type { Pic, StudioCase } from './types'

/*
  Newcly — a website for a design and development studio that sells speed: premium websites and brands, delivered fast.
  Source: the Newcly Behance presentation (home page, case studies page, contact, services and mobile versions). The
  post has no written story, so this is a website case study that describes what the pages show.

  Flags (see the batch report): the FAQ carries questions copied from AG Luxury ("What is the leasing term for AG Luxury
  properties?"), so the FAQ is not shown. Statistics (500K+ happy clients, 323K+ projects), the client logos and the
  testimonial are placeholder page content and are not repeated as claims. The display typeface is not named in the
  source, so no type specimen is shown; the purple is sampled.
*/

const slide = (name: string, h: number, alt: string): Pic => ({ name, w: 1600, h, widths: [900, 1600], alt })
const mobile = (name: string, alt: string): Pic => ({ name, w: 758, h: 1591, widths: [400, 758], alt })

// The home page alone, cut from the Behance hero slide (the slide also stacks the contact page behind it, which is a
// later section of the same page, not a second page). Shown on the laptop from its top.
const home: Pic = { name: 'home-page', w: 1226, h: 2046, widths: [900, 1226], alt: 'The Newcly home page: a purple arc over “Speed Meets Perfection in Every Project We Deliver”, Book a Call and See Our Work, then “Why Teams Choose Us” with four linked qualities around the Newcly name.' }

export const newcly: StudioCase = {
  slug: 'newcly',
  name: 'Newcly',
  meta: {
    title: 'Newcly — Aurel Studio case study',
    description: 'Newcly: a dark, fast-paced website for a studio that builds premium websites and brands at record speed. A website design case study by Aurel Studio.',
  },
  theme: { ink: '#16131F', accent: '#7850D8', onAccent: '#FFFFFF', deep: '#111111', soft: '#F3F1F8', tint: '#E8E2F7' , display: { family: 'Space Grotesk', weight: 700, tracking: '-0.045em' }},
  category: 'Website design',
  card: slide('cases', 1497, ''),
  attribution: 'Designed by Pelumi Kehinde · Aurel Studio',
  hero: {
    number: 'Case study — Newcly',
    title: 'Speed meets *perfection.*',
    lead: 'A website for Newcly, a studio that builds premium websites and brands at record speed.',
    intro: 'Newcly’s promise is speed without compromise: zero glitches, zero delays. The website carries that energy in a dark, purple-lit design, from the home page to case studies and contact.',
    facts: [
      ['Discipline', 'Website design'],
      ['Platforms', 'Desktop and mobile'],
      ['Pages', 'Home, case studies, contact'],
    ],
    main: home,
    second: mobile('mobile-home', 'The Newcly home page on a phone.'),
  },
  sections: [
    {
      kind: 'overview',
      label: 'Overview',
      title: 'Projects done in days. *Impact felt for years.*',
      body: [
        'The home page opens on a glowing purple arc and the headline “Speed Meets Perfection in Every Project We Deliver”, then explains why teams choose Newcly (fast delivery, zero mistakes, a full-stack team, built to launch) around a central Newcly node.',
        'From there it moves through services, achievements, a case-study carousel, testimonials and a contact form, with purple “Newcly technology” tape crossing the page between sections. A case studies page groups work by brand design, UI/UX design and development.',
      ],
      facts: [
        ['Project', 'Newcly website'],
        ['Studio', 'Aurel Studio'],
        ['Designer', 'Pelumi Kehinde'],
        ['Services shown', 'Brand design, UI/UX design, product development, marketing'],
      ],
    },
    // A photographed moment: the real screen in a real scene (Pexels photo, Pexels licence; screen mapped in).
    {
      kind: 'showcase',
      layout: 'feature',
      tone: 'deep',
      label: 'The home page',
      title: 'Speed, *on the screen.*',
      body: 'The dark, purple-lit home page on a laptop: the arc, the promise of speed without compromise, and Book a Call.',
      shots: [{ name: 'photo-typing', w: 1600, h: 2400, widths: [900, 1600], alt: 'The Newcly home page on a laptop, hands on the keyboard.' }],
    },
    {
      kind: 'gallery',
      label: 'The pages',
      title: 'Dark, fast *and purple-lit.*',
      body: 'Key sections from the home page: case studies in a tilted carousel, a world map of achievements, “Time’s Ticking. We Don’t Waste It.” with testimonials, and what the studio brings to the table.',
      images: [
        slide('cases', 1497, 'Explore case studies: a carousel of tilted cards with a legal-services website, FitBloom, in front, and View Case Study.'),
        slide('achievements', 1403, 'World Achievements: a world map with headline statistics and Book a call.'),
        slide('ticking', 2218, '“Time’s Ticking. We Don’t Waste It.” beside an hourglass, between bands of purple “Newcly technology” tape, above a testimonials carousel.'),
        slide('services', 1707, 'What We Bring to the Table: Branding People Remember, Web & App But Way Faster, Marketing That Moves People and Code That’s Launch-Ready, linked to a central Newcly node.'),
      ],
      caption: 'Case studies, achievements, “Time’s Ticking” with testimonials, and services.',
      layout: 'editorial',
      tone: 'soft',
    },
    {
      kind: 'journey',
      label: 'Mobile',
      title: 'The same pace, *on a phone.*',
      body: 'Every page has a mobile version.',
      tints: ['#E8E2F7'],
      steps: [
        {
          eyebrow: 'Mobile',
          title: 'Stacked, not cut down.',
          text: 'On mobile the home page keeps its arc, headline and both calls to action, and the case studies page opens with “Projects Done in Days. Impact Felt for Years.” above the case-study carousel.',
          screens: [
            mobile('mobile-home', 'The mobile home page: the purple arc, “Speed Meets Perfection in Every Project We Deliver”, Book a Call and See our works, and the start of Why Teams Choose Us.'),
            mobile('mobile-cases', 'The mobile case studies page: “Projects Done in Days. Impact Felt for Years.”, 72hrs full brand and website, Book a Call, the purple arc and Explore case studies.'),
          ],
        },
      ],
    },
    {
      kind: 'system',
      label: 'Visual language',
      title: 'Near-black, *lit in purple.*',
      body: 'A near-black page, one electric purple for the arc, the tape and highlights, and white for actions and cards.',
      colours: [
        { name: 'Newcly purple', hex: '#7850D8', role: 'The arc, tape bands and highlights' },
        { name: 'Near-black', hex: '#111111', role: 'Page background' },
        { name: 'White', hex: '#FFFFFF', role: 'Buttons, cards and forms' },
      ],
    },
    {
      kind: 'video',
      label: 'The site in motion',
      title: 'Scroll *the site.*',
      body: 'A scroll-through of the Newcly website, from the hero to the contact form.',
      asset: 'NEWCLY_WEBSITE_VIDEO',
      still: slide('cases', 1497, 'The Newcly case-study carousel.'),
    },
  ],
  closing: {
    title: 'No redos. No lag. *Just results.*',
    body: 'A website that carries Newcly’s promise: speed, without compromise.',
  },
}
