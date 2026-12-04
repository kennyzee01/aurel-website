import type { Pic, StudioCase } from './types'

/*
  Dreamfund — the landing page for a school-fee platform: fee management for schools, and flexible payments, savings and
  micro-loans for parents. Web design, UI design and front-end development, 2026. Live at dreamfunds.vercel.app.
  Sources: the live site (screenshots taken from it in November 2026), the project folder (Builds/Dreamfunds: README,
  design tokens, components) and the Claude Code session that built it from the Figma file and then refined it.
  The first version of this case study came from the Behance post of the original design; its images are kept in the
  folder, and the earlier trust section is shown beside the live one in the refinement section.

  Flags: the school, people, payments and figures in the dashboard and the phone (Greenfield Heights College, Mrs Bello,
  Funmi, ₦112,940,500 collected…) are sample data written for the site, not real users or results. The testimonials,
  school crests, "200+ schools" and partner logos are page content, not verified facts, and are not repeated as claims.
  The logo strips are not shown. There is no research or outcome data; the case study describes the work.
*/

const pic = (name: string, w: number, h: number, widths: number[], alt: string): Pic => ({ name, w, h, widths, alt })
const wide = (name: string, h: number, alt: string): Pic => pic(name, 1600, h, [900, 1600], alt)
const phone = (name: string, alt: string): Pic => pic(name, 780, 1688, [400, 780], alt)

const landing = wide('landing', 867, 'The Dreamfund hero: “Making Education Possible, One Payment at a Time.” with Get started and How it works, beside two photos, a man with a tablet and a family, and two payment notifications.')

