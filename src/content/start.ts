/*
  Start a project (/start): the words, questions and answer choices of the project-start experience. Managed in the
  admin (Website Pages › Start a project); these values are what the page shows until something is published.

  Every choice has an `id` the experience relies on (which questions follow, what AU is told). Labels and descriptions
  can be rewritten freely; keep the ids. AU's server reads the same ids (server/au.ts) to match what it heard in a
  conversation to a choice here.
*/

export type StartChoice = { id: string; label: string; text?: string }
export type Division = 'studio' | 'engineering'

export const START_INTRO = {
  eyebrow: 'Start a project',
  headline: 'Every meaningful thing starts somewhere.',
  text: "You don't need to have everything figured out. Whether you have a clear brief, an early idea or simply a problem you're trying to solve, we'll help you find the right direction.",
  reassurance: 'No pressure. No complicated briefs. Just a good place to start.',
  divisions: {
    studio: { name: 'Aurel Studio', text: 'Digital products, websites and brand experiences.', image: '/assets/studio/newcly/hero-900.webp' },
    engineering: { name: 'Aurel Engineering', text: 'Electrical, mechanical and power solutions.', image: '/assets/engineering/residence-1200.webp' },
  },
  /** Short, true statements about how this works. */
  promises: ['Answer only what you know. Everything else is optional.', 'Change any answer before you send it.', 'Rather talk? AU, our AI assistant, can help you think it through.'],
  /** Show the homepage metrics (Homepage › Metrics) as proof beside the form. */
  showMetrics: true,
  /** How soon the team usually replies, in words (e.g. "We usually reply within two working days."). Empty: not shown. */
  replyNote: '',
  /** A link where visitors can book a call (Calendly, Cal.com …). Empty: not shown. */
  bookingUrl: '',
}

