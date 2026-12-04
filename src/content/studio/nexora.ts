import type { Pic, StudioCase } from './types'

/*
  Nexora — a landing page and product film for a financial operations platform concept: payment visibility, invoice
  reconciliation and cash-flow intelligence in one view. Web design, illustration, motion and front-end, 2026.
  Sources: the live site (the Nexora project folder, `node serve.mjs`), its README.md and DESIGN-SYSTEM.md, the film's
  README (film/README.md) and the Claude Code session that built it (Nov 23–24, 2026). Screenshots are of the running
  site with reduced motion on, so every illustration is in its designed final state; film stills are frames of the film.

  Flags: Nexora is a product concept. Its own footer says "Figures shown are illustrative", so the dashboard numbers
  ($412,850 received, 7 items to review…) are sample data, not results, and are not repeated as claims. There are no
  users, metrics or research to report; the case study describes the work, not outcomes.
*/

const pic = (name: string, w: number, h: number, widths: number[], alt: string): Pic => ({ name, w, h, widths, alt })
const phone = (name: string, alt: string): Pic => pic(name, 780, 1688, [400, 780], alt)
const still = (name: string, alt: string): Pic => pic(name, 1600, 900, [900, 1600], alt)

const hero = pic('hero', 1600, 1000, [900, 1600], 'The Nexora hero: “Know where your money stands.”, with Explore NEXORA and See how it works, beside an isometric line drawing of a device showing a $264,900 cash position, joined to a lane of payments, a lane of invoices with pins, and a weekly bar chart.')