export const dreamfund: StudioCase = {
  slug: 'dreamfund',
  name: 'Dreamfund',
  meta: {
    title: 'Dreamfund — Aurel Studio case study',
    description: 'Dreamfund: the landing page for a school-fee platform that helps schools manage fees and gives parents flexible payments, savings and micro-loans, designed and built as a live website. A website development case study by Aurel Studio.',
  },
  theme: { ink: '#161227', accent: '#185BB6', onAccent: '#FFFFFF', deep: '#051121', soft: '#F7FAFF', tint: '#EEF4FD' , display: { family: 'Montserrat', weight: 700, tracking: '-0.045em' }},
  category: 'Website design and development',
  categories: ['Website', 'Development'],
  liveUrl: 'https://dreamfunds.vercel.app/',
  card: landing,
  summary: 'The landing page for a school-fee platform, speaking to schools and parents, built as a live website with its product interfaces drawn in code.',
  // The promo film (dreamfunds-promo-16x9.mp4, 1920×1080, 30 fps, 34 s), stream-copied with faststart: frames untouched.
  video: { src: '/assets/studio/dreamfund/dreamfund-film.mp4', poster: '/assets/studio/dreamfund/dreamfund-film-poster.jpg', autoplay: true, muted: true, loop: true, controls: false },
  attribution: 'Designed by Pelumi Kehinde · Aurel Studio',
  hero: {
    number: 'Case study — Dreamfund',
    title: 'Making education possible, *one payment at a time.*',
    lead: 'The landing page for Dreamfund, a school-fee platform, from Figma design to live website.',
    intro: 'Dreamfund helps schools manage fees and gives parents flexible ways to pay, with savings and micro-loans. The site introduces it to both audiences and shows each of them the product they would use.',
    facts: [
      ['Discipline', 'Web design, UI design, Front-end development'],
      ['Platform', 'Web, desktop, tablet and mobile'],
      ['Audiences', 'Schools and parents'],
      ['Year', '2026'],
    ],
    // The live site at 1440×900 (a 16:10 laptop screen), captured from dreamfunds.vercel.app, so it fills the laptop at
    // its real scale.
    main: { name: 'live-home', w: 2400, h: 1500, widths: [900, 1600, 2400], alt: 'The Dreamfund home page, live: “Making Education Possible, One Payment at a Time.”, Get started and How it works, a photo collage with two payment notifications, and the schools it is trusted by.' },
    second: phone('phone-hero', 'The Dreamfund hero on a phone.'),
  },
  sections: [
    {
      kind: 'overview',
      label: 'Overview',
      title: 'Two audiences, *one page.*',
      body: [
        'Dreamfund serves two audiences: schools collecting fees, and the parents paying them. Schools get tools to manage wallets, track fees, generate reports and pay staff. Parents get flexible payments, micro-loans, reminders and instant invoices. The page has to speak to both without turning into two websites.',
        'It started as a design in Figma. This project took that design to a live website: built in code, with Dreamfund’s own product interfaces, then taken through a full design review that made the page quieter, tighter and more consistent before launch.',
      ],
      facts: [
        ['Project', 'Dreamfund landing page'],
        ['Studio', 'Aurel Studio'],
        ['Designer', 'Pelumi Kehinde'],
        ['Built with', 'React, TypeScript and Vite, with plain CSS'],
        ['Sections', 'Hero, why Dreamfund, for schools, for parents, testimonials, financial partners, FAQs, app download, footer'],
      ],
    },
    // A photographed moment: the real screen in a real scene (Pexels photo, Pexels licence; screen mapped in).
    {
      kind: 'showcase',
      layout: 'feature',
      flip: true,
      tone: 'tint',
      label: 'For schools',
      title: 'Fees and salaries, *in one place.*',
      body: 'The landing page shows schools the product itself: here its dashboard, drawn for the phone, with salaries to disburse and the week’s collections.',
      shots: [{ name: 'photo-fees', w: 1600, h: 2000, widths: [900, 1600], alt: 'The Dreamfund dashboard on a phone lying beside a calculator.' }],
    },
    {
      kind: 'statement',
      label: 'The promise',
      lines: ['Financial peace of mind.', 'For schools and families.'],
      body: 'Before the page splits by audience, one section sets out what both sides get. It is the argument the rest of the page has to back up with product.',
      points: [
        { title: 'Financial peace of mind', text: 'Paying school fees made easy, clear and reliable, so parents and schools avoid confusion.' },
        { title: 'Fast, simple and secure payment', text: 'Payments that go through quickly and smoothly, without delays or hassles.' },
        { title: 'Every child deserves to learn', text: 'Loans to parents take the worry out of school fees, so children can focus on their dreams.' },
      ],
    },
    {
      kind: 'process',
      label: 'For schools',
      title: 'A dashboard of *its own.*',
      body: 'The For schools section shows a school’s view of its fee collection as a Dreamfund dashboard built in HTML, CSS and SVG, with its own layout and hierarchy.',
      steps: [
        { title: 'Tabs, not a sidebar', text: 'A top bar with the school, search and the bursar, and tabs for overview, fee collection, students, payroll, reports and settings.' },
        { title: 'Three numbers first', text: 'Expected, collected and outstanding for the term. Collected is the one blue card, with its share of expected fees as a bar.' },
        { title: 'Where the money is', text: 'Weekly collections since resumption, collection by class, and recent payments with class, fee item, method and status.' },
        { title: 'Data that reads true', text: 'A fictional school, Greenfield Heights College, in First Term 2026/27: Nigerian fee items, naira amounts, and admission numbers that match each student’s year.' },
      ],
      figures: [
        {
          image: wide('dashboard', 1471, 'The Dreamfund schools dashboard for Greenfield Heights College: “Good morning, Mrs Bello”, three totals (expected ₦148,600,000, collected ₦112,940,500 at 76%, outstanding ₦35,659,500), a weekly collections chart, collection by class, and recent payments with their status.'),
          caption: 'The schools dashboard, built in code. The school, names and figures are sample data.',
          span: 'wide',
        },
      ],
    },
    {
      kind: 'annotated',
      label: 'For parents',
      title: 'The app, *in hand.*',
      body: 'The For parents visual puts the Dreamfund parent app in a hand. Its screen and three floating cards are laid over the photo in its own 678 × 748 pixel grid, so they stay aligned with the phone at every size.',
      image: pic('parent-app', 1120, 1238, [600, 1120], 'The For parents visual: a hand holding a phone showing the Dreamfund parent app, “Hello, Funmi”, with floating cards for a ₦245,500.00 wallet balance, a completed ₦185,000.00 First Term tuition payment, and a payment-successful notification for an examination fee.'),
      marks: [
        { title: 'The wallet', text: 'Funmi’s balance with a Pay fees action, and a chip for each child: Tolu in JSS 2 and Tobi in SS 1.', x: 86, y: 21 },
        { title: 'A completed payment', text: 'First Term tuition for Tolu, ₦185,000, paid on 8 September 2026.', x: 76, y: 40 },
        { title: 'The receipt arrives', text: 'An examination fee confirmed by the school, with the time and a receipt number.', x: 86, y: 61 },
        { title: 'Everyday fees', text: 'School bus, learning materials and a PTA levy in recent payments, and the Second Term due date.', x: 70, y: 84 },
      ],
      caption: 'The parent app. Names, amounts and dates are sample data.',
      tone: 'white',
    },
    {
      kind: 'process',
      label: 'Refinement',
      title: 'Quieter, *and more precise.*',
      body: 'The first build matched the Figma file to within a few pixels. A design review of the running site then found that it felt busy rather than considered: oversized type, floating shadowed cards everywhere, two blue logo bands, and decoration doing the work that spacing and hierarchy should. The page was recomposed around one design system, and came out about a thousand pixels shorter with nothing removed.',
      steps: [
        { title: 'A restrained type scale', text: 'The hero headline went from 64 to 48px and section headings to 34px, stepping down at tablet and phone widths instead of shrinking with the window. Headings moved to sentence case.' },
        { title: 'Fewer boxes', text: 'Three floating cards became one panel in three columns. Feature cards became a list with dividers, and the FAQ became a divided list beside its heading.' },
        { title: 'One blue moment', text: 'The school logos moved to a quiet white strip and the partners section went light, so For schools is the only full-blue section on the page.' },
        { title: 'Decoration out', text: 'Sparkles, blurred blobs, blue photo borders and rule lines were removed. A small label above each heading and consistent spacing do that work now.' },
      ],
      figures: [],
    },
    {
      kind: 'journey',
      label: 'On a phone',
      title: 'Recomposed, *not shrunk.*',
      body: 'Type steps down at set widths, from a 48px headline on desktop to 42 on tablet and 34 on phones. Panels and lists stack, and the product visuals change how they sit on the page, not just their size.',
      tints: ['#F7FAFF', '#EEF4FD', '#F7FAFF'],
      steps: [
        {
          eyebrow: 'Hero',
          title: 'One composition, scaled whole.',
          text: 'The headline and both actions, then the photo collage with its two payment notifications. The collage is a fixed artboard scaled to fit, so its overlaps hold at any width.',
          screens: [phone('phone-hero', 'The Dreamfund hero on a phone: the headline, Get started and How it works, and the photo collage with two payment notifications.')],
        },
        {
          eyebrow: 'For schools',
          title: 'Larger, and off the edge.',
          text: 'Scaled to fit a phone, the dashboard would be about a third of its size and unreadable. On phones it is shown larger and runs off the right edge, so the totals and the chart stay legible.',
          screens: [phone('phone-dashboard', 'The For schools section on a phone: Get started above the dashboard, shown large and cropped at the right edge, with its totals and weekly chart readable.')],
        },
        {
          eyebrow: 'For parents and below',
          title: 'Stacked, with the overlay in place.',
          text: 'The phone visual keeps its cards aligned with the photo. Below it, the three-column trust panel becomes one column of reasons separated by dividers.',
          screens: [
            phone('phone-parents', 'The For parents visual on a phone, with the app screen and floating cards aligned over the photo.'),
            phone('phone-why', 'Why Dreamfund on a phone: the heading and introduction, then the reasons stacked in one panel.'),
          ],
        },
      ],
    },
    {
      kind: 'system',
      label: 'Visual language',
      title: 'Trustworthy, *and light.*',
      body: 'One blue carries the brand, the For schools section and every primary action, on a pale blue-white page with a near-black navy footer. Montserrat sets the headings and Inter everything else: body copy, buttons and the product interfaces.',
      colours: [
        { name: 'Dreamfund blue', hex: '#185BB6', role: 'Brand, For schools and actions' },
        { name: 'Blue 50', hex: '#EEF4FD', role: 'Icon tiles and soft fills' },
        { name: 'Ink', hex: '#161227', role: 'Headings and text' },
        { name: 'Muted', hex: '#6D697D', role: 'Body copy and labels' },
        { name: 'Blue-white', hex: '#F7FAFF', role: 'Page background' },
        { name: 'Navy', hex: '#051121', role: 'Footer' },
      ],
      colourNote: 'From the site’s design tokens.',
      type: { family: 'Montserrat', text: 'Montserrat sets the display and section headings. Inter sets body copy, buttons, labels and the dashboard and phone screens.', stack: "'Montserrat', sans-serif" },
    },
    {
      kind: 'process',
      label: 'Development',
      title: 'Built to *stay editable.*',
      body: 'The site is a single-page React and TypeScript app built with Vite, styled with plain CSS from one set of design tokens. Fonts are self-hosted and it needs no API keys or environment variables. It is deployed on Vercel.',
      steps: [
        { title: 'Product visuals as code', text: 'The dashboard and the phone screen are HTML, CSS and SVG, so they stay sharp. Their data sits in constants at the top of each file, so changing a name or a figure takes one line.' },
        { title: 'Artboards that scale', text: 'A small hook measures each visual’s container and scales its fixed-size artboard to fit, so the dashboard, phone and hero collage keep their proportions at every width.' },
        { title: 'Light images', text: 'The site’s images were converted to WebP, cutting them from about 19 MB to about 400 KB.' },
        { title: 'Checked before launch', text: 'Links, the mobile menu, the FAQ accordion, the testimonial carousel and newsletter validation were tested at desktop, tablet and phone widths, and the production build shows no console errors.' },
      ],
      figures: [
        {
          image: wide('for-schools', 1127, 'The For schools section on Dreamfund blue: “Smart financial tools that give schools total control and clarity.”, four features with dividers (manage wallets, track fees, generate reports, disburse salaries) and Get started, beside the dashboard in a glass frame running off the right edge.'),
          caption: 'For schools at desktop width: features as a divided list, and the dashboard in a glass frame running off the edge.',
          span: 'wide',
        },
      ],
    },
    // The site where a parent or bursar would meet it: on a laptop at a cafe table (Pexels photo, Pexels licence; page mapped in).
    {
      kind: 'showcase',
      layout: 'bleed',
      caption: 'The landing page, on a laptop.',
      shots: [{ name: 'photo-cafe', w: 2000, h: 1333, widths: [900, 1600, 2000], alt: 'The Dreamfund landing page on a laptop on a cafe table.' }],
    },
    // A breather before the film: the site on a tablet, on its own.
    {
      kind: 'showcase',
      layout: 'stage',
      tone: 'tint',
      shots: [{ name: 'tablet', w: 1400, h: 1109, widths: [900, 1400], alt: 'The Dreamfund website on a tablet.' }],
    },
    {
      kind: 'video',
      label: 'The film',
      title: 'Dreamfund *in motion.*',
      body: 'A short film of the Dreamfund landing page.',
      asset: 'DREAMFUND_WEBSITE_VIDEO',
      useFilm: true,
      still: landing,
    },
    {
      kind: 'gallery',
      label: 'The final experience',
      title: 'From promise *to download.*',
      body: 'The full page, section by section, ending on the app download panel and the footer.',
      images: [
        wide('for-parents', 911, 'The For parents section: the hand-held phone with the parent app beside “Simple financial support that helps parents stay on top of school fees.”, four features with dividers and Download app.'),
        wide('testimonials', 644, 'Real stories from people like you: three white quote cards from a school owner, a parent and a school finance manager, with arrows and small dots.'),
        wide('faq', 539, 'What you need to know: the heading and a Contact our team link beside a divided list of six questions.'),
        wide('download-footer', 780, 'Download the Dreamfund parent app on iOS or Android today, with Google Play and App Store buttons, above the navy footer with quick links, social links and a newsletter sign-up.'),
      ],
      caption: 'For parents, testimonials, FAQs, and the download panel with the footer, at desktop width.',
      layout: 'editorial',
      tone: 'soft',
    },
  ],
  closing: {
    title: 'Less stress about *school fees.*',
    body: 'A landing page that tells schools and parents what Dreamfund does for each of them, shows each the product they would use, and is live to visit.',
  },
}
