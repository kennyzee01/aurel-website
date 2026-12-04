import type { Pic, StudioCase } from './types'

/*
  AURA — the landing page for a fragrance house, from Pelumi's own Figma design ("2 hrs design", 19 desktop frames) to
  a live, scroll-choreographed website. Creative development, motion and front-end, November 2026.
  Sources: the live site (https://aura-one-pi-36.vercel.app/), its source (the Aura Perfume project folder: app/ and
  INTERACTION-STRATEGY.md), the showcase-video production, and the Claude Code sessions that built and refined it
  (Nov 24–25, 2026). Desktop screenshots are frames of the showcase capture of the current build at 1600×900, apart
  from the hero, which is a capture of the live site; phone screenshots are of the live site at 390px.

  Flags: the prices ($82.81…), the stats (5,000+, 4.9/5, 100%), the "used by" avatars and the quote are the design's
  own content, not results, and are not repeated as claims. Shop, search and cart are interface only: there is no
  store behind them yet. The site is live but still in development (`stage`); what remains is listed in the last
  section, taken from the build notes, not guessed.
*/

const pic = (name: string, w: number, h: number, widths: number[], alt: string): Pic => ({ name, w, h, widths, alt })
const shot = (name: string, alt: string): Pic => pic(name, 1600, 900, [900, 1600], alt)
const phone = (name: string, alt: string): Pic => pic(name, 780, 1688, [400, 780], alt)

const hero = shot('hero', 'The AURA hero: “Not Just a Scent. It’s a Presence.” and Explore the presence, beside a woman against a blue sky holding the Dilla Lucci bottle out to the camera, with product cards and a Dilla Lucci 01 / 04 switcher on the right.')

