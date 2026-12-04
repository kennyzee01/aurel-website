import type { Pic, StudioCase } from './types'

/*
  Passpadi — an AI study companion and exam-practice app, designed for the Passpadi team.
  Sources: the Passpadi Figma case study (Portfolio file, node 358:16508) for every screen, the device renders, the
  persona portraits and the brand applications; the Passpadi Behance presentation for the story, research, insights,
  design decisions, iteration, outcome and the information architecture diagram.

  Flags (see the batch report): the design-decision slides cite 68% and 64% where the research insights slide says 72%
  and 65%; the insight figures are used throughout. The outcome is qualitative in the source and is kept that way.
*/

const phone = (name: string, alt: string): Pic => ({ name, w: 960, h: 1963, widths: [480, 960], alt })
const angled = (name: string, h: number, alt: string): Pic => ({ name, w: 1600, h, widths: [900, 1600], alt })
const photo = (name: string, alt: string): Pic => ({ name, w: 1500, h: 1125, widths: [900, 1500], alt })

const S = {
  home: phone('home', 'The Passpadi home screen: a greeting for Daniel Adams, two Quick Actions cards (Turn Docs into Smart Questions and Stuck? Snap It, Solve It) and a list of recent quizzes with scores.'),
  quiz: phone('quiz', 'A timed quiz: question 2 of 20, “What is the primary function of chlorophyll in photosynthesis?”, with four options, a countdown and question numbers below.'),
  explain: phone('explain', 'A snapped handwritten question with its answer, 500, and an in-depth explanation underneath, with Regenerate.'),
  note: phone('study-note', 'Bio 101: an uploaded handwritten note above a Study note / Questions switch, a chapter summary, and Take CBT.'),
  onboardCompanion: phone('onboard-companion', 'Onboarding: “Your AI Study Companion & Examiner App”, with Get started.'),
  onboardSnap: phone('onboard-snap', 'Onboarding: “Scan Any Problem. Learn How to Solve It”, with an equation card and a camera button.'),
  paywall: phone('paywall', 'An upgrade sheet over a quiz: three days of PassGPT free, “Enjoy the Uninterrupted Accurate Answers” and Upgrade now.'),
  before: phone('home-before', 'The first home screen: a single feature banner, Turn Docs into Smart Questions with Upload Document, above recent quizzes.'),
  after: phone('home-after', 'The revised home screen: both Quick Actions shown side by side as cards above recent quizzes.'),
}

