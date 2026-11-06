import type { Pic, StudioCase } from './types'

/*
  Passpadi Website — the landing page for the Passpadi app (see passpadi.ts).
  Sources: the Passpadi Figma file (node 417:4862) for the MacBook render; the Passpadi website Behance post, a single
  full landing-page image, for the page itself. That post carries no written story, so this study describes only what
  the page shows. The testimonial on the page is design copy, not a quoted customer, and is not presented as one.
*/

const section = (name: string, h: number, alt: string): Pic => ({ name, w: 1600, h, widths: [900, 1600], alt })

export const passpadiWebsite: StudioCase = {
  slug: 'passpadi-website',
  name: 'Passpadi Website',
  meta: {
    title: 'Passpadi Website — Aurel Studio case study',
    description: 'The Passpadi landing page: an AI study companion and exam question generator, introduced in one scroll. A website design case study by Aurel Studio.',
  },
  theme: { ink: '#2D000B', accent: '#FE134D', onAccent: '#FFFFFF', deep: '#2D000B', soft: '#F4F4F4', tint: '#FFE7ED' },
  category: 'Website design',
  card: { name: 'laptop', w: 1600, h: 1494, widths: [900, 1600], alt: '' },
  attribution: 'Designed by Pelumi Kehinde · Aurel Studio',
  hero: {
    number: 'Case study — Passpadi Website',
    title: 'The app, *in one scroll.*',
    lead: 'The landing page for Passpadi, an AI study companion.',
    intro: 'A single landing page that introduces Passpadi’s two core tools, the AI examiner and the AI question solver, and sends students straight to the app stores.',
    facts: [
      ['Client', 'Passpadi'],
      ['Discipline', 'Website design'],
      ['Platform', 'Web, landing page'],
      ['Related', 'Passpadi app'],
    ],
    main: { name: 'laptop', w: 1600, h: 1494, widths: [900, 1600], alt: 'The Passpadi landing page on a MacBook: “Your AI Study Companion & Exam Question Generator” on Passpadi red, beside the app’s home screen.' },
  },
  sections: [
    {
      kind: 'overview',
      label: 'Overview',
      title: 'From first look *to download.*',
      body: [
        'The page carries the app’s identity onto the web: Passpadi red, the deep maroon of its quiz cards, and the app’s own screens as the main imagery.',
        'It reads top to bottom as a short pitch: what Passpadi is, the two things it does, what students say, and a final call to download, with Google Play and App Store links at the start and the end.',
      ],
      facts: [
        ['Project', 'Passpadi landing page'],
        ['Studio', 'Aurel Studio'],
        ['Designer', 'Pelumi Kehinde'],
        ['Sections', 'Hero, AI Examiner App, AI Question Solver, success stories, download call to action, footer'],
      ],
    },
    {
      kind: 'gallery',
      label: 'The page',
      title: 'Two tools, *one story.*',
      body: 'The hero introduces Passpadi as a study companion and exam question generator, with a QR code and store links. The AI Examiner App section shows notes becoming CBT exam questions; the AI Question Solver section shows scanning a problem to learn how to solve it, across subjects. The page closes on “Unlock Smarter Studying with Passpadi”.',
      images: [
        section('hero', 1039, 'The hero: the Passpadi logo, “Your AI Study Companion & Exam Question Generator”, store buttons, a QR code and the app home screen with floating question cards.'),
        section('examiner', 1263, 'AI Examiner App: “Transform Notes into CBT Exam Questions”, “Generate exam questions in seconds” and “Get summary, choose exam mode & question count”, on soft green and lilac cards.'),
        section('solver', 1612, 'AI Question Solver: “Scan Any Problem. Learn How to Solve It.” with a camera view, then cards for step-by-step solutions and coverage of all subjects.'),
        section('cta', 1367, 'The closing call to action on deep maroon, “Unlock Smarter Studying with Passpadi”, with a hand holding a phone, above the footer.'),
      ],
      caption: 'Hero, AI Examiner App, AI Question Solver, and the closing call to action with the footer.',
      layout: 'editorial',
      tone: 'soft',
    },
    {
      kind: 'system',
      label: 'Visual language',
      title: 'Shared *with the app.*',
      body: 'The website uses the Passpadi app’s palette and type. Soft green, lilac and pink panels hold the feature cards between the red hero and the maroon close.',
      colours: [
        { name: 'Passpadi red', hex: '#FE134D', role: 'The hero and every primary action' },
        { name: 'Deep maroon', hex: '#2D000B', role: 'Headlines and the closing call to action' },
        { name: 'Light grey', hex: '#F4F4F4', role: 'Backgrounds' },
      ],
      colourNote: 'The Passpadi palette, from the app’s published colour guide.',
      type: { family: 'Plus Jakarta Sans', stack: "'Plus Jakarta Sans', sans-serif", text: 'The app’s typeface, carried onto the web.' },
    },
    {
      kind: 'video',
      label: 'The page in motion',
      title: 'Scroll *the page.*',
      body: 'A scroll-through of the landing page, from the hero to the download call to action.',
      asset: 'PASSPADI_WEBSITE_VIDEO',
      still: { name: 'laptop', w: 1600, h: 1494, widths: [900, 1600], alt: 'The Passpadi landing page on a MacBook.' },
    },
  ],
  closing: {
    title: 'A front door *for the app.*',
    body: 'One page that explains Passpadi in a scroll and gets students to the download.',
  },
}