export const aura: StudioCase = {
  slug: 'aura',
  name: 'Aura',
  meta: {
    title: 'Aura — Aurel Studio case study',
    description: 'Aura: the landing page for AURA, a fragrance house, taken from a Figma design to a live website where one perfume bottle carries the story from section to section. Live and still in development. A website design and development case study by Aurel Studio.',
  },
  // Accent: the Luxury Gold colourway's accent (the bottle's gilt), which reads on cream and on the oxblood sections alike.
  theme: { ink: '#000006', accent: '#A26A12', onAccent: '#FFFFFF', deep: '#5B0F12', soft: '#F8F4EE', tint: '#F0E0DD' , display: { family: 'Cormorant Garamond', weight: 600, tracking: '-0.02em', italic: true }},
  category: 'Website design and development',
  categories: ['Website', 'Development'],
  liveUrl: 'https://aura-one-pi-36.vercel.app/',
  stage: 'in-development',
  card: hero,
  summary: 'A landing page for a fragrance house, built from a Figma design into a scroll-choreographed website where one perfume bottle carries the story. Live, and still in development.',
  video: { src: '/assets/studio/aura/aura-film-1080.mp4', poster: '/assets/studio/aura/aura-film-poster.jpg', autoplay: true, muted: true, loop: true, controls: false },
  attribution: 'Designed by Pelumi Kehinde · Aurel Studio',
  hero: {
    number: 'Case study — Aura',
    title: 'Not just a scent. *It’s a presence.*',
    lead: 'The landing page for AURA, a fragrance house, from Figma design to a live, animated website.',
    intro: 'The design was finished before any code was written. The work was to keep it exactly as drawn and let it move: four scents, one bottle, and a scroll that carries the bottle from the hero to the footer.',
    facts: [
      ['Discipline', 'Web design, Creative development, Motion design, Front-end development'],
      ['Platform', 'Web, desktop and mobile'],
      ['Status', 'Live · In development'],
      ['Year', '2026'],
    ],
    main: hero,
    second: phone('phone-hero', 'The AURA hero on a phone.'),
  },
  sections: [
    {
      kind: 'overview',
      label: 'Overview',
      title: 'Four scents, *one bottle.*',
      body: [
        'AURA is a fragrance house with four scents: Dilla Lucci, Emerald Couture, Luxury Gold and Burgundy Faceted. Each is the same shell-shaped bottle with a black dome cap and a gold collar, in its own colour, and the landing page introduces them one by one before following a single bottle through a spray, a closing cap and into the footer, where it becomes the R in AURA.',
        'The page was designed in Figma first. The brief for the build was not a straight conversion: keep the design’s integrity, and bring it to life with choreographed motion, transitions and interactions at the level of the creative-development studios it was benchmarked against.',
      ],
      facts: [
        ['Project', 'AURA landing page'],
        ['Studio', 'Aurel Studio'],
        ['Status', 'Live, still in development'],
        ['Built with', 'React, TypeScript and Vite, with GSAP and ScrollTrigger, Lenis smooth scroll and OGL for WebGL'],
      ],
    },
    // A photographed moment: the real screen in a real scene (Pexels photo, Pexels licence; screen mapped in).
    {
      kind: 'showcase',
      layout: 'feature',
      focus: 'bottom',
      tone: 'deep',
      label: 'On the phone',
      title: 'The presence, *in the hand.*',
      body: 'The hero on a phone: the headline, Explore the presence and the scent carousel, with Cormorant Garamond carrying the voice.',
      shots: [{ name: 'photo-hands', w: 1600, h: 2400, widths: [900, 1600], alt: 'The AURA hero on a phone, held between two hands against dark fabric.' }],
    },
    {
      kind: 'statement',
      label: 'The opportunity',
      lines: ['The design already implied the motion.', 'The build had to find it.'],
      body: 'The Figma board is one long page of 19 desktop frames, and an audit before the build found that several of them are not separate sections but states of the same moment: a grid of fragrance names, then a card emerging from its centre; the same scene four times in four colours; a stack of notes in a different order each frame; a bottle with its cap on, off, then on again. Read as storyboards, they told the build where to pin, what to scrub and what to hand from one section to the next.',
      images: [
        shot('index', 'The collection index: a grid of the four fragrance names, Emerald Couture, Dilla Lucci, Luxury Gold and Amber, set in a light serif on cream with faint wave lines.'),
        shot('index-card', 'The same index a moment later: a card showing the Dilla Lucci bottle has emerged from the centre of the grid, pushing the names outward.'),
        shot('dilla', 'The Dilla Lucci scene: plum backdrop, the bottle between “Dilla” and “Lucci”, a gloved hand reaching down, a $82.81 price tag, Limited release and Shop Now.'),
      ],
      caption: 'One storyboard, three states: the name grid, the card emerging from it, and the card opened into the full Dilla Lucci scene.',
      closing: 'The page is one continuous piece, *not ten sections in a row.*',
    },
    {
      kind: 'priorities',
      label: 'The thinking',
      title: 'Ideas that run *through the page.*',
      intro: 'A strategy written before the build named the motifs the design keeps returning to, and every section was built around them rather than given its own effect.',
      items: [
        { title: 'The bottle is the protagonist', text: 'It is in nearly every section, and the last frames of the design already animate it. The scroll hands it from scene to scene instead of introducing it again.' },
        { title: 'Type splits around the product', text: '“Dilla | Lucci”, “Emerald | Couture”, “Lasting | Impressions”, and finally AU, the bottle, A.' },
        { title: 'One thread', text: 'The lavender wave under the hero and the blue ribbon tied around the scent notes are the same line, carried through the page.' },
        { title: 'Depth from layers', text: 'The hero is a sky, a model and a separate bottle, each moving at its own rate; flowers sit in front of and behind the bottle.' },
        { title: 'One easing vocabulary', text: 'One curve for entrances, one for scrubbed travel and a short overshoot only for tactile things, so the whole site moves with one feel.' },
        { title: 'Reduced motion still works', text: 'With reduced motion on, smooth scrolling and pinning are off, and each storyboard state shows as its own still section.' },
      ],
      note: 'From the project’s interaction strategy (INTERACTION-STRATEGY.md).',
      tone: 'soft',
    },
    {
      kind: 'system',
      label: 'Visual language',
      title: 'Editorial luxury, *jewel tones.*',
      body: 'A warm cream base, near-black ink and an oxblood that ends the page, with each scent bringing its own colour field. A high-contrast serif carries the display type and a geometric sans the interface, and the blue call-to-action buttons glow, as drawn in the design.',
      colours: [
        { name: 'Cream', hex: '#F8F4EE', role: 'The page’s base' },
        { name: 'Ink', hex: '#000006', role: 'Type' },
        { name: 'Oxblood', hex: '#5B0F12', role: 'The footer and the burgundy scent' },
        { name: 'Blush', hex: '#F0E0DD', role: 'The bottle story' },
        { name: 'Notes', hex: '#DDEDF0', role: 'The scent notes section' },
        { name: 'Lavender', hex: '#B4C3FF', role: 'The hero’s wave' },
        { name: 'Call to action', hex: '#0073FF', role: 'Buttons, with a glow' },
      ],
      colourNote: 'From the site’s design tokens.',
      type: { family: 'Cormorant Garamond', text: 'Cormorant Garamond sets the display type, from the hero headline to the split scent names; Manrope sets body copy, labels and the interface.', stack: "'Cormorant Garamond', serif" },
    },
    {
      kind: 'process',
      label: 'The first seconds',
      title: 'A preloader made from *the real logo.*',
      body: 'The preloader is built from the brand file itself, split into its wordmark, four-point star and “Fragrance House” line: the star turns into place and catches the light, and the name blooms out of it. Its counter follows real loading rather than a timer. It holds at 99 until every image the hero shows first is decoded, then closes on 100 and parts to reveal the hero. A broken image never blocks it, and after eight seconds the site opens regardless.',
      steps: [
        { title: 'Four scents in the hero', text: 'The arrows switch the bottle in the model’s hand between the four scents, each from its own photograph in the Figma file, cut out and lined up with the model so the hand doesn’t jump.' },
        { title: 'Cards that follow', text: 'The product cards and the 01 / 04 switcher change with the bottle.' },
      ],
      figures: [
        { image: shot('preloader', 'The AURA preloader: the AURA wordmark with its star above “Fragrance House” on warm cream, with the loading counter beneath.'), caption: 'The preloader at rest, matching the logo exactly.', span: 'wide' },
        { image: shot('hero-emerald', 'The hero switched to Emerald Couture: the same model now holds the green and gold bottle.'), caption: 'Emerald Couture in the hero.', span: 'half' },
        { image: shot('hero-gold', 'The hero switched to Luxury Gold: the model holds the gold bottle, with its card in the switcher.'), caption: 'Luxury Gold in the hero.', span: 'half' },
      ],
    },
    {
      kind: 'process',
      label: 'The collection',
      title: 'One stage, *four personalities.*',
      body: 'The card that emerges from the name grid opens into a pinned scene, and scrolling changes its scent. The backdrops are rendered as one WebGL plane, and between scents the new colour rises through the old one along a noisy, ink-like front. The split title parts and the next name assembles, the price and badge change, and a side index lets you jump straight to a scent.',
      figures: [
        { image: shot('emerald', 'The Emerald Couture scene: deep green backdrop, the green and gold bottle between “Emerald” and “Couture”, $88.81 and Exclusive Fragrance.'), caption: 'Emerald Couture.', span: 'half' },
        { image: shot('gold', 'The Luxury Gold scene: amber backdrop, the gold bottle between “Luxury” and “Gold”, $80.21 and Premium Ingredients.'), caption: 'Luxury Gold.', span: 'half' },
        { image: shot('burgundy', 'The Burgundy Faceted scene: burgundy backdrop, the red bottle between “Burgundy” and “Faceted”, and Signature Scents.'), caption: 'Burgundy Faceted, the bottle the rest of the page follows.', span: 'wide' },
      ],
    },
    {
      kind: 'process',
      label: 'Between the scents',
      title: 'Choosing a *mood.*',
      body: 'After the colour comes a quieter stretch. The stats roll in as odometer digits. “How Do You Want To Be Remembered?” offers three moods, Untamed, Golden Hour and After Hours, on a carousel you drag, and each one tints the section. In Scent Notes, a blue ribbon is tied around a stack of notes, and as you scroll each note peels away to the next: The Compliment, The Presence, The Comfort, The Mystery.',
      figures: [
        { image: shot('golden-hour', 'How Do You Want To Be Remembered?: three mood cards, Untamed, Golden Hour in focus, and After Hours, with Find Your Fragrance.'), caption: 'The mood carousel on Golden Hour.', span: 'half' },
        { image: shot('after-hours', 'The mood carousel dragged on to After Hours, with the section’s tint shifted to match.'), caption: 'Dragged on to After Hours.', span: 'half' },
        { image: shot('note-1', 'Scent Notes: a blue ribbon tied around a stack of sticky notes, the top one yellow, 01 The Compliment.'), caption: '01 The Compliment, tied in the ribbon.', span: 'half' },
        { image: shot('note-3', 'Scent Notes further on: the orange note peeling away to reveal the green 03 The Comfort.'), caption: 'A note peels away to 03 The Comfort.', span: 'half' },
      ],
    },
    {
      kind: 'process',
      label: 'The bottle story',
      title: 'You don’t just wear it. *You feel it.*',
      body: 'The design’s last frames show the bottle in three beats, and they became one pinned sequence. The bottle stands still among the flowers; the cap lifts; only the small nozzle turns to face left, presses, and sprays. The mist is drawn on a canvas as a function of time, so the scroll can scrub it forwards and backwards exactly. “You Don’t Just Wear It.” dissolves as the mist passes over it and “You Feel It.” forms out of the haze. Then the cap comes back down and seats, and the same bottle stands between “Lasting” and “Impressions”.',
      steps: [
        { title: 'Only the nozzle moves', text: 'An early version turned the whole bottle to aim the spray. It was rebuilt so the bottle stays upright and still, and the nozzle opening, cut out as its own layer, turns on its own.' },
        { title: 'The cap closes, it doesn’t snap', text: 'Scroll snapping was cutting the cap’s return short. Its closing now runs as one continuous move on the scroll timeline, and the next section waits until it has seated.' },
        { title: 'One bottle, not two', text: 'The story used to cross-fade to a separate bottle image for “Lasting Impressions”, and the footer had its own copy. Both were removed; the same layered bottle stays on screen throughout.' },
        { title: 'Headings that don’t clip', text: 'The heading was revealed through a mask one line tall, which cut the letters as they rose. They now rise fully drawn, behind the bottle.' },
      ],
      figures: [
        { image: shot('wear-it', 'The bottle story: “You Don’t Just Wear It.” beside the burgundy bottle standing among roses and lilies on blush.'), caption: 'The bottle at rest, cap on.', span: 'half' },
        { image: shot('feel-it', 'The bottle story after the spray: “You Feel It.” beside the bottle, its cap lifted and the gold nozzle showing.'), caption: 'After the spray: “You Feel It.”', span: 'half' },
        { image: shot('lasting', 'Lasting Impressions: the same bottle, cap closed, standing between the words “Lasting” and “Impressions”.'), caption: 'The same bottle, cap closed, between the split words.', span: 'half' },
        { image: shot('footer', 'The footer: the bouquet carries on over the top of the oxblood footer, and the bottle sits in place of the R in the large AURA wordmark.'), caption: 'Into the footer: the bottle becomes the R.', span: 'half' },
      ],
    },
    {
      kind: 'process',
      label: 'Into the footer',
      title: 'The bottle *comes home.*',
      body: 'A bottle can’t leave its own section, so there are two copies of the same layers, one in each, moved by the same scroll value and cut at the same edge, so on screen they read as one bottle passing behind the bouquet and easing down into the wordmark’s R. The bouquet already extended below the story section and was being cut off there; the footer now shows that hidden lower part, one screen-height lower so it continues pixel for pixel, with the story’s grain applied so the petals match across the line.',
      figures: [],
    },
    {
      kind: 'gallery',
      label: 'On a phone',
      title: 'Composed for the phone, *not shrunk.*',
      body: 'The Figma file has no mobile frames, so the phone layout was designed during the build: a reframed hero with the bottle at a balanced size, a mobile menu, and pinned sequences shortened for the smaller screen. It was checked at 375, 390, 414 and 430px and in landscape. On narrow screens the bottle rests in the footer instead of travelling into it.',
      images: [
        phone('phone-hero', 'The AURA hero on a phone: the headline, Explore the presence and the Dilla Lucci switcher above the model holding the bottle.'),
        phone('phone-notes', 'Scent Notes on a phone: the ribbon tied around the yellow note, 01 The Compliment.'),
        phone('phone-feel-it', 'The bottle story on a phone: “You Feel It.” above the bottle among the flowers.'),
        phone('phone-lasting', 'Lasting Impressions on a phone, the heading above the bottle.'),
        phone('phone-footer', 'The footer on a phone: the bottle in the AURA wordmark, with the footer links beneath.'),
      ],
      caption: 'The landing page on a phone, 390px wide.',
      layout: 'phones',
      tone: 'soft',
    },
    // A breather before the film: one of the site's own editorial moments, edge to edge.
    {
      kind: 'showcase',
      layout: 'bleed',
      shots: [shot('quote', 'A section of the Aura site: a woman in an oxblood dress holding a fan-shaped perfume bottle, beside the line “You don’t need to say a word to leave an impression.” and a Find Your Fragrance button.')],
    },
    {
      kind: 'video',
      label: 'The film',
      title: 'The site, *as it plays.*',
      body: 'A one-minute showcase of the page, held in one fixed frame with no zooms: the preloader, the hero switching scents, the collection, the moods, the notes, the spray and the bottle settling into the footer. Every movement is the page’s own animation.',
      video: { src: '/assets/studio/aura/aura-film-1080.mp4', poster: '/assets/studio/aura/aura-film-poster.jpg', label: 'The AURA website showcase: the preloader, the hero switching between four scents, the collection, the mood carousel, the scent notes, the spray sequence and the bottle settling into the footer.', duration: '1:01' },
      asset: 'AURA_FILM',
    },
    {
      kind: 'process',
      label: 'Where it stands',
      title: 'Live, and *still in development.*',
      body: 'The landing page is online and every section described here works on desktop and on phones. It is not finished: the work so far is the experience, and the parts behind it are still to come.',
      steps: [
        { title: 'Live now', text: 'The full landing page: preloader, hero, collection, stats, moods, scent notes, quote, bottle story and footer, on desktop and mobile.' },
        { title: 'No store yet', text: 'Shop, search and the cart are interface only, and the footer’s contact and social links are placeholders.' },
        { title: 'Narrow screens', text: 'At 820px and below the bottle doesn’t travel into the footer, and the flowers don’t extend over it.' },
        { title: 'Loading and reduced motion', text: 'On slow connections the page is blank until the script that draws the preloader arrives; and with reduced motion on, the pinned sections after the collection were measured too high when last checked.' },
      ],
      figures: [],
    },
  ],
  gallery: [
    { src: '/assets/studio/aura/mist-1600.webp', alt: 'The bottle story mid-spray: the cap lifted and a fine mist leaving the nozzle as “You Don’t Just Wear It.” dissolves.', caption: 'Mid-spray: the old line dissolves in the mist.' },
    { src: '/assets/studio/aura/stats-1600.webp', alt: 'The stats: Signature fragrances 5,000+ happy customers, For a lasting impression 4.9/5, Extraordinary moments 100%, in rows on cream.', caption: 'The stats roll in as odometer digits (the design’s own figures).' },
    { src: '/assets/studio/aura/quote-1600.webp', alt: 'The quote: a woman in a burgundy dress holding the bottle, beside “You don’t need to say a word to leave an impression.” and Find Your Fragrance.', caption: 'The quote, with a light that follows the cursor.' },
  ],
  closing: {
    title: 'Lasting *impressions.*',
    body: 'A finished design brought to life without being redrawn: one bottle, followed from a hand in the sky to the R of its own name. The page is live, and AURA is still being built.',
  },
}