export const passpadi: StudioCase = {
  slug: 'passpadi',
  name: 'Passpadi',
  meta: {
    title: 'Passpadi — Aurel Studio case study',
    description: 'Passpadi: an AI study companion that turns notes into quizzes, explains tough questions step by step and simulates real exams. A product design case study by Aurel Studio.',
  },
  theme: { ink: '#2D000B', accent: '#FE134D', onAccent: '#FFFFFF', deep: '#2D000B', soft: '#F4F4F4', tint: '#FFE7ED' , display: { family: 'Plus Jakarta Sans', weight: 700, tracking: '-0.045em' }},
  category: 'Product design',
  card: photo('lifestyle', ''),
  attribution: 'Designed by Pelumi Kehinde · Aurel Studio',
  hero: {
    number: 'Case study — Passpadi',
    title: 'Notes in. *Exam-ready* out.',
    lead: 'Meet Passpadi. An AI study companion and exam-practice app.',
    intro: 'Passpadi helps students turn their notes into quick quizzes, snap tough questions for clear explanations, and create practice exams that fit their style. Like a pocket-sized tutor that helps them stay ready and confident.',
    facts: [
      ['Client', 'Passpadi'],
      ['Discipline', 'Product design, UI/UX'],
      ['Platform', 'Mobile app'],
      ['Typeface', 'Plus Jakarta Sans'],
    ],
    main: S.home,
    // Art direction: a study companion: the app in a student’s everyday setting opens the page.
    layout: 'cinema',
    backdrop: photo('lifestyle', 'A Passpadi quiz on an iPhone, leaning against a blue chair.'),
    second: S.quiz,
  },
  sections: [
    {
      kind: 'overview',
      label: 'Overview',
      title: 'A study buddy *built for exams.*',
      body: [
        'Students face bulky textbooks, piles of notes and exam pressure, often with no one to help when they get stuck. Reading alone doesn’t prepare them for real test conditions.',
        'Passpadi makes studying simpler. Notes become quizzes and summaries, a photo of a question returns a step-by-step solution, and an exam mode brings the timed pressure of the real thing.',
      ],
      facts: [
        ['Project', 'Passpadi app'],
        ['Studio', 'Aurel Studio'],
        ['Designer', 'Pelumi Kehinde'],
        ['Process', 'Research, define, ideation, design and prototyping, testing and iteration'],
        ['Audience', 'Secondary school students, university and college students, self-learners'],
      ],
      visual: { screens: [S.home, S.quiz, S.explain], caption: 'Home, a timed quiz and a step-by-step explanation.', bg: '#FFE7ED' },
    },
    // A photographed moment: the real screen in a real scene (Pexels photo, Pexels licence; screen mapped in).
    {
      kind: 'showcase',
      layout: 'bleed',
      caption: 'Exam practice, one question at a time.',
      shots: [{ name: 'photo-desk', w: 2000, h: 1333, widths: [900, 1600, 2000], alt: 'A Passpadi quiz question on a phone held in both hands over a dark desk with a laptop and notebook.' }],
    },
    {
      kind: 'statement',
      label: 'The problem',
      lines: ['Studying feels overwhelming.', 'Reading alone isn’t enough.'],
      body: 'Passpadi’s CEO, Adeyanju Isreal, set out the struggles students face every day.',
      points: [
        { title: 'Overwhelming textbooks', text: 'Textbooks feel too long and too dense to get through.' },
        { title: 'Too many notes', text: 'The volume of notes makes revision stressful.' },
        { title: 'Stuck with no help', text: 'Tough homework questions, and no one to ask.' },
        { title: 'Nothing to test against', text: 'Breaking materials into smaller, testable parts is hard to do alone.' },
      ],
      closing: 'What students wanted: something *simple, instant and reliable.*',
    },
    {
      kind: 'research',
      label: 'Research',
      title: 'What *25 students* told us.',
      body: 'Interviews and surveys with 25 students across secondary and tertiary levels, to understand their study habits, their struggles and what they expect from a study app. Alongside them, a review of Gauth and Photomath: both solve problems instantly, but neither prepares students for exams or turns their notes into practice questions.',
      questions: [
        { q: 'Don’t know how to break their notes into smaller, testable parts', results: [['Of students surveyed', 80]] },
        { q: 'Skip revision because textbooks feel too long and confusing', results: [['Of students surveyed', 72]] },
        { q: 'Prefer simple, distraction-free apps that don’t overload them with features', results: [['Of students surveyed', 70]] },
        { q: 'Find it difficult to practise under real exam conditions', results: [['Of students surveyed', 65]] },
        { q: 'Get stuck on tough questions and waste time looking for solutions online', results: [['Of students surveyed', 58]] },
      ],
      note: 'Insights from research with 25 students.',
      insights: [
        'Students need step-by-step explanations, not just answers.',
        'They need a way to turn their notes into practice exams.',
        'They want a tool that feels like a study companion.',
      ],
    },
    {
      kind: 'personas',
      label: 'Who it’s for',
      title: 'Meet *Michael and Ada.*',
      body: 'Passpadi is for secondary school students preparing for WAEC, NECO and JAMB, university and college students handling bulky lecture notes, and self-learners working from textbooks and PDFs. Two personas carried that range through the design.',
      personas: [
        {
          name: 'Michael',
          meta: '27',
          image: { name: 'persona-michael', w: 626, h: 626, widths: [500, 626], alt: 'Portrait of Michael, smiling with his arms crossed, against an orange wall.' },
          background: '“I just need to practise like it’s the real thing, not waste time flipping textbooks.”',
          goals: ['A tool to simulate exams, solve tough questions step by step and track his learning'],
          pains: ['Struggles to stay consistent with practice', 'Panics during exams because reading alone doesn’t prepare him for real test conditions'],
        },
        {
          name: 'Ada',
          meta: '20',
          image: { name: 'persona-ada', w: 900, h: 1126, widths: [500, 900], alt: 'Portrait of Ada, in glasses and a green sweater, against a grey backdrop.' },
          background: '“If my notes could just turn into questions, I’d actually enjoy revising.”',
          goals: ['A way to break bulky notes into quizzes and summaries that make study less stressful'],
          pains: ['Piles of notes and handouts, but never knows how to revise effectively', 'Ends up cramming at the last minute and forgetting most things'],
        },
      ],
      note: 'In Passpadi, Michael uses Study Mode for practice with instant answers and Exam Mode for CBT-style preparation. Ada uploads her notes, gets short summaries and instant quizzes, and studying feels lighter.',
    },
    {
      kind: 'process',
      label: 'Process',
      title: 'Structured, *so learning feels lighter.*',
      body: 'A simple, structured UX process, from the CEO’s challenge to a tested prototype. The information architecture keeps the app to three places, with the two core actions one tap from home.',
      steps: [
        { title: 'Research', text: 'The CEO’s challenge, personal experience of exam pressure, student conversations and a competitor review.' },
        { title: 'Define', text: 'Target audience, two personas and the insights from 25 students.' },
        { title: 'Ideation', text: 'Features shaped directly from those insights.' },
        { title: 'Design and prototyping', text: 'High-fidelity screens built on reusable components: quiz cards, buttons and progress trackers.' },
        { title: 'Testing and iteration', text: 'The home screen revised to put every feature in view.' },
      ],
      figures: [
        { image: { name: 'ia', w: 1800, h: 1823, widths: [1000, 1800], alt: 'Information architecture: Passpadi branches to Home, Study and Profile. From Home, Snap Question leads to a step-by-step solution; Upload Document leads to Summarize Material, then Turn note to question; and View recent quiz.' }, caption: 'The information architecture.', span: 'wide' },
      ],
      compare: { before: S.before, after: S.after, caption: 'Design iteration: the first home screen used a carousel that hid all but one feature. Cards show both upfront, following the Law of Visibility: the more visible an option, the more likely it is used.', labels: ['Before', 'After'], device: true },
    },
    {
      kind: 'journey',
      label: 'Design decisions',
      title: 'Every feature *traces to an insight.*',
      body: 'Five decisions, each answering something students told us.',
      tints: ['#FFE7ED', '#F4F4F4', '#FFE7ED', '#F4F4F4', '#FFE7ED'],
      steps: [
        {
          eyebrow: '01 · 80% of students',
          title: 'Turn notes into questions, first.',
          text: 'Most students struggle to turn bulky notes into practice material, so this feature leads the home screen. Upload a document and Passpadi generates the quiz, taking the stress out of revision.',
          screens: [S.home],
        },
        {
          eyebrow: '02 · 72% of students',
          title: 'Summaries that get read.',
          text: 'Many students never finish their study materials before an exam. Material summarisation condenses bulky content into clear, bite-sized points they can skim and understand, with a switch to questions on the same note.',
          screens: [S.note],
        },
        {
          eyebrow: '03 · 65% of students',
          title: 'Study Mode and Exam Mode.',
          text: 'Students want quick answers while they learn, and the pressure of timed, exam-like conditions to build confidence. Study Mode generates questions with instant answers and explanations; Exam Mode simulates a real CBT exam, timed, with results.',
          screens: [S.quiz],
        },
        {
          eyebrow: '04 · 58% of students',
          title: 'Step-by-step, not just the answer.',
          text: 'Students get stuck and lose time hunting for solutions. Snap a question and Passpadi returns the answer with an in-depth explanation, so every answer becomes a teachable moment.',
          screens: [S.explain],
        },
        {
          eyebrow: '05 · 70% of students',
          title: 'A calm, minimal interface.',
          text: 'Cluttered apps made students feel overwhelmed and lost. Simple navigation and a distraction-free layout give them a focused place to study, solve questions and review notes.',
          screens: [S.onboardCompanion, S.onboardSnap],
        },
      ],
    },
    {
      kind: 'gallery',
      label: 'In detail',
      title: 'From upload *to exam.*',
      body: 'The core flows on device: the home screen, a summarised study note, customising an exam, and reviewing an answer with its explanation.',
      images: [
        angled('angled-home', 1571, 'The Passpadi home screen on an angled iPhone.'),
        angled('angled-note', 1358, 'The Bio 101 study note, with its summary and Take CBT, on an angled iPhone.'),
        angled('angled-exam', 1571, 'Customize Your Exam: number of questions, Exam Mode or Study Mode, and a time limit, with Generate.'),
        angled('angled-explain', 1358, 'Answer review: a quiz question with its in-depth explanation open beneath.'),
      ],
      caption: 'Home, study note, exam setup and answer review.',
      layout: 'editorial',
      tone: 'soft',
    },
    {
      kind: 'gallery',
      label: 'More screens',
      title: 'Onboarding *to upgrade.*',
      images: [S.onboardCompanion, S.onboardSnap, S.home, S.note, S.quiz, S.paywall],
      caption: 'Onboarding, home, a study note, a quiz and the PassGPT upgrade sheet.',
      layout: 'phones',
      tone: 'white',
    },
    {
      kind: 'system',
      label: 'Design system',
      title: 'Built for *consistency and clarity.*',
      body: 'A simple palette, with distinct accents for each feature so students instantly recognise what they’re working on. Typography chosen for readability over decoration, and reusable components (quiz cards, buttons, progress trackers) for a consistent experience across every screen.',
      colours: [
        { name: 'Passpadi red', hex: '#FE134D', role: 'Primary: actions, progress and highlights' },
        { name: 'Deep maroon', hex: '#2D000B', role: 'Quiz cards and dark surfaces' },
        { name: 'Magenta', hex: '#D133B4', role: 'Turn Docs into Smart Questions' },
        { name: 'Blue', hex: '#3362D1', role: 'Stuck? Snap It, Solve It' },
        { name: 'Light grey', hex: '#F4F4F4', role: 'Backgrounds' },
      ],
      type: { family: 'Plus Jakarta Sans', stack: "'Plus Jakarta Sans', sans-serif", text: 'Bold and regular, on a scale from 64 down to 12.' },
      logo: { image: photo('logo-print', 'The Passpadi mark, in white on a black print, on a white floor.'), text: 'The Passpadi mark.' },
      applications: [
        { image: photo('sign', 'The Passpadi mark and wordmark on a black lightbox sign against wood slats.'), label: 'Signage' },
        { image: photo('tape', 'A roll of black Passpadi tape printed with the wordmark.'), label: 'Tape' },
        { image: photo('tape-steps', 'Black tape printed with the mark, running down white steps.'), label: 'Pattern' },
        { image: photo('frame', 'The mark in white on a red framed print.'), label: 'Print' },
      ],
    },
    {
      kind: 'outcome',
      label: 'Outcome',
      title: 'Studying that felt *faster and less stressful.*',
      body: 'Passpadi’s design turned bulky notes into quick quizzes, gave students flexible study and exam modes, and added step-by-step solutions to build understanding.',
      items: [
        { title: 'Students', text: 'Reported that studying felt faster and less stressful.' },
        { title: 'The client', text: 'Was excited about how the design solved real student pain points while keeping the experience simple.' },
      ],
    },
    {
      kind: 'video',
      label: 'The product in motion',
      title: 'See Passpadi *in use.*',
      body: 'A walkthrough of the prototype, from uploading notes to taking a timed exam.',
      asset: 'PASSPADI_PROTOTYPE_VIDEO',
      still: photo('lifestyle', 'A Passpadi quiz on an iPhone, leaning against a blue chair.'),
    },
  ],
  closing: {
    title: 'A pocket-sized tutor, *ready when they are.*',
    body: 'Passpadi turns the notes students already have into practice, explanations and exams, so they walk in prepared.',
  },
}
