import type { Pic, StudioCase } from './types'

/*
  Noma — a travel discovery and planning app: find a place through a photograph, a short video, a mood or what is
  near you, then save it and plan the days. Product design, interaction and motion design, mobile development, 2026.
  Sources: the Claude Code session that designed and built it (Nov 16–20, 2026: Figma file, showcase films, then the
  Expo app in phases), the project folder (`Downloads/Builds/Noma`: docs/NOMA_Phase1_Audit.md, SETUP.md,
  PLACE_SOURCES.md, WATCH_SOURCES.md, mobile/src/theme/tokens.ts) and the running app (Expo web build on :8081),
  captured at phone size (390×844 @2x) on Nov 24, 2026, signed in with the app's local demo account.

  Flags:
  - The app is built and tested in its web build only. Its Supabase backend (schema, row-level security, storage) is
    written but not connected, so accounts, trips and saves are kept on the device. It is not in an app store.
  - The three films were rendered from the Figma designs before the app was built, so they show the earlier Home
    ("Where to next?") and the mock ratings ("4.8 · 2.1k reviews") that the built app deliberately dropped. They are
    captioned as design-stage films; nothing here repeats those numbers.
  - Destination copy and photos in the international catalogue are sample content. The Nigerian places are
    researched (Wikipedia, OpenStreetMap; photos from Wikimedia Commons, credited in the app).
  - No users, research, ratings or results exist to report; the case study describes the work.
*/

const pic = (name: string, w: number, h: number, widths: number[], alt: string): Pic => ({ name, w, h, widths, alt })
const phone = (name: string, alt: string): Pic => pic(name, 780, 1688, [400, 780], alt)
const still = (name: string, alt: string): Pic => pic(name, 1600, 900, [900, 1600], alt)

const hero = pic('hero', 1600, 1560, [900, 1600], 'Two NOMA screens: the Kyoto destination page with a cherry tree in bloom beside a pagoda, a strip of photos, weather, season and ideal stay, and Plan Kyoto; behind it the Home screen, “Find somewhere worth experiencing.”, with an Up next Kyoto trip and Lekki Conservation Centre around Lagos.')
const cover = pic('cover', 1600, 1000, [900, 1600], 'Three NOMA screens on a pale blue field: Home around Lagos, the Kyoto destination page in front, and Inspire Me results with Amalfi Coast as the best match.')

