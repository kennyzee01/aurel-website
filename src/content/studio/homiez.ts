import type { Pic, StudioCase } from './types'

/*
  Homiez — roommate matching app for students. A self-initiated project, designed over six days.
  Sources: the Homiez Figma case study (Portfolio file, node 246:21462) for every screen and the wireframes; the
  Homiez Behance presentation for the story, survey highlights, competitive analysis, persona, user flow and
  design system.
*/

const phone = (name: string, alt: string): Pic => ({ name, w: 960, h: 1963, widths: [480, 960], alt })

const S = {
  splash: phone('splash', 'The Homiez splash screen: the homiez wordmark on white.'),
  onboard1: phone('onboard-1', 'Onboarding: two friends looking at a phone, with “Find the perfect roommate for you using homiez” and Get Started.'),
  onboard2: phone('onboard-2', 'Onboarding: two preference cards with match percentages, and “Tell us your preference and we hook you up right.”'),
  gender: phone('gender', 'Setup preference, step one: “What’s your preferred gender?” with Female selected.'),
  living: phone('living', 'Setup preference: “What’s your current living situation?” with Staying with family selected.'),
  budget: phone('budget', 'Setup preference: “What’s your budget range?” with a range slider, from and to fields and preset ranges.'),
  visitors: phone('visitors', 'Setup preference: “How do you feel about visitors?” with No Visitors selected.'),
  habits: phone('habits', 'Setup preference: “What are your daily habits?” with tags such as Night Owl, Study-Focused, Gym Enthusiast and Gamer.'),
  location: phone('location', 'Setup preference: “Choose your location”, with state and optional university selectors.'),
  home: phone('home', 'Home, Find a roommate: a match card for Tobi Kingsley with a match badge, location, yearly budget, an About me and lifestyle tags.'),
  map: phone('map', 'Search on a map of Lagos, with pins showing match percentages in different areas.'),
  filter: phone('filter', 'Filters: preferred gender, budget range and current living condition, with Apply.'),
  profile: phone('profile', 'A roommate profile overview: photo, match badge, location, budget, tags, living situation, About me and Send a message.'),
  chat: phone('chat', 'A chat between two potential roommates about the area, rent and bills.'),
  post: phone('post', 'Create a Quick Post: name, habits, current living situation, About and photos, with Post now.'),
}