export const START_QUESTIONS = {
  opening: {
    question: 'What brings you to Aurel?',
    hint: 'Choose whichever feels closest. You can switch at any time without losing your answers.',
    options: [
      { id: 'idea', label: 'I have an idea.', text: 'Help me explore it and figure out where to begin.' },
      { id: 'brief', label: 'I know what I need.', text: 'I have a specific project or requirement in mind.' },
      { id: 'talk', label: "I'd rather talk.", text: "I'd prefer to have a conversation before getting into the details." },
    ] as StartChoice[],
  },
  thinking: {
    question: 'What are you thinking about?',
    hint: 'A starting point is enough.',
    options: [
      { id: 'new', label: 'I want to create something new.' },
      { id: 'problem', label: 'I need help solving an existing problem.' },
      { id: 'improve', label: "I want to improve something I've already built." },
      { id: 'exploring', label: "I'm exploring possibilities." },
      { id: 'unsure', label: "I'm not entirely sure yet." },
    ] as StartChoice[],
  },
  area: {
    question: 'Which area does your project fall into?',
    hint: 'This only helps us send it to the right people.',
    options: [
      { id: 'studio', label: 'Aurel Studio', text: 'Apps, websites, brands and the experiences people use.' },
      { id: 'engineering', label: 'Aurel Engineering', text: 'Electrical, mechanical and power systems for buildings.' },
      { id: 'unsure', label: "I'm not sure. Help me decide.", text: "We'll explain the difference. You don't have to choose." },
    ] as StartChoice[],
    /** Shown when the visitor isn't sure. */
    help: {
      studio: 'Choose Studio if your project is something people will see or use on a screen: an app, a website, a brand, a product film.',
      engineering: 'Choose Engineering if it lives in a building: wiring and lighting, power and backup, water, drainage, fire fighting or air conditioning.',
      neither: 'Still unsure, or is it a bit of both? Carry on without choosing. The team will work it out with you.',
    },
  },
  studioServices: {
    question: 'What kind of Studio work?',
    options: [
      { id: 'product-design', label: 'Product Design', text: 'Apps and interfaces, from first flow to prototype.' },
      { id: 'website-design', label: 'Website Design', text: 'A website that explains your offer clearly.' },
      { id: 'brand-identity', label: 'Brand Identity', text: 'A recognisable voice, from logo to interface.' },
      { id: 'product-development', label: 'Digital Product Development', text: 'Designs carried through into working products.' },
      { id: 'motion-video', label: 'Motion & Video', text: 'Interface motion and product films.' },
      { id: 'studio-other', label: 'Something else', text: "Tell us about it in the next step." },
    ] as StartChoice[],
  },
  engineeringServices: {
    question: 'What kind of Engineering work?',
    options: [
      { id: 'electrical-design', label: 'Electrical Design', text: 'Circuits, layouts, lighting and power for a building.' },
      { id: 'mechanical-design', label: 'Mechanical Design', text: 'Water, drainage, fire fighting and air conditioning.' },
      { id: 'solar-systems', label: 'Solar Systems', text: 'Inverter, battery and solar backup power.' },
      { id: 'power-solutions', label: 'Power Solutions', text: 'Load analysis, changeovers and supply planning.' },
      { id: 'engineering-consultation', label: 'Engineering Consultation', text: 'Advice and review before or during a build.' },
      { id: 'engineering-other', label: 'Something else', text: 'Tell us about it in the next step.' },
    ] as StartChoice[],
  },
  describe: {
    ideaQuestion: "What's the idea?",
    briefQuestion: 'Tell us about the project.',
    descriptionLabel: 'In a few sentences',
    descriptionExample: 'e.g. A booking app for a chain of salons, so customers can see free slots and pay a deposit.',
    goalsLabel: 'What would you like it to achieve?',
    goalsExample: 'e.g. Fewer missed appointments and less time spent on the phone.',
    /** The same two examples for an Aurel Engineering enquiry. */
    engineeringDescriptionExample: 'e.g. Electrical and solar backup design for a four-bedroom duplex we’re about to build.',
    engineeringGoalsExample: 'e.g. Drawings our electrician can follow, and power that stays on through outages.',
  },
  timing: {
    question: 'Timing and budget',
    hint: 'Both are optional. A rough idea helps us suggest the right approach.',
    timelineLabel: 'When would you like to start?',
    timelines: [
      { id: 'asap', label: 'As soon as possible' },
      { id: 'within-3-months', label: 'Within 3 months' },
      { id: '3-6-months', label: '3 to 6 months' },
      { id: 'flexible', label: "I'm flexible" },
      { id: 'timeline-unsure', label: 'Not sure yet' },
    ] as StartChoice[],
    budgetLabel: 'Estimated budget',
    /** Each division has its own ranges. Leave a list empty to hide the budget question for it. */
    budgets: {
      studio: [
        { id: 's-under-2k', label: 'Under $2,000' },
        { id: 's-2-5k', label: '$2,000 – $5,000' },
        { id: 's-5-15k', label: '$5,000 – $15,000' },
        { id: 's-15k', label: 'Over $15,000' },
      ] as StartChoice[],
      engineering: [
        { id: 'e-under-1k', label: 'Under $1,000' },
        { id: 'e-1-5k', label: '$1,000 – $5,000' },
        { id: 'e-5-20k', label: '$5,000 – $20,000' },
        { id: 'e-20k', label: 'Over $20,000' },
      ] as StartChoice[],
      /** Used when no division was chosen. */
      general: [
        { id: 'g-small', label: 'A small budget' },
        { id: 'g-medium', label: 'A moderate budget' },
        { id: 'g-large', label: 'A substantial budget' },
      ] as StartChoice[],
    },
    budgetUnsure: 'Prefer to discuss',
  },
  extra: {
    question: 'Anything else we should know?',
    hint: 'Optional. Links, constraints, people involved, what you have already.',
    example: 'e.g. We already have a logo and some screens in Figma.',
    engineeringExample: 'e.g. We have the architectural drawings, and the site already has a 15 kVA generator.',
  },
  contact: {
    question: 'How can we reach you?',
    hint: 'Only what we need to reply.',
    methods: [
      { id: 'email', label: 'Email' },
      { id: 'phone', label: 'Phone call' },
      { id: 'whatsapp', label: 'WhatsApp' },
    ] as StartChoice[],
  },
  privacy: {
    text: 'Your answers and contact details are sent to the Aurel team so they can reply to this enquiry. If you chatted with AU, that conversation is included so you don’t have to repeat yourself.',
    /** Link to a published privacy policy. Leave empty until one exists: no link is shown. */
    policyUrl: '',
  },
  review: {
    question: 'Here’s your project.',
    hint: 'Read it through as we will. Change anything before you send it.',
    send: 'Send project enquiry',
    note: 'This opens your email app with your project written out and addressed to the Aurel team. Nothing is sent until you send it there.',
  },
  au: {
    prompt: 'Not sure where to begin?',
    action: 'Talk it through with AU',
    disclosure: 'AU is an AI assistant, available any time. It isn’t a person. Its replies are generated by Anthropic’s Claude from what you write and what Aurel has published.',
  },
}

export const START_CONFIRMATION = {
  headline: 'Good things start with a conversation.',
  text: "Your project enquiry is now with Aurel. We've received your details and will take a look at what you're building. We'll be in touch through your preferred contact channel.",
}