const s = {
  home: phone('home', 'NOMA Home in Lagos with the Nature category on: the search field, an Up next card for a three-day Kyoto trip, Lekki Conservation Centre around Lagos, and the Inspire me button.'),
  watch: phone('watch', 'Watch: a full-screen aerial clip of the Lekki-Ikoyi Link Bridge with Like, Save, Share and sound controls, the place name, a credit to the filmmaker on Pexels, and View place.'),
  discover: phone('discover', 'Discover: “Discovering in Lagos, Nigeria”, Lagos / Nigeria / World scopes, category chips and 50 places in Lagos with a list or map view.'),
  discoverList: phone('discover-list', 'Discover list in Lagos: New Afrika Shrine and Johnson Jakande Tinubu Park with photos, kind, distance from Ikeja and a one-line description.'),
  mood: phone('inspire-mood', 'Inspire Me, step 1 of 3: “What are you in the mood for?” with Slow mornings and Beach escapes picked from six photo tiles.'),
  feel: phone('inspire-feel', 'Inspire Me, step 2: “How should it feel?” with atmosphere, length, season and budget chips; Romantic and About a week are selected.'),
  results: phone('inspire-results', 'Inspire Me results: “3 places for you”, with Amalfi Coast, Italy as the best match for beaches and a seven-day stay.'),
  why: phone('inspire-why', 'The best match’s “Why it fits” list, followed by Bali and Maldives under Also for you, and Shuffle and Explore buttons.'),
  kyoto: phone('kyoto', 'The Kyoto destination page: a cherry tree in bloom over a pagoda, a photo strip, the name and summary, 5°C clear today, Autumn with the best months, 3–6 days ideal stay, Good for tags, and Plan Kyoto.'),
  tips: phone('kyoto-tips', 'Further down the Kyoto page: the Gion at dusk experience card, a month bar for the best time to visit, and numbered local tips.'),
  dates: phone('plan-dates', 'Add Kyoto to a trip: New trip selected and a November calendar with the 27th to the 29th picked, and Create trip.'),
  trip: phone('trip', 'The Kyoto trip: 27–29 Nov, 3 days, 3 places, days to go, days planned and the weather, then a card for each day.'),
  itinerary: phone('itinerary', 'The itinerary for Day 01: Nishiki Market and Tea in Uji in the morning, Gion at dusk in the evening, each with a photo and View place.'),
  edit: phone('itinerary-edit', 'Edit Day 01: “Hold and drag to reorder. Times shift to fit.”, with 09:30 Nishiki Market, 11:15 Tea in Uji and 17:30 Gion at dusk as a set time.'),
  trips: phone('trips', 'Trips: the upcoming Kyoto trip with an “In 3 days” badge, its progress (1 of 3 days planned) and Saved places.'),
  tarkwa: phone('place-tarkwa', 'The Tarkwa Bay Beach place page: a credited photo, beach 23 km from Ikeja, a short description, tags, “Public information · not verified by NOMA”, Directions and Watch a clip.'),
  budget: phone('place-budget', 'The visit budget on Tarkwa Bay Beach: visitors, an entry fee marked “needs confirmation”, and the visitor’s own estimates for activities, food and transport.'),
  location: phone('place-location', 'Tarkwa Bay Beach location and reviews: a map, “Reached by boat, so we don’t estimate a travel time”, Directions, and an empty reviews state.'),
  hours: phone('place-hours', 'Nike Art Gallery opening hours: “Hours from OpenStreetMap · not verified by NOMA”, Open now · closes 6pm, and the week’s hours.'),
  search: phone('search', 'Search: “Ideas to start with” and Browse by mood: Beaches, Nature, Culture, City escapes and Food.'),
  signin: phone('signin', 'Sign in: “Welcome back”, Continue with Google, email and password, and a small Demo account caption.'),
  profile: phone('profile', 'Profile: trips, countries and saved counts, Your travel, and settings including trip reminders, discovery location, language and currency.'),
}