export const nexora: StudioCase = {
  slug: 'nexora',
  name: 'Nexora',
  meta: {
    title: 'Nexora — Aurel Studio case study',
    description: 'Nexora: a landing page and product film for a financial operations platform concept that brings payments, invoices and cash flow into one view, told through one isometric illustration system. A website development case study by Aurel Studio.',
  },
  theme: { ink: '#0E0E0E', accent: '#737373', onAccent: '#FFFFFF', deep: '#0E0E0E', soft: '#FAFAFA', tint: '#ECECEC' , display: { family: 'Inter Tight', weight: 600, tracking: '-0.045em' }},
  category: 'Website development',
  categories: ['Development'],
  liveUrl: 'https://nexora-six-omega-87.vercel.app/',
  card: hero,
  summary: 'A landing page and 24-second product film for a financial operations concept, drawn and animated from one isometric illustration kit.',
  video: { src: '/assets/studio/nexora/nexora-film-720.mp4', poster: '/assets/studio/nexora/nexora-film-poster.jpg' },
  attribution: 'Designed by Pelumi Kehinde · Aurel Studio',
  hero: {
    number: 'Case study — Nexora',
    title: 'Know where your *money stands.*',
    lead: 'A landing page and product film for Nexora, a financial operations platform concept.',
    intro: 'Payments, invoices and cash-flow information usually live in separate tools. Nexora brings them into one view, and the site explains how by following a single payment through the system.',
    facts: [
      ['Discipline', 'Web design, Illustration, Motion design, Front-end development'],
      ['Platform', 'Web, desktop and mobile'],
      ['Deliverables', 'Landing page, product film'],
      ['Year', '2026'],
    ],
    main: hero,
    second: phone('phone-hero', 'The Nexora hero on a phone.'),
  },
  sections: [
    {
      kind: 'overview',
      label: 'Overview',
      title: 'Three streams, *one view.*',
      body: [
        'Nexora is a concept for growing businesses that need a clearer picture of their money. It puts three things side by side: payment activity as it arrives, invoices matched to the payments that settle them, and an outlook of what has been received and what is still expected.',
        'The project took Nexora’s landing page from a finished design to a live website, then added a product film. The brief was to keep the design exactly as drawn and make its isometric illustrations explain the product: individual parts that build, connect and change state as the visitor scrolls, instead of static pictures sitting in their sections.',
      ],
      facts: [
        ['Project', 'Nexora landing page and film'],
        ['Studio', 'Aurel Studio'],
        ['Audience', 'Finance and operations teams at growing businesses'],
        ['Built with', 'HTML, CSS and JavaScript, no frameworks or packages'],
      ],
    },
    // A photographed moment: the real screen in a real scene (Pexels photo, Pexels licence; screen mapped in).
    {
      kind: 'showcase',
      layout: 'feature',
      tone: 'deep',
      label: 'On the phone',
      title: 'The overview, *in the hand.*',
      body: 'Received this month, outstanding and expected, cash inflow by week and what needs review: the same overview, composed for a phone.',
      shots: [{ name: 'photo-desk', w: 1600, h: 2400, widths: [900, 1600], alt: 'The Nexora overview on a phone held over a dark desk.' }],
    },
    {
      kind: 'statement',
      label: 'The opportunity',
      lines: ['Your money moves across the business.', 'Your visibility should too.'],
      body: 'Payments arrive in a bank portal, invoices go out from an invoicing tool, and the two are matched by hand in a spreadsheet. Before the page can sell one connected view, it has to show the gaps between those tools, and that is what its first illustration and the film’s opening do.',
      images: [
        still('film-4-6s', 'Frame from the Nexora film: three separate platforms, a bank, invoicing and a spreadsheet, floating apart at different heights with rails that lead nowhere.'),
        still('film-1-2s', 'Frame from the Nexora film: close on the bank platform, with a stack of coins and one ink payment about to slide out onto a rail that ends in nothing.'),
        still('film-8-6s', 'Frame from the Nexora film: the three tools gliding into formation as the Nexora view drops into place above them.'),
      ],
      caption: 'Frames from the film’s first ten seconds: the tools apart, a payment with nowhere to go, then the system assembling.',
      closing: 'The story the page tells: from *scattered tools* to one connected view.',
    },
    {
      kind: 'priorities',
      label: 'The thinking',
      title: 'One object, *one meaning.*',
      intro: 'The illustrations carry the argument, so each object means the same thing everywhere it appears: in the hero, in each section and in the film. A visitor who learns the coin in the hero can read every drawing after it.',
      items: [
        { title: 'A coin is a payment', text: 'Single coins travel the lanes; stacks sit where payments have collected.' },
        { title: 'A document with a pin is an invoice', text: 'A filled pin means matched. An open ring means it needs review.' },
        { title: 'A bar is a week of cash', text: 'Solid for received, ink for today, a dashed outline for what is expected.' },
        { title: 'A rail is a connection', text: 'A flow line along it shows which way the information moves.' },
        { title: 'The device with three lights is Nexora', text: 'One light per stream: payments, invoices, cash flow.' },
        { title: 'Ink means “look here”', text: 'Everything is drawn in white and greys. Black is kept for the one thing that matters in each scene.' },
      ],
      note: 'From the project’s illustration and motion rules (DESIGN-SYSTEM.md).',
      tone: 'soft',
    },
    {
      kind: 'system',
      label: 'Visual language',
      title: 'Monochrome, *on purpose.*',
      body: 'Nexora uses no brand colour. Ink, a few greys and white keep a financial interface calm, and let black do one job: point at what matters. Thin frame lines with square corner markers run down the page and hold the sections together.',
      colours: [
        { name: 'Ink', hex: '#0E0E0E', role: 'Type, actions and the one thing to look at' },
        { name: 'Ink 2', hex: '#2B2B2B', role: 'Secondary text' },
        { name: 'Mute', hex: '#737373', role: 'Body copy and labels' },
        { name: 'Soft', hex: '#A6A6A6', role: 'Quiet labels' },
        { name: 'Line', hex: '#ECECEC', role: 'Frame lines and dividers' },
        { name: 'Panel', hex: '#FAFAFA', role: 'Dashboard and panel backgrounds' },
      ],
      colourNote: 'From the site’s design tokens.',
      type: { family: 'Inter Tight', text: 'Inter Tight at weight 500 with tight tracking sets the display headings; Inter sets body copy, labels and the dashboard.', stack: "'Inter Tight', sans-serif" },
    },
    {
      kind: 'process',
      label: 'The illustration system',
      title: 'Drawn from *one kit.*',
      body: 'An early review found the drawings rendered at anywhere from 0.68× to 1.05× of their size, with coins, documents and the device drawn at different scales, so they did not feel like one family. They were rebuilt from a single kit of parts with shared construction rules.',
      steps: [
        { title: 'True isometric', text: 'One 30° projection for every drawing, and one world unit equals one CSS pixel, so no illustration renders larger than drawn.' },
        { title: 'Shared strokes', text: 'Silhouettes, details, secondary lines and emphasis each have one weight, the same in every scene.' },
        { title: 'Three faces, one shadow', text: 'Top white, left and right in two greys, and a single soft contact shadow under each object.' },
        { title: 'A story across sections', text: 'Broken connectors in the problem, separate streams in the platform, gates in trust, and the same three objects gathered again at the close.' },
      ],
      figures: [
        { image: pic('problem', 1600, 860, [900, 1600], 'The problem section: “Your money moves across the business. Your visibility should too.” Three platforms, a bank portal, an invoicing tool and a spreadsheet, with dotted gaps between them.'), caption: '01 The problem: three tools, with nothing connecting them.', span: 'wide' },
        { image: pic('trust', 1600, 958, [900, 1600], 'The trust section: “Financial clarity starts with knowing what you can trust.” Named connections pass through gates into the Nexora device, beside three statements about connections, access and an audit trail.'), caption: '06 Trust: each connection passes a gate before it reaches the view.', span: 'wide' },
      ],
    },
    {
      kind: 'process',
      label: 'The product',
      title: 'The details behind *every decision.*',
      body: 'The product preview is built in HTML, not placed as an image. Its three callouts make the page’s promises concrete: totals that agree because they come from the same records, exceptions listed with their reason and amount, and a status on every line. The data is a sample workspace, labelled as illustrative.',
      figures: [
        { image: pic('dashboard', 1600, 1139, [900, 1600], 'The desktop dashboard: a sidebar, four totals (received this month, outstanding invoices, needs review, expected in the next 30 days), a weekly cash-inflow chart with received and expected bars, a needs-review queue and recent transactions with statuses.'), caption: 'From 1024px: the full layout. Figures count up, bars grow, and callouts 1 to 3 light up their regions in turn.', span: 'wide' },
        { image: pic('dashboard-tablet', 1200, 1616, [700, 1200], 'The dashboard at tablet width: a single column of totals, chart, review queue and transactions, without the sidebar.'), caption: 'From 721 to 1023px: one column, no sidebar.', span: 'narrow' },
      ],
    },
    {
      kind: 'annotated',
      label: 'On a phone',
      title: 'Composed for the phone, *not shrunk.*',
      body: 'Squeezing the desktop dashboard into a phone would have meant sideways scrolling or unreadable text. At 720px and below the site shows a separate composition instead: no horizontal scrolling, no scrolling inside the card, and no text under 11px.',
      image: pic('phone-dashboard', 696, 1946, [400, 696], 'The phone dashboard: Overview for October 2025 with $412,850 received this month, three tiles for outstanding, expected and needs review, an 8-week inflow chart, the review queue, recent activity and a tab bar.'),
      marks: [
        { title: 'One lead figure', text: 'The month’s received total, with three smaller tiles beneath it.', x: 90, y: 13 },
        { title: 'An 8-week chart', text: 'Received weeks solid, today marked, expected weeks outlined.', x: 90, y: 32 },
        { title: 'The review queue', text: 'Each exception with its reason and amount, as on desktop.', x: 90, y: 55 },
        { title: 'Recent activity and tabs', text: 'The latest payments with their status, and a tab bar for the other views.', x: 90, y: 78 },
      ],
      caption: 'The phone composition of the product preview, sample data.',
      tone: 'white',
    },
    {
      kind: 'journey',
      label: 'Motion',
      title: 'Scroll changes *what the picture says.*',
      body: 'Each part of an illustration has a role and a start time, and drawings build in the order the product works: surface, connections, objects, status, then labels. Scrolling moves more than position; it changes state.',
      tints: ['#FAFAFA', '#F4F4F4', '#ECECEC'],
      steps: [
        {
          eyebrow: 'Hero',
          title: 'A short story on repeat.',
          text: 'The hero assembles from the device outward. Then it loops while it is on screen: a payment travels in, the payments light flashes, the cash position ticks up and the open invoice is matched, before a new open invoice arrives.',
          screens: [phone('phone-hero', 'The Nexora hero on a phone: the headline, two actions, and the isometric device with its payment, invoice and cash-flow arms.')],
          notes: [
            { title: 'On scroll out', text: 'The three arms pull slightly apart.' },
            { title: 'On hover or tap', text: 'Each feature below highlights its arm.' },
          ],
        },
        {
          eyebrow: 'Problem and platform',
          title: 'Records that go nowhere.',
          text: 'In the problem, the three tools drift at different depths and small packets fade out in the gaps between them. In the platform section, coins slide down their lanes as you scroll, and in the cash-flow drawing the week moves on: today advances and an expected week turns into received.',
          screens: [phone('phone-problem', 'The problem illustration on a phone: the bank portal, invoicing tool and spreadsheet stacked vertically with dotted gaps between them.')],
        },
        {
          eyebrow: 'How it works',
          title: 'One payment, the whole way.',
          text: 'One payment follows the path from connect to reconcile to understand, scrubbed by the scroll, with the trail filling in behind it. Each station and step switches on as it arrives. Phones get a vertical drawing of their own rather than a scaled-down copy.',
          screens: [phone('phone-how', 'How it works on a phone: a vertical path joining three stations, from sources to invoices to the Nexora device, with Step 1 Connect beneath.')],
        },
      ],
    },
    {
      kind: 'video',
      label: 'The film',
      title: 'One payment, *one continuous shot.*',
      body: 'A 24-second loop built from the website’s own illustration kit. One ink coin is followed by an isometric camera that only pans and zooms: from the bank, through invoicing and the weekly outlook, into the Nexora view, and back to the bank to issue the next payment. The last frame matches the first, so the loop has no visible join.',
      video: { src: '/assets/studio/nexora/nexora-film-720.mp4', poster: '/assets/studio/nexora/nexora-film-poster.jpg', label: 'The Nexora film, “One payment”: a payment leaves the bank, is matched to its invoice, becomes part of the weekly cash outlook and updates the cash position, which informs the next payment.', duration: '0:24' },
      asset: 'NEXORA_FILM',
    },
    {
      kind: 'process',
      label: 'Bringing Nexora to life',
      title: 'Built *without a framework.*',
      body: 'Nexora is a static site with no dependencies. A Node script draws every illustration as inline SVG at build time from isometric geometry, so each coin, rail, document and bar is its own element that can move. The film is rendered from the same kit, so the page and the film share one visual system.',
      steps: [
        { title: 'Motion is opt-in', text: 'A script in the page head turns motion on only when reduced motion is off. Without JavaScript, or with reduced motion, every drawing shows its final designed state, and a 2.5-second failsafe removes motion if the script fails to start.' },
        { title: 'One scroll engine', text: 'One observer handles reveals. Only scenes in view are measured, once per frame, with all reads before all writes, and loops run only while their illustration is on screen.' },
        { title: 'The film as code', text: 'The whole film is a function of time. Frames were captured in headless Chrome at twice the resolution, downscaled, then encoded to MP4 and WebM at 1920×1080, 60 fps.' },
        { title: 'Rendered on a small machine', text: 'The first render ran out of memory part-way through. The renderer was rebuilt to resume where it stopped and to restart Chrome every 120 frames.' },
      ],
      figures: [
        { image: still('film-12-6s', 'Frame from the Nexora film: the payment docks at the invoicing platform, where pinned invoices stand beside a row of coins, with rails leading on to the cash outlook.'), caption: 'At invoicing: the payment docks, the match line draws and the pin fills.', span: 'half' },
        { image: still('film-19-6s', 'Frame from the Nexora film: the Nexora view above the bank and the cash outlook, all three joined by rails, with the cash position updated.'), caption: 'The connected system: the reading reaches the Nexora view and the cash position ticks up.', span: 'half' },
      ],
    },
    {
      kind: 'gallery',
      label: 'The final experience',
      title: 'From the problem *to the close.*',
      body: 'The finished page, section by section. The closing drawing gathers the same three objects on one surface, a bookend to the hero.',
      images: [
        pic('platform', 1600, 1466, [900, 1600], 'The platform section, “Three views of the same money.”: payment visibility, invoice reconciliation and cash-flow intelligence, each with its own isometric drawing.'),
        pic('principles', 1600, 907, [900, 1600], 'The principles section, “More financial context. Less searching for answers.”: three stacked layers beside one connected view, clear exceptions, and decisions with context.'),
        pic('how-it-works', 1600, 1062, [900, 1600], 'How it works, “A clearer picture starts with connected information.”: three stations joined by a path, above the steps Connect, Reconcile and Understand.'),
        pic('closing', 1600, 660, [900, 1600], 'The closing section: “Know what has moved. Know what remains. Know what comes next.” beside a round platform holding payments, invoices and the expected inflows around the Nexora device.'),
      ],
      caption: 'Platform, principles, how it works and the closing section, at desktop width.',
      layout: 'editorial',
      tone: 'soft',
    },
  ],
  gallery: [
    { src: '/assets/studio/nexora/film-16-4s-1600.webp', alt: 'Frame from the Nexora film: the payment lands on this week’s bar in the cash outlook, beside the Nexora view.', caption: 'From the film: the payment becomes part of this week’s bar, and “today” steps forward a week.' },
    { src: '/assets/studio/nexora/nexora-film-poster.jpg', alt: 'Frame from the Nexora film: the bank, invoicing, the cash outlook and the Nexora view joined in one ring of rails.', caption: 'From the film: the whole system, connected.' },
  ],
  closing: {
    title: 'Know what has moved. *Know what comes next.*',
    body: 'A landing page where the illustrations do the explaining: one payment, followed from the bank to a decision, in the same drawn language on the page and in the film.',
  },
}