export const homiez: StudioCase = {
  slug: 'homiez',
  name: 'Homiez',
  meta: {
    title: 'Homiez — Aurel Studio case study',
    description: 'Homiez: a roommate-matching app that helps students find the right roommate by vibe, budget and location. A product design case study by Aurel Studio.',
  },
  theme: { ink: '#0E2A45', accent: '#0695FF', onAccent: '#FFFFFF', deep: '#003257', soft: '#F5F6F6', tint: '#E6F2FD' , display: { family: 'Sora', weight: 600, tracking: '-0.045em' }},
  category: 'Product design',
  card: { name: 'hero-dark', w: 1500, h: 1125, widths: [900, 1500], alt: '' },
  attribution: 'Designed by Pelumi Kehinde · Aurel Studio',
  hero: {
    number: 'Case study — Homiez',
    title: 'The right roommate, *before move-in.*',
    lead: 'Meet Homiez. Roommate matching built for students.',
    intro: 'Homiez connects students with compatible roommates by matching preferences like budget, lifestyle and location, so campus life starts on the right foot.',
    facts: [
      ['Discipline', 'Product design, UI/UX'],
      ['Platform', 'Mobile app'],
      ['Timeline', 'Six days'],
      ['Tools', 'Figma, Miro, Photoshop, Google Forms'],
    ],
    main: phone('home', 'The Homiez home screen on an iPhone: a match card for Tobi Kingsley with lifestyle tags.'),
    // Art direction: a lived-in, photographic product: the dark device shot opens the page full-bleed.
    // The home screen on a phone in a student's hands (Pexels photo 6203792, Pexels licence; screen mapped in). The
    // earlier dark-sand render cropped the phone at full bleed under the title.
    layout: 'photo',
    backdrop: { name: 'photo-reader', w: 1600, h: 2400, widths: [900, 1600], alt: 'A student holding a phone showing the Homiez home screen and a match card.' },
    second: { name: 'hero-map', w: 1000, h: 1959, widths: [500, 1000], alt: 'The Homiez map search on a second iPhone, shown at an angle.' },
  },
  sections: [
    {
      kind: 'overview',
      label: 'Overview',
      title: 'No drama. No regrets. *Just the right match.*',
      body: [
        'Students struggle to find compatible roommates: budgets don’t line up, lifestyles clash, and the room is too far from school. Most rely on WhatsApp groups and friends of friends, and find out too late.',
        'Homiez is an app that helps students find the right roommate by vibe, budget and location. Preferences come first, then matches, each with a match percentage that shows how well two people fit before they ever talk.',
      ],
      facts: [
        ['Project', 'Homiez (self-initiated)'],
        ['Studio', 'Aurel Studio'],
        ['Designer', 'Pelumi Kehinde'],
        ['Role', 'User research, UX flow, wireframes, UI design, prototyping'],
        ['Timeline', 'Days 1–2 research and analysis · Day 3 persona and ideation · Day 4 user flow and wireframes · Days 5–6 UI design and prototype'],
      ],
      visual: { screens: [S.home, S.onboard2, S.habits], caption: 'Home, onboarding and the habits step of the preference setup.', bg: '#E6F2FD' },
    },
    {
      kind: 'research',
      label: 'Research',
      title: 'Students want *the right* roommate.',
      body: 'A survey of undergraduates asked about their roommate search: how they find one now, what they fear, and whether they would trust an app to do it.',
      questions: [
        { q: 'Admitted they have struggled to find compatible roommates', results: [['Of students surveyed', 83]] },
        { q: 'Wished for an easier way to find matching roommates', results: [['Of students surveyed', 60]] },
        { q: 'Would trust a platform that uses match percentages to connect them with ideal roommates', results: [['Of students surveyed', 93]] },
      ],
      note: 'Highlights from the student survey.',
      asked: {
        intro: 'Questions included:',
        list: [
          'Have you ever searched for a roommate before?',
          'How do you currently find a roommate?',
          'Would you trust an app to find you the right roommate?',
          'What’s your biggest fear when living with a roommate?',
          'Do you find a match percentage before chatting helpful?',
        ],
      },
      insights: ['Students want more than just “a roommate”. They want the right roommate: someone whose habits, budget and location align with theirs.'],
    },
    {
      kind: 'table',
      label: 'Competitive analysis',
      title: 'Nobody matched *on compatibility.*',
      body: 'Three roommate platforms, compared feature by feature. All filtered by budget; none matched on compatibility, designed for students or showed a match percentage.',
      columns: ['Match based on compatibility', 'Personality / lifestyle filters', 'Budget filtering', 'Student-focused design', 'Match percentage display', 'In-app messaging'],
      rows: [
        { name: 'SpareRoom', cells: [false, true, true, false, false, true] },
        { name: 'Coinquilino', cells: [false, false, true, false, false, true] },
        { name: 'Immowelt', cells: [false, false, true, false, false, false] },
      ],
    },
    {
      kind: 'personas',
      label: 'Who it’s for',
      title: 'Meet *Blossom.*',
      body: 'Blossom just moved off-campus and is tired of relying on WhatsApp groups and “referral roommates” from friends. She wants a roommate who doesn’t snore at 2am, cleans up after themselves, and doesn’t argue about NEPA bills. Budget? Tight. Vibe? Must match.',
      personas: [
        {
          name: 'Blossom',
          meta: '20 · 200L Mass Communication · University of Lagos',
          image: { name: 'persona', w: 900, h: 1158, widths: [500, 900], alt: 'Portrait of Blossom, the student persona, with headphones and a backpack.' },
          background: 'A second-year student looking for a roommate she can actually live with, close to school and within her budget.',
          goals: ['Find a roommate with a similar lifestyle and budget', 'Avoid stressful living situations', 'Live close to school, with peace of mind'],
          pains: ['Random roommates from WhatsApp groups with poor hygiene and bad habits', 'Roommates based in a different location', 'Budget mismatches'],
        },
      ],
      note: 'Needs: a stress-free, smart way to match with potential roommates; filters for budget, lifestyle and location; and confidence in the choice before moving in.',
    },
    {
      kind: 'process',
      label: 'Process',
      title: 'Six days, *from question to prototype.*',
      body: 'Research shaped a single persona and a clear flow: onboarding, a short preference setup, then matches, search, messages and a profile.',
      figures: [
        { image: { name: 'flow', w: 1800, h: 1297, widths: [1000, 1800], alt: 'The Homiez user flow: app launch, onboarding and an optional post, then the dashboard with Home, Saved, Messages and Profile, and their screens.' }, caption: 'The user flow, from launch to messaging a match.', span: 'wide' },
        { image: { name: 'lofi', w: 1374, h: 1307, widths: [1000, 1374], alt: 'Low-fidelity wireframes of three screens: home, a list view and the map search with match pins.' }, caption: 'Low-fidelity wireframes: home, results and the map.', span: 'narrow' },
      ],
    },
    {
      kind: 'journey',
      label: 'The experience',
      title: 'How Homiez *made life easier* for Blossom.',
      body: 'The high-fidelity design follows Blossom from her first screen to her first conversation with a match.',
      tints: ['#F5F6F6', '#E6F2FD', '#FFF3DE', '#E6F2FD'],
      steps: [
        {
          eyebrow: 'Onboarding',
          title: 'Welcoming from the first tap.',
          text: 'Blossom got into school and needed a roommate, but different budgets, odd vibes and far-off locations kept getting in the way. From the moment she opened Homiez, the app felt welcoming, and the promise was clear: tell us your preferences, and we’ll hook you up right.',
          screens: [S.onboard1, S.onboard2],
        },
        {
          eyebrow: 'Personalisation',
          title: 'Six quick questions about how she lives.',
          text: 'She set her preferences: gender, current living situation, budget, how she feels about visitors, her daily habits and where she wants to stay. One question per screen, with progress at the top and Skip always available.',
          screens: [S.budget, S.habits],
          notes: [
            { title: 'Budget', text: 'A range slider with typed values and common ranges in naira per year.' },
            { title: 'Habits', text: 'Pick at least three tags, from Night Owl to Study-Focused.' },
          ],
        },
        {
          eyebrow: 'Matches',
          title: 'A match that felt real.',
          text: 'On the home screen she found her first match. Habits, budget and lifestyle were right there on the card, enough to spark her interest. She tapped through to the profile, and when it still felt right, sent a message.',
          screens: [S.home, S.profile],
        },
        {
          eyebrow: 'Search',
          title: 'Searching smart, not scrolling.',
          text: 'The search tab opened a map, with match percentages pinned across different areas. She adjusted the filters for budget, lifestyle and location, zoomed in and tapped an area, and the search got more intentional.',
          screens: [S.map, S.filter],
        },
      ],
    },
    {
      kind: 'annotated',
      label: 'Conversation',
      title: 'From a match *to a plan.*',
      body: 'With one tap, Blossom reached out to her match, and they were chatting: which area works, what rent and bills would come to, how they would split them. No awkward guesswork, just two people working out whether they fit.',
      image: S.chat,
      side: [S.post],
      marks: [
        { x: 62, y: 27, title: 'The first message', text: 'Opens from the match’s profile, with the listing in context.' },
        { x: 40, y: 66, title: 'The practical details', text: 'Rent, bills and how they’d be split, settled in the chat.' },
      ],
      caption: 'The chat, and the Create a Quick Post screen for students who would rather be found.',
      tone: 'white',
    },
    {
      kind: 'gallery',
      label: 'The setup, screen by screen',
      title: 'One question *at a time.*',
      body: 'The complete preference setup, from the splash screen through the six questions that shape every match.',
      images: [S.splash, S.gender, S.living, S.visitors, S.location, S.filter],
      caption: 'Splash, gender, living situation, visitors, location and filters.',
      layout: 'phones',
      tone: 'soft',
    },
    {
      kind: 'system',
      label: 'Design system',
      title: 'Calm, warm *and easy to use.*',
      body: 'A calm, trustworthy navy and a warm orange, on a soft background that keeps the focus on people. Sora gives it a modern, friendly voice that suits students.',
      colours: [
        { name: 'Primary', hex: '#003257', role: 'Calm and trustworthy: helps students feel safe choosing roommates' },
        { name: 'Secondary', hex: '#E29000', role: 'Bold and warm: highlights key actions' },
        { name: 'Background', hex: '#F5F6F6', role: 'Soft and low-contrast: keeps the focus on content' },
        { name: 'Interface blue', hex: '#0695FF', role: 'Buttons and selected states in the screens' },
      ],
      type: { family: 'Sora', stack: "'Sora', sans-serif", text: 'Modern, friendly and very readable, with a stylish, youthful feel. Used in regular, medium, semibold and bold, from H1 down to captions.' },
    },
    {
      kind: 'video',
      label: 'The product in motion',
      title: 'See Homiez *in use.*',
      body: 'A walkthrough of the prototype, from onboarding and preferences to a match and a first message.',
      asset: 'HOMIEZ_PROTOTYPE_VIDEO',
      still: { name: 'hero-dark', w: 1500, h: 1125, widths: [900, 1500], alt: 'A Homiez profile on an iPhone, set on dark sand.' },
    },
  ],
  closing: {
    title: 'Stress-free, *vibe-checked* living.',
    body: 'Homiez matches students on lifestyle, budget and location, so finding a compatible roommate happens without the chaos or the guesswork.',
  },
}