export const noma: StudioCase = {
  slug: 'noma',
  name: 'Noma',
  meta: {
    title: 'Noma — Aurel Studio case study',
    description: 'Noma: a travel discovery and planning app that starts before the destination, through a photograph, a short video, a mood or a place nearby, then turns it into a planned trip. A product design and development case study by Aurel Studio.',
  },
  theme: { ink: '#1F2933', accent: '#2288ED', onAccent: '#FFFFFF', deep: '#0F1720', soft: '#F5F7F9', tint: '#EEF6FE' , display: { family: 'Mona Sans', weight: 600, tracking: '-0.045em' }},
  category: 'Product design and development',
  categories: ['Product', 'Development'],
  card: cover,
  summary: 'A travel app for people who want to go somewhere but don’t know where yet: discover a place through a photo, a video or a mood, then plan the days.',
  // The Film: the Inspire Me showcase, copied from Noma/media/videos/NOMA_InspireMe_Visual_Showcase.mp4 without
  // re-encoding (1920×1080, 30 fps, 0:27; audio dropped, as it plays muted). Separate from the cover and the gallery.
  video: { src: '/assets/studio/noma/noma-inspire-film.mp4', poster: '/assets/studio/noma/noma-inspire-poster.jpg', autoplay: true, muted: true, loop: true, controls: false },
  attribution: 'Designed by Pelumi Kehinde · Aurel Studio',
  hero: {
    number: 'Case study — Noma',
    title: 'Find somewhere *worth experiencing.*',
    lead: 'A travel discovery and planning app for people who want to go somewhere, but don’t yet know where.',
    intro: 'Most travel apps begin with a destination you have already chosen. Noma begins earlier: with a photograph that catches your eye, a short clip, a mood, or a place nearby. Then it helps you save it and plan the days.',
    facts: [
      ['Discipline', 'Product design, Interaction design, Motion design, Mobile development'],
      ['Platform', 'Mobile app (iOS and Android, built with Expo)'],
      ['Deliverables', 'Figma design system and screens, three product films, working app'],
      ['Year', '2026'],
    ],
    main: hero,
    // Art direction: the world Noma is for. A Kyoto lane at dusk (Gion; Noma's own "Gion at dusk" experience), with
    // the route into it standing in the street: Home, the Kyoto page and the day that ends in Gion.
    // Photo: Satoshi Hirayama on Pexels (pexels.com/photo/7526808), Pexels licence: free for commercial use.
    layout: 'scene',
    backdrop: pic('photo-gion', 2400, 1603, [900, 1600, 2400], 'A quiet stone lane in Gion, Kyoto, at dusk, lined with wooden machiya and a few lit lanterns.'),
    screens: [s.home, s.kyoto, s.itinerary],
  },
  sections: [
    {
      kind: 'overview',
      label: 'Overview',
      title: 'Discovery *before booking.*',
      body: [
        'Noma is a travel app built around a simple observation: people don’t always know where they want to go. Sometimes they see a beautiful place and become curious. Sometimes they just want to get away and need a nudge. Noma gives both of them a way in, then carries the idea through to a saved place and a day-by-day plan.',
        'It started as three screens in Figma. Aurel Studio extended them into a complete product design, a set of interaction specs and three motion films, then built the app itself in phases: authentication, discovery, Inspire Me, trips and itinerary editing, a video feed called Watch, and location-aware discovery that starts in Nigeria and works abroad.',
      ],
      facts: [
        ['Project', 'Noma travel app'],
        ['Studio', 'Aurel Studio'],
        ['Audience', 'People who want to travel or go out, near or far, without a destination in mind'],
        ['Built with', 'Expo (React Native, TypeScript), Expo Router, Reanimated, Supabase'],
      ],
      visual: { screens: [s.home, s.kyoto, s.results], caption: 'Home around Lagos, a destination, and Inspire Me’s matches.', bg: '#EEF6FE' },
    },
    // A photographed moment: the real screen in a real scene (Pexels photo, Pexels licence; screen mapped in).
    {
      kind: 'showcase',
      layout: 'feature',
      tone: 'tint',
      label: 'In the hand',
      title: 'The place first, *then the plan.*',
      body: 'The Kyoto page opens on a photograph, with the weather, the season and the ideal stay a scroll away, and Plan Kyoto always in reach.',
      shots: [{ name: 'photo-hand', w: 1600, h: 2400, widths: [900, 1600], alt: 'The NOMA Kyoto page on an iPhone, held in one hand beside a leafy plant.' }],
    },
    {
      kind: 'statement',
      label: 'The opportunity',
      lines: ['You want to travel.', 'You just don’t know where.'],
      body: 'Booking sites are good at the last step: a hotel in a city you have already picked. The harder part comes first, when the idea of a trip has no shape yet. Noma is designed for that moment, so it puts inspiration first and listings second, and it treats a beach across town and a city across the world as the same kind of discovery.',
      images: [s.home, s.watch, s.mood],
      caption: 'Three ways in: Home around you, the Watch feed, and Inspire Me.',
      closing: 'Sometimes, all it takes is *one picture.*',
    },
    {
      kind: 'priorities',
      label: 'Product principles',
      title: 'What Noma *puts first.*',
      intro: 'The brief set out the product’s philosophy before any screen was drawn. Each principle became a concrete decision in the app.',
      items: [
        { title: 'Discovery before booking', text: 'Noma doesn’t sell anything. Flights and stays are notes you keep in a trip, not bookings.' },
        { title: 'Inspiration before a destination', text: 'Photographs, video and moods come before search fields and filters.' },
        { title: 'Experiences, not listings', text: 'A destination leads with what you can do there: Gion at dusk, tea in Uji, a boat to Tarkwa Bay.' },
        { title: 'Planning that feels effortless', text: 'Days are built by dragging places into order; the times rearrange themselves.' },
        { title: 'Personal, not overwhelming', text: 'Preferences re-rank what you see. Inspire Me asks three short questions and shows three places.' },
        { title: 'Honest by default', text: 'No invented ratings, prices or opening hours. When something is unknown, the app says so.' },
      ],
      tone: 'soft',
    },
    {
      kind: 'journey',
      label: 'The experience',
      title: 'Four ways *to find a place.*',
      body: 'Every route ends in the same place: a page about somewhere worth going, with a way to save it and plan it.',
      tints: ['#F5F7F9', '#EEF6FE', '#DCEBFC', '#F5F7F9'],
      steps: [
        {
          eyebrow: '01 Through a photograph',
          title: 'One picture, then the place.',
          text: 'Destinations lead with photography. The page opens on a full-bleed image with a strip of more photos, then the facts that help you decide: live weather, the season and the best months to go, and how long to stay.',
          screens: [s.kyoto, s.tips],
          notes: [
            { title: 'Live weather', text: 'From Open-Meteo, with only the destination’s coordinates sent.' },
            { title: 'Best months', text: 'Calculated for the hemisphere, including tropical wet and dry seasons.' },
          ],
        },
        {
          eyebrow: '02 Through video',
          title: 'Watch, then go.',
          text: 'Watch is a vertical video feed of places. Each clip is linked to a real place in Noma, so “View place” opens its page, and saving from the feed uses the same saved places as everywhere else. Only the visible clip plays; the ones either side load paused.',
          screens: [s.watch],
          notes: [
            { title: 'Licensed and credited', text: 'Clips come from Pexels, and each one names its filmmaker.' },
            { title: 'Filtered by area', text: 'Around me, a state, across Nigeria, or international.' },
          ],
        },
        {
          eyebrow: '03 Through a mood',
          title: 'Three questions, three places.',
          text: 'Inspire Me is for someone with the time and the wish to travel but no destination. Pick up to three moods, say how it should feel and for how long, and Noma shows three matches, each with the reasons it fits. Shuffle never repeats a place.',
          screens: [s.mood, s.results],
          notes: [{ title: 'Honest about budget', text: 'Budget is saved, but the screen says it doesn’t change the matches yet, because there is no price data behind it.' }],
        },
        {
          eyebrow: '04 Around you',
          title: 'Worth experiencing, nearby.',
          text: 'Noma is also for an afternoon out. In Lagos, Home and Discover show places around you with their distance, and the same pages work for another Nigerian state or another country. Place pages adapt to what the place is: a beach gets a map and boat access, a gallery gets its opening hours.',
          screens: [s.discoverList, s.tarkwa],
        },
      ],
    },
    {
      kind: 'annotated',
      label: 'The destination page',
      title: 'Everything you need *to decide.*',
      body: 'The destination page is where curiosity turns into a plan, so it answers the practical questions without leaving the photograph behind. The Figma design had a rating in the info strip; the built app replaced it with the ideal length of stay, because there was no real source for ratings.',
      image: s.kyoto,
      marks: [
        { title: 'Photographs first', text: 'Thumbnails swap the main photo; the last one opens a full-screen gallery.', x: 90, y: 41 },
        { title: 'Weather, season, stay', text: 'Live weather, the best months to visit and an ideal length of stay.', x: 90, y: 65 },
        { title: 'Good for', text: 'What the place suits, matched against your travel preferences.', x: 90, y: 80 },
        { title: 'One clear next step', text: 'Plan Kyoto. Once it is in a trip, the button becomes Open itinerary.', x: 90, y: 95 },
      ],
      side: [s.trip],
      caption: 'The Kyoto destination page and the trip it becomes.',
      tone: 'white',
    },
    {
      kind: 'process',
      label: 'Planning',
      title: 'Days that *rearrange themselves.*',
      body: 'A trip is a set of days, and each day is a timeline. Planning had to feel light, so the scheduling is done by the app: places follow each other with travel time in between, and when you drag one to a new position, every time after it updates as you move.',
      steps: [
        { title: 'Sensible defaults', text: 'Days start at 09:30, with a 15-minute buffer between places.' },
        { title: 'Pinned times stay put', text: 'A place with a set time, like Gion at dusk at 17:30, keeps it while others move around it.' },
        { title: 'No clashes', text: 'A start time that overlaps the place before is refused, with the earliest time that works and a “Let it flow” option.' },
        { title: 'Nothing lost by accident', text: 'Done saves the whole day at once; leaving asks first; removing a place offers Undo.' },
      ],
      figures: [
        { image: s.dates, caption: 'Plan Kyoto: a new trip with its dates.', span: 'narrow', device: true },
        { image: s.itinerary, caption: 'Day 01, grouped into morning and evening.', span: 'narrow', device: true },
        { image: s.edit, caption: 'Edit mode: hold and drag to reorder.', span: 'narrow', device: true },
      ],
    },
    // Inspire Me, on Noma blue: the three steps from a mood to a place.
    {
      kind: 'showcase',
      layout: 'cluster',
      tone: 'accent',
      label: 'Inspire me',
      title: 'From a mood *to a place.*',
      body: 'For when there’s no destination yet: pick what you’re in the mood for, say how it should feel, and Noma answers with places that fit, each with the reasons why.',
      shots: [s.mood, s.feel, s.results],
    },
    {
      kind: 'video',
      label: 'The film',
      title: 'Discovery, *one picture at a time.*',
      body: 'A 30-second visual film of the discovery journey, with no captions or slogans: the only text is the interface itself. Home gives way to a single photograph, which becomes Kyoto’s page; the gallery, an experience and the plan follow. It was rendered from the Figma designs before the app was built, so a few details, such as the Home screen and a mock rating, differ from the app shown above.',
      video: { src: '/assets/studio/noma/noma-film-720.mp4', poster: '/assets/studio/noma/noma-film-poster.jpg', label: 'The NOMA discovery film: from the Home screen to a cherry-blossom photograph, into the Kyoto destination page, its gallery and an experience, then planning the trip.', duration: '0:30' },
      asset: 'NOMA_DISCOVERY_FILM',
    },
    {
      kind: 'story',
      label: 'Motion',
      title: 'Two more films, *one visual language.*',
      body: 'The discovery film has two companions on the same warm off-white canvas: the Inspire Me journey, from the button to three matches, and the itinerary’s micro-interactions, where a card lifts, the list makes room and the times shift. Like the first, they were rendered from the Figma designs.',
      media: [
        { src: '/assets/studio/noma/noma-inspire-720.mp4', poster: '/assets/studio/noma/noma-inspire-poster.jpg', caption: 'Inspire Me: moods, feel, and three places that fit. 0:27, from the Figma designs.' },
        { src: '/assets/studio/noma/noma-itinerary-720.mp4', poster: '/assets/studio/noma/noma-itinerary-poster.jpg', caption: 'Edit Day: drag to reorder, adjust a time, swipe to remove and undo. 0:15, from the Figma designs.' },
      ],
      tone: 'soft',
    },
    {
      kind: 'priorities',
      label: 'Trust',
      title: 'Honest about *what it knows.*',
      intro: 'A travel app is only useful if its details can be relied on. Noma shows real information where there is a source for it, and says plainly when there isn’t.',
      items: [
        { title: 'Never “Closed” by guesswork', text: 'Opening hours come from OpenStreetMap where a mapper recorded them. Missing hours read “Hours unavailable”, never “Closed”.' },
        { title: 'Sources on every place', text: 'Public information is labelled “not verified by NOMA”, and each photo carries its credit and licence.' },
        { title: 'A budget you can trust', text: 'Entry fees are marked “needs confirmation” unless a business publishes them; transport is always your own estimate.' },
        { title: 'Reviews only from travellers', text: 'No seeded ratings. A place without reviews says so, and invites the first one.' },
        { title: 'No made-up distances', text: 'A place reached by boat doesn’t get a road-time estimate, and a place without a mapped point gets no pin.' },
        { title: 'Verified means checked', text: 'Businesses can manage their listing, but the Verified badge appears only after a document check.' },
      ],
      note: 'From the app’s place data rules (docs/PLACE_SOURCES.md).',
      tone: 'tint',
    },
    {
      kind: 'gallery',
      label: 'Place pages',
      title: 'Built from *real places.*',
      body: 'Noma’s Nigerian catalogue was researched for the app: 95 places across 26 states and the FCT, 50 of them in Lagos, each with its sources. Place pages share one structure but order their sections by the kind of place.',
      images: [s.tarkwa, s.budget, s.location, s.hours],
      caption: 'Tarkwa Bay Beach (overview, visit budget, location and reviews) and Nike Art Gallery’s opening hours.',
      layout: 'phones',
      tone: 'white',
    },
    {
      kind: 'system',
      label: 'Visual language',
      title: 'Calm, bright, *and out of the way.*',
      body: 'The interface stays quiet so the places can be loud. One blue carries every action, the surfaces are white and soft greys, and photographs provide the colour. The Figma foundations were defined first, as variables, text styles and 25 component sets, and the app’s tokens are copied from them.',
      colours: [
        { name: 'Primary', hex: '#2288ED', role: 'Actions, selection and the wordmark' },
        { name: 'Primary pressed', hex: '#1A6FC4', role: 'Pressed states' },
        { name: 'Primary subtle', hex: '#EEF6FE', role: 'Selected chips and highlighted cards' },
        { name: 'Text', hex: '#1F2933', role: 'Headings and body' },
        { name: 'Secondary', hex: '#5F6B78', role: 'Supporting text' },
        { name: 'Surface', hex: '#F5F7F9', role: 'Cards, fields and info strips' },
        { name: 'Success', hex: '#1F9D63', role: '“Open now” and confirmations' },
        { name: 'Favourite', hex: '#F2464E', role: 'Saved places' },
      ],
      colourNote: 'From the app’s design tokens, copied from the Figma variables.',
      type: { family: 'Mona Sans', text: 'Mona Sans in three weights sets everything, from the 40px display headlines to labels, with tighter tracking as the size grows.', stack: "'Mona Sans', sans-serif" },
    },
    {
      kind: 'process',
      label: 'Bringing Noma together',
      title: 'From three screens *to a working app.*',
      body: 'The project moved through three stages in one continuous effort: designing the product in Figma, making the films, then building the app phase by phase, with each phase tested in the browser before the next began.',
      steps: [
        { title: 'Design', text: 'An audit of the three starting screens, a design system, every screen with its states, the user journeys and an interaction spec, then prototype wiring in the existing Figma file.' },
        { title: 'Motion', text: 'Three visual-only films, after a first showcase was reviewed and redirected: no stock footage, a larger device, and the interface doing the talking.' },
        { title: 'Build', text: 'An Expo app in TypeScript with Expo Router, Reanimated gestures and a Supabase schema with row-level security. The scheduling rules are covered by unit tests.' },
        { title: 'Data', text: 'Places generated from researched sources, with photos from Wikimedia Commons and clips from Pexels, each credited, and a sources document produced from the same data.' },
      ],
      figures: [
        { image: still('still-composition', 'A still from the NOMA films: four phones on a dark field showing a full-screen photo of Maruyama Park, an itinerary with a “Dinner in Pontocho added to Day 01” toast, the Kyoto page and Inspire Me results.'), caption: 'A still from the design-stage films: gallery, itinerary, destination and Inspire Me.', span: 'wide' },
      ],
    },
    {
      kind: 'gallery',
      label: 'Across the app',
      title: 'The rest of *the journey.*',
      images: [s.discover, s.search, s.trips, s.profile, s.signin],
      caption: 'Discover, Search, Trips, Profile and Sign in, from the running app.',
      layout: 'phones',
      tone: 'soft',
    },
    {
      kind: 'outcome',
      label: 'Where it stands',
      title: 'Built, tested, *and still going.*',
      body: 'Noma works end to end in its web build: sign-in, discovery, Inspire Me, saving, trips and itinerary editing, Watch, location-aware discovery and business listings. What remains is what turns a working app into a released one.',
      items: [
        { title: 'Connect the backend', text: 'The Supabase schema, policies and storage are written but not yet connected, so data stays on the device for now.' },
        { title: 'Test on phones', text: 'Gestures, haptics, video and pinch-to-zoom have been checked in the browser, not yet on devices.' },
        { title: 'Real content abroad', text: 'The international destinations use sample copy and photographs; the Nigerian places are researched.' },
      ],
    },
  ],
  gallery: [
    { src: '/assets/studio/noma/still-route-1600.webp', alt: 'A close frame from the NOMA films: the itinerary’s Hanamikoji Street, Gion card with View place, an 8 min walk to the next stop, and 18:30 Evening.', caption: 'From the films: an evening in the itinerary.' },
    { src: '/assets/studio/noma/home-beaches-780.webp', alt: 'NOMA Home with the Beaches category on: Tarkwa Bay Beach and Elegushi Beach around Lagos.', caption: 'Home, filtered to beaches around Lagos.' },
    { src: '/assets/studio/noma/inspire-feel-780.webp', alt: s.feel.alt, caption: 'Inspire Me, step two.' },
    { src: '/assets/studio/noma/inspire-why-780.webp', alt: s.why.alt, caption: 'Why it fits, and more places.' },
  ],
  closing: {
    title: 'Somewhere worth going, *from one picture.*',
    body: 'A travel app that starts with curiosity instead of a destination, and stays honest about what it knows all the way to the plan.',
  },
}
