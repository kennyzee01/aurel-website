import type { Pic, StudioCase } from './types'

/*
  MediReach — a digital pharmacy app for elderly users, caregivers and busy professionals. A UX case study.
  Source: the MediReach Figma case study (Portfolio file, node 796:22753) for both the screens and the story. There is
  no Behance post for this project.

  Flags (see the batch report): the board labels a frame "Wireframe" but it holds finished screens, so no wireframes are
  shown; the interview board numbers two questions "5"; both personas list "Non-Binary", which reads as a template
  leftover and is left out. No outcome or testing results are recorded, so there is no outcome section.
*/

const phone = (name: string, alt: string): Pic => ({ name, w: 960, h: 1963, widths: [480, 960], alt })

const S = {
  home: phone('home', 'The MediReach home screen: a welcome for Ayotilewa with an address, search, an Upload Prescription card, categories (Nearby Pharmacies, Medicines, Refill reminders) and a verified nearby pharmacy.'),
  upload: phone('upload', 'Upload Your Prescription: a handwritten prescription for Amoxicillin 500mg added for a purchase, with Submit Prescription.'),
  tracking: phone('tracking', 'Delivery tracking: a live map of the route across Lagos, the order of Amoxicillin 500mg, the delivery partner with message and call buttons, and order progress.'),
  profile: phone('profile', 'Profile: user info, health and orders (saved medicines, order history, auto refill medicine) and a Caregiver Mode switch.'),
  pharmacy: phone('pharmacy', 'A verified pharmacy, Health-Plus Pharmacy, with its rating, an Upload Prescription card and antibiotics in stock with prices.'),
  drug: phone('drug', 'Drug details for Amoxicillin 500mg: price, a Needs Note label for prescription medicines, a description and availability at nearby pharmacies, with Add to cart.'),
  checkout: phone('checkout', 'Checkout: delivery address, items, shipment and a discount code.'),
  payment: phone('payment', 'Payment: saved cards, a digital wallet, a discount code and the order total, with Make Payment.'),
  order: phone('order', 'Order confirmation: an illustration and “Your order has been placed!”, with the order number and amount paid.'),
  login: phone('login', 'Log in: “Welcome Back!” with email, password, Remember Me and Login.'),
  signup: phone('signup', 'Sign up: “Let’s get you started” with name, email, password and phone number fields.'),
}

