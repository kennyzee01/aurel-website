import type { Pic, StudioCase } from './types'

/*
  Dreamfund — a landing page for a school-fee platform: fee management for schools, and flexible payments, savings and
  micro-loans for parents.
  Source: the Dreamfund Behance post only (the landing page, its sections and a tablet render). There is no Figma file
  and no written story, research or process, so this is presented as a website case study that describes what the page
  shows (see the batch report).

  Flags: the testimonials, school crests, the "200+ schools" figure and the financial-partner logos are page content,
  not verified facts, and are not repeated as claims here. The partner strip is not shown. Colours are sampled from the
  page.
*/

const sectionPic = (name: string, h: number, alt: string): Pic => ({ name, w: 1132, h, widths: [700, 1132], alt })

const tablet: Pic = { name: 'tablet', w: 1400, h: 1109, widths: [900, 1400], alt: 'The Dreamfund landing page on a tablet with a stand and stylus: “Making Education Possible, One Payment at a Time.”' }

export const dreamfund: StudioCase = {
  slug: 'dreamfund',
  name: 'Dreamfund',
  meta: {
    title: 'Dreamfund — Aurel Studio case study',
    description: 'Dreamfund: a landing page for a school-fee platform that helps schools manage fees and gives parents flexible payments, savings and micro-loans. A website design case study by Aurel Studio.',
  },
  theme: { ink: '#0B1A2E', accent: '#185BB6', onAccent: '#FFFFFF', deep: '#071222', soft: '#F2F7FF', tint: '#E3ECF8' },
  category: 'Website design',
  card: tablet,
  attribution: 'Designed by Pelumi Kehinde · Aurel Studio',
  hero: {
    number: 'Case study — Dreamfund',
    title: 'Making education possible, *one payment at a time.*',
    lead: 'The landing page for Dreamfund, a school-fee platform.',
    intro: 'Dreamfund helps schools manage fees and empowers parents with savings and loans, all in one platform. The landing page introduces it to both audiences.',
    facts: [
      ['Discipline', 'Website design'],
      ['Platform', 'Web, landing page'],
      ['Audiences', 'Schools and parents'],
    ],
    main: tablet,
  },
  sections: [
    {
      kind: 'overview',
      label: 'Overview',
      title: 'Two audiences, *one page.*',
      body: [
        'Dreamfund serves two audiences: schools managing fee payments, and parents paying them. The page is built around that split.',
        'After a hero that states the promise, the page explains why schools and parents trust Dreamfund, then gives each audience its own section: a fee dashboard for schools, and a parent app for flexible payments and micro-loans. It closes with stories, frequently asked questions and a call to download the parent app.',
      ],
      facts: [
        ['Project', 'Dreamfund landing page'],
        ['Studio', 'Aurel Studio'],
        ['Designer', 'Pelumi Kehinde'],
        ['Sections', 'Hero, why schools and parents trust us, for schools, for parents, stories, FAQs, app download, footer'],
      ],
    },
    {
      kind: 'statement',
      label: 'The promise',
      lines: ['Financial peace of mind.', 'For schools and families.'],
      body: 'The trust section sets out three promises before the page splits by audience.',
      points: [
        { title: 'Financial peace of mind', text: 'Paying school fees made easy, clear and reliable, helping parents and schools avoid confusion.' },
        { title: 'Fast, simple and secure payment', text: 'Payments happen fast and smoothly, without delays or hassles.' },
        { title: 'Every child deserves to learn', text: 'Loans to parents take the worry out of school fees, so children can focus on their dreams.' },
      ],
    },
    {
      kind: 'process',
      label: 'Two audiences',
      title: 'A section *for each side.*',
      body: 'Schools and parents get their own band on the page, with their own features and their own call to action.',
      steps: [
        { title: 'For schools', text: 'Smart financial tools that give schools total control and clarity: manage wallets, track fees, generate reports and reconcile payments, and disburse staff salaries directly. A fee dashboard sits alongside, with Get started.' },
        { title: 'For parents', text: 'Simple financial support that helps parents stay on top of school fees: pay flexibly, get quick micro-loans, receive reminders and get instant invoices. A phone shows the parent app, with Download app.' },
      ],
      figures: [
        { image: sectionPic('schools', 680, 'The For schools section on Dreamfund blue: four feature cards (Manage Wallets, Track Fees, Generate Reports, Disburse Salaries) beside a fee dashboard with totals and a revenue chart.'), caption: 'For schools: features beside the fee dashboard.', span: 'half' },
        { image: sectionPic('parents', 630, 'The For parents section: a hand holding a phone with the parent app’s balance and transactions, beside four feature cards (Pay Flexibly, Get Micro-Loans, Receive Reminders, Get Instant Invoices).'), caption: 'For parents: the parent app beside its features.', span: 'half' },
      ],
    },
    {
      kind: 'gallery',
      label: 'The page',
      title: 'From promise *to download.*',
      body: 'The hero, the trust section, the stories carousel, and the closing download banner with the footer.',
      images: [
        sectionPic('hero', 773, 'The hero: “Making Education Possible, One Payment at a Time.” with Get started, photos of a parent and children with payment notifications, and a strip of school crests.'),
        sectionPic('trust', 660, 'Why Schools and Parents Trust Us: three cards, Financial Peace of Mind, Fast, Simple & Secure Payment and Every Child Deserves to Learn, with Contact us.'),
        sectionPic('stories', 686, 'Real Stories About Us From People Like You: a carousel of three quote cards from a school owner, a parent and a school finance manager.'),
        sectionPic('download', 867, 'Download the Dreamfund Parent App on iOS or Android Today, with store buttons, above a dark footer with quick links, social links and a newsletter sign-up.'),
      ],
      caption: 'Hero, trust, stories and the download banner with the footer.',
      layout: 'editorial',
      tone: 'soft',
    },
    {
      kind: 'system',
      label: 'Visual language',
      title: 'Trustworthy, *and light.*',
      body: 'One blue carries the brand, the audience bands and every primary action, on a pale blue-white page. A near-black navy holds the footer.',
      colours: [
        { name: 'Dreamfund blue', hex: '#185BB6', role: 'Brand, section bands and actions' },
        { name: 'Navy', hex: '#071222', role: 'Footer' },
        { name: 'Blue-white', hex: '#F2F7FF', role: 'Page background' },
      ],
      colourNote: 'Sampled from the page.',
    },
    {
      kind: 'video',
      label: 'The page in motion',
      title: 'Scroll *the page.*',
      body: 'A scroll-through of the landing page, from the hero to the app download.',
      asset: 'DREAMFUND_WEBSITE_VIDEO',
      still: tablet,
    },
  ],
  closing: {
    title: 'Less stress about *school fees.*',
    body: 'One page that tells schools and parents what Dreamfund does for each of them, and where to start.',
  },
}