export const medireach: StudioCase = {
  slug: 'medireach',
  name: 'MediReach',
  meta: {
    title: 'MediReach — Aurel Studio case study',
    description: 'MediReach: a digital pharmacy that makes medication access simple, safe and inclusive for elderly users, caregivers and busy professionals. A UX case study by Aurel Studio.',
  },
  theme: { ink: '#141522', accent: '#546FFF', onAccent: '#FFFFFF', deep: '#141522', soft: '#F6F8FF', tint: '#E9EDFF' , display: { family: 'Plus Jakarta Sans', weight: 700, tracking: '-0.045em' }},
  category: 'Product design',
  card: phone('home', ''),
  attribution: 'Designed by Pelumi Kehinde · Aurel Studio',
  hero: {
    number: 'Case study — MediReach',
    title: 'Never worry about *pharmacy trips* again.',
    lead: 'Meet MediReach. A digital pharmacy for people who can’t easily get to one.',
    intro: 'MediReach makes medication access simple, safe and inclusive for elderly users, caregivers and busy professionals: live drug availability, verified pharmacies, prescription uploads and tracked doorstep delivery.',
    facts: [
      ['Discipline', 'UX case study, UI design'],
      ['Platform', 'Mobile app'],
      ['Typeface', 'Plus Jakarta Sans'],
      ['Process', 'Research to test and refine'],
    ],
    main: S.home,
    // Art direction: a pharmacy app: its home screen, alone and calm, on the deep ground.
    layout: 'stage',
    second: S.tracking,
  },
  sections: [
    {
      kind: 'overview',
      label: 'Overview',
      title: 'Medication access, *made inclusive.*',
      body: [
        'Getting medication means queues, trips and uncertainty: a pharmacy that’s far away, a medicine that turns out to be out of stock, and online options people don’t trust.',
        'MediReach shows real-time drug availability, manages prescriptions securely and delivers to the doorstep from verified pharmacies, building trust while making healthcare accessible for everyone, from busy professionals to elderly users and caregivers.',
      ],
      facts: [
        ['Project', 'MediReach'],
        ['Studio', 'Aurel Studio'],
        ['Designer', 'Pelumi Kehinde'],
        ['Primary goal', 'Make access to medications easier, safer and more inclusive for users who cannot physically visit pharmacies'],
      ],
      visual: { screens: [S.home, S.upload, S.tracking], caption: 'Home, prescription upload and delivery tracking.', bg: '#E9EDFF' },
    },
    // A photographed moment: the real screen in a real scene (Pexels photo, Pexels licence; screen mapped in).
    {
      kind: 'showcase',
      layout: 'feature',
      flip: true,
      tone: 'soft',
      label: 'Home',
      title: 'A pharmacy, *within reach.*',
      body: 'Live drug availability, verified pharmacies, prescription uploads and tracked doorstep delivery, all starting from one calm home screen.',
      shots: [{ name: 'photo-hand', w: 1600, h: 2400, widths: [900, 1600], alt: 'The MediReach home screen on a phone held against a pale grey wall.' }],
    },
    {
      kind: 'statement',
      label: 'The problems we solved',
      lines: ['Queues, trips, empty shelves.', 'Medicine shouldn’t be this hard.'],
      body: 'Two problems shaped the product, each with a direct answer.',
      points: [
        { title: 'Stressful pharmacy trips', text: 'Feeling sick, weak or rushing from work, and still having to queue at a crowded pharmacy. MediReach answers with trusted delivery: medicines brought to the doorstep, with tracking that shows exactly when they’ll arrive.' },
        { title: 'Uncertain medicine availability', text: 'Reaching the pharmacy only to be told the medicine is out of stock, then trying another. MediReach shows live drug availability and compares prices across verified pharmacies before anyone leaves home.' },
      ],
    },
    {
      kind: 'priorities',
      label: 'Target audience',
      title: 'Designed for *five groups.*',
      items: [
        { title: 'Elderly users', text: 'Facing mobility challenges, and needing simple, accessible ways to get their medications.' },
        { title: 'Caregivers and family members', text: 'Managing prescriptions and deliveries for dependants.' },
        { title: 'Busy professionals', text: 'Quick availability checks, secure payments and fast doorstep delivery.' },
        { title: 'Chronic patients', text: 'Needing consistent refills and reminders.' },
        { title: 'Urban and semi-urban residents', text: 'Who may struggle with reliable pharmacy access.' },
      ],
      tone: 'soft',
    },
    {
      kind: 'research',
      label: 'User interviews',
      title: 'Trust is *the biggest barrier.*',
      body: 'Interviews with elderly users, caregivers, professionals and chronic patients explored how they get their medications, covering pharmacy challenges, prescriptions, delivery needs and trust.',
      questions: [
        { q: 'How often do you need to visit a pharmacy?', results: [['Weekly', 40], ['Monthly', 35], ['Rarely', 25]] },
        { q: 'What challenges do you face when trying to get medications physically?', results: [['Long queues', 30], ['Mobility issues', 25], ['Stock unavailability', 20], ['Distance to pharmacy', 15], ['High cost', 10]] },
        { q: 'Have you used online pharmacy apps before?', results: [['Yes, confusing', 40], ['No, never tried', 40], ['Yes, good experience', 20]] },
        { q: 'What concerns do you have about uploading prescriptions digitally?', results: [['Privacy', 45], ['Accuracy', 30], ['Misuse', 15], ['No concern', 10]] },
        { q: 'How important is delivery speed versus cost for you?', results: [['Speed matters more', 50], ['Cost matters more', 30], ['Balanced', 20]] },
        { q: 'Do you rely on caregivers or family members for medication?', results: [['Yes, often', 35], ['Rarely', 35], ['Sometimes', 30]] },
        { q: 'What features would make you trust an online pharmacy app more?', results: [['Verified pharmacy badge', 40], ['Transparent prescription validation', 25], ['Real-time delivery tracking', 20], ['Customer reviews and ratings', 15]] },
        { q: 'How important are reminders and updates about prescriptions, refills and orders?', results: [['Very important', 55], ['Important', 30], ['Somewhat important', 15]] },
      ],
      note: 'Results from user interviews.',
      insights: [
        'Trust and security is the biggest barrier (30%).',
        'Delivery speed outweighs cost (20%).',
        'Stock unavailability and poor tracking are major frustrations (15%).',
        'Caregiver dependence is significant (15%).',
        'The complexity of existing apps discourages users (10%).',
        'Refill reminders and consultations are highly valued (10%).',
      ],
    },
    {
      kind: 'table',
      label: 'Competitive analysis',
      title: 'Nobody showed *what’s in stock.*',
      body: 'The online pharmacy sector is growing, but adoption is held back by trust issues, clunky interfaces and regulatory gaps. That leaves room for secure drug verification, inclusive design and caregiver support. No competitor reviewed offered real-time availability, prescription verification, price comparison or caregiver support.',
      columns: ['Real-time drug availability', 'Prescription upload and verification', 'Delivery tracking', 'Accessibility features', 'Trusted pharmacies', 'Price comparison across pharmacies', 'Caregiver support'],
      rows: [
        { name: 'Medplus', cells: [false, false, 'Partial', false, false, false, false] },
        { name: 'Jumia Health', cells: [false, false, false, false, 'Partial', false, false] },
        { name: 'Local online pharmacy', cells: [false, false, false, false, 'Partial', false, false] },
        { name: 'MediReach (proposed)', cells: [true, true, true, 'Voice, large buttons, caregiver mode', true, true, true] },
      ],
    },
    {
      kind: 'priorities',
      label: 'SWOT analysis',
      title: 'Clear strengths, *honest risks.*',
      items: [
        { title: 'Strengths', text: 'Easy to use for elderly users, caregivers and busy people. Safe prescription uploads. Real-time drug stock and prices. Reliable doorstep delivery with live tracking. Simple design anyone can use. Verified pharmacies and secure payments build trust.' },
        { title: 'Weaknesses', text: 'A new brand, not yet trusted like MedPlus or Jumia. Managing many pharmacies and drivers is complex. Elderly users may still need help getting started. The service may first launch in only a few cities.' },
        { title: 'Opportunities', text: 'Big demand for online pharmacies in Nigeria. AI-powered prescription verification. More caregiver tools (reminders, multi-user support). Educating users with health and safety tips. AI for refill reminders and smart suggestions.' },
        { title: 'Threats', text: 'Big competitors already in the market. Tough government rules around drugs and prescriptions. Fear of fake drugs or online scams. Delivery or stock issues could hurt trust. Cybersecurity risks with sensitive health data.' },
      ],
      tone: 'tint',
    },
    {
      kind: 'personas',
      label: 'User personas',
      title: 'Meet *Tunde and Grace.*',
      personas: [
        {
          name: 'Tunde Okafor',
          meta: '35 · Marketing Manager · Abuja',
          background: 'Tunde works long hours and can’t visit pharmacies regularly. He wants a reliable, fast and trustworthy online pharmacy service.',
          goals: ['Quick access to medications for himself and his family', 'Compare prices across pharmacies', 'Easy payment and order tracking'],
          pains: ['Limited options for prescription uploads', 'Delays in delivery', 'Complex app navigation that slows him down'],
        },
        {
          name: 'Grace Adeyemi',
          meta: '67 · Retired teacher · Lagos',
          background: 'Grace manages multiple prescriptions for chronic conditions. She finds visiting pharmacies challenging, and relies on her children but prefers independence.',
          goals: ['Access medications without leaving home', 'Upload and verify prescriptions easily', 'Track delivery in real time', 'Know her medicines come from verified pharmacies'],
          pains: ['Difficulty navigating current pharmacy apps', 'Confusion with prescription verification', 'Unclear delivery tracking'],
        },
      ],
    },
    {
      kind: 'process',
      label: 'Our process',
      title: 'Six steps, *from research to refinement.*',
      body: 'A design process from research through definition, ideation, design and prototyping, to testing and refining.',
      steps: [
        { title: 'Research', text: 'User interviews, industry and competitive analysis, and a SWOT analysis.' },
        { title: 'Define', text: 'Target audience, personas and the problems to solve.' },
        { title: 'Ideate', text: 'Solutions to the problems found: trusted delivery and live drug availability.' },
        { title: 'Design', text: 'High-fidelity screens and a style guide.' },
        { title: 'Prototype', text: 'Prototyping the core flows.' },
        { title: 'Test and refine', text: 'Testing and refining the design.' },
      ],
      figures: [],
    },
    {
      kind: 'journey',
      label: 'Hi-fi design',
      title: 'Each screen *answers a problem.*',
      body: 'The key screens, and the problems they were designed to solve.',
      tints: ['#E9EDFF', '#F6F8FF', '#E9EDFF', '#F6F8FF'],
      steps: [
        {
          eyebrow: 'Home',
          title: 'Clean, simple, and trusted first.',
          text: 'Users often struggle with cluttered pharmacy apps, so the home screen has a clean, simple layout. Because people worry about finding trusted pharmacies and medicines quickly, nearby verified pharmacies, medicines and refill reminders sit upfront.',
          screens: [S.home, S.profile],
          notes: [{ title: 'Caregiver Mode', text: 'Caregivers who manage medications for others need a single point of access, so Caregiver Mode is built in for fast switching.' }],
        },
        {
          eyebrow: 'Upload prescription',
          title: 'Prescriptions, fast and safe.',
          text: 'Managing prescriptions is one of the biggest struggles: worrying about errors, or waiting too long for approval. Users snap or upload their prescription and AI validates it against medical standards, speeding up approval. Approved medications are added to the cart automatically, ready for checkout.',
          screens: [S.upload],
        },
        {
          eyebrow: 'Find and buy',
          title: 'From pharmacy to payment.',
          text: 'Verified pharmacies show what’s in stock and at what price. Drug details flag medicines that need a prescription and list availability nearby, then checkout and payment take an order through to confirmation.',
          screens: [S.drug, S.payment],
        },
        {
          eyebrow: 'Delivery tracking',
          title: 'Knowing exactly where it is.',
          text: 'Users track their order in real time, with the driver’s location and an estimated delivery time. A contact option for the driver gives extra assurance if there are delays, and the progress bar and live status updates reduce anxiety and build trust that the medicines are on the way.',
          screens: [S.tracking],
        },
      ],
    },
    {
      kind: 'gallery',
      label: 'Other screens',
      title: 'The rest *of the flow.*',
      images: [S.login, S.signup, S.pharmacy, S.checkout, S.order, S.profile],
      caption: 'Log in, sign up, a verified pharmacy, checkout, order confirmation and profile.',
      layout: 'phones',
      tone: 'soft',
    },
    {
      kind: 'system',
      label: 'Style guide',
      title: 'Calm, clear *and readable.*',
      body: 'One confident blue for actions, a near-black for text and a soft blue-white background, with Plus Jakarta Sans throughout and a consistent outlined icon set.',
      colours: [
        { name: 'Primary blue', hex: '#546FFF', role: 'Actions and highlights' },
        { name: 'Ink', hex: '#141522', role: 'Text' },
        { name: 'Background', hex: '#F6F8FF', role: 'Backgrounds' },
      ],
      type: { family: 'Plus Jakarta Sans', stack: "'Plus Jakarta Sans', sans-serif", text: 'Used across every screen, from headings to labels.' },
    },
    {
      kind: 'video',
      label: 'The product in motion',
      title: 'See MediReach *in use.*',
      body: 'A walkthrough of the prototype, from uploading a prescription to tracking a delivery.',
      asset: 'MEDIREACH_PROTOTYPE_VIDEO',
    },
  ],
  closing: {
    title: 'Healthcare, *delivered with trust.*',
    body: 'MediReach brings live availability, verified pharmacies, safe prescriptions and tracked delivery together, so getting medication no longer depends on getting to a pharmacy.',
  },
}
