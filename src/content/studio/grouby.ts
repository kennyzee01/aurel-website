import type { Pic, StudioCase } from './types'

/*
  Grouby — personal grocery shopping app.
  Sources: the Grouby Figma case study (Portfolio file, node 86:18870) for every screen, sketch, flow and wireframe;
  the Grouby Behance presentation for the story, survey results, personas and brand applications.
  Survey figures are transcribed exactly from the published charts; slices the charts don't label are reported as
  a remainder, not split.
*/

const phone = (name: string, alt: string): Pic => ({ name, w: 960, h: 1963, widths: [480, 960], alt })

const S = {
  onboard1: phone('onboard-1', 'Buyer onboarding: a woman receiving a grocery bag, with the line “Skip the Market Rush, We’ve Got You!” and a Get started button.'),
  onboard2: phone('onboard-2', 'Buyer onboarding: a woman on her phone at home, with the line “Shop, Pay, Relax, It’s That Simple!” and a Get started button.'),
  home: phone('home', 'Buyer home: delivery location, grocery search, categories (Fruits, Meat, Vegetable), Reorder Groceries and All products, each card with a basket button.'),
  fruits: phone('fruits', 'The Fruits category: a two-column grid of oranges, pineapple, cucumber, pears, watermelon and apples, each with price per kilo, a sold count and a basket button.'),
  product: phone('product', 'Product details for frozen fish: photo, price per kilo, size options, description, storage instructions and an Add to cart button.'),
  cart: phone('cart', 'The cart: four items with quantity steppers, a recommended personal shopper with rating and a Change shopper link, then Send for Confirmation and Continue shopping.'),
  shopperProfile: phone('shopper-profile', 'A personal shopper’s profile: photo, experience, orders completed, rating and response time, followed by buyer reviews and a Select button.'),
  chat: phone('chat', 'The order chat: the buyer’s order summary and instructions, the shopper’s modified order with new prices, and Confirm, Renegotiate and Decline buttons.'),
  renegotiate: phone('renegotiate', 'The Renegotiate screen: an itemised table of quantity, price and extra price for seven items, with Edit price, “2 left”, subtotal, delivery fee, payout and a Send button.'),
  tracking: phone('tracking', 'Order tracking: a map with the shopper’s route, the status Out for Delivery, the shopper’s name and rating, the items and an Order details button.'),
  shopperHome: phone('shopper-home', 'Shopper home: a greeting, a new order request with Contact buyer and Accept order, and an Overview table of recent orders with their status.'),
  earnings: phone('shopper-earnings', 'Shopper home, Estimated Earnings tab: a ring chart of total earnings with the change on the previous day.'),
  idEmpty: phone('id-empty', 'Verify Your Identity: upload areas for the front and back of a national ID card.'),
  idFilled: phone('id-filled', 'Verify Your Identity with both sides of the ID card uploaded and the Continue button active.'),
  signup: phone('signup', 'Sign up: full name, email, password, confirm password and phone number, with sign-in options for Google, Apple and Facebook.'),
  login: phone('login', 'Log in: email and password with a show-password toggle, and sign-in options for Google, Apple and Facebook.'),
  loader: phone('loader', 'A personalised loading state over the verification screen: three Grouby basket icons and the line “Almost there… Setting up your account”.'),
}

export const grouby: StudioCase = {
  slug: 'grouby',
  name: 'Grouby',
  meta: {
    title: 'Grouby — Aurel Studio case study',
    description: 'Grouby: a grocery app that matches busy buyers with verified personal shoppers, with prices agreed before payment. A product design case study by Aurel Studio.',
  },
  theme: { ink: '#2E332F', accent: '#26AE60', onAccent: '#08240F', deep: '#15231A', soft: '#F2F8F3', tint: '#E5F3EA' , display: { family: 'Plus Jakarta Sans', weight: 700, tracking: '-0.045em' }},
  category: 'Product design',
  card: { name: 'hero-home', w: 1600, h: 1571, widths: [900, 1600], alt: '' },
  video: { src: '/assets/studio/grouby/grouby-film-720.mp4', poster: '/assets/studio/grouby/grouby-film-poster.jpg' },
  attribution: 'Designed by Pelumi Kehinde · Aurel Studio',
  hero: {
    number: 'Case study — Grouby',
    title: 'Groceries, shopped by *someone you trust.*',
    lead: 'Meet Grouby. A personal shopper for the groceries you don’t have time to get.',
    intro: 'You choose what you want, a verified personal shopper buys it for you, and the two of you agree the price before you pay.',
    facts: [
      ['Discipline', 'Product design, UI/UX'],
      ['Platform', 'Mobile app'],
      ['Users', 'Buyers and personal shoppers'],
      ['Tools', 'Figma, Miro, Photoshop, Google Forms'],
    ],
    main: { name: 'hero-home', w: 1600, h: 1571, widths: [900, 1600], alt: 'The Grouby buyer home screen on an iPhone, shown at an angle: categories, Reorder Groceries and All products.' },
    // Art direction: food first. The market the shopper buys from (the project's own produce photograph), with the
    // buyer's route through the app standing in it: a category, home, and the order on its way.
    // The Fruits screen on a phone on a kitchen table, beside a coffee (Pexels photo 7657608, Pexels licence; screen
    // mapped in). The earlier opening stood three framed phones over a market photograph, cropped under the title.
    layout: 'photo',
    backdrop: { name: 'photo-market', w: 1653, h: 2145, widths: [900, 1600], alt: 'The Grouby Fruits screen on a phone on a kitchen table, beside a shopping notepad and a mesh bag of fresh vegetables.' },
    second: { name: 'hero-meat', w: 1000, h: 1959, widths: [500, 1000], alt: 'The Meat category on a second iPhone: beef cuts, whole chicken and turkey, with prices per kilo.' },
  },
  sections: [
    {
      kind: 'overview',
      label: 'Overview',
      title: 'Someone to do the shopping, *on your terms.*',
      body: [
        'Grouby helps people find someone to shop for them. A buyer chooses what they want, a personal shopper gets it, and the two can talk about the price and agree on it before anything is paid.',
        'That makes it a two-sided product. The buyer needs to feel in control of what is bought and what it costs; the shopper needs clear instructions, a fair deal and a way to grow their income. The design follows both.',
      ],
      facts: [
        ['Project', 'Grouby'],
        ['Studio', 'Aurel Studio'],
        ['Designer', 'Pelumi Kehinde'],
        ['Role', 'Research, personas, user flow, wireframes, UI design'],
        ['Scope', 'Onboarding, ID verification, browsing, cart, price negotiation, delivery tracking, shopper earnings'],
        ['Methods', 'Survey, personas, empathy map, sketches, wireframes, prototype'],
      ],
      visual: {
        screens: [S.home, S.shopperHome, S.onboard1],
        caption: 'The buyer’s home, the shopper’s home and the buyer’s first screen: one product, two sides.',
        bg: '#E5F3EA',
      },
    },
    {
      kind: 'statement',
      label: 'The problem',
      lines: ['Too busy to shop.', 'Too careful to trust.'],
      body: 'Going to the market takes time and energy many people don’t have. Asking someone else to go raises new worries: who can be trusted, what it will really cost, and how to stay in the loop.',
      points: [
        { title: 'No time or energy', text: 'Some people are too tired or too busy to go to the market or the store.' },
        { title: 'Hard to find someone trustworthy', text: 'It isn’t easy to find a person you can trust to shop on your behalf.' },
        { title: 'No room to negotiate', text: 'Many buyers don’t get the freedom to negotiate the prices they pay.' },
        { title: 'A stressful, confusing process', text: 'From instructions to delivery, the whole process can feel stressful and unclear.' },
      ],
      images: [
        { name: 'photo-aisle', w: 1600, h: 1064, widths: [800, 1600], alt: 'Two women in a grocery aisle, one asking the other about a product.' },
        { name: 'photo-confused', w: 1600, h: 1205, widths: [800, 1600], alt: 'A man in a supermarket aisle, hand on his head, unsure what to pick.' },
        { name: 'photo-produce', w: 1600, h: 1066, widths: [800, 1600], alt: 'A woman choosing fresh vegetables at a market stall.' },
      ],
      closing: 'Grouby’s answer: *a verified person does the shopping, and the price is agreed before you pay.*',
    },
    {
      kind: 'research',
      label: 'Research',
      title: 'Asking how people *really* shop.',
      body: 'A short survey asked how people shop for groceries, what gets in their way, and whether they would use a service like Grouby. The answers shaped the product’s key features.',
      questions: [
        { q: 'How often do you shop for groceries in a month?', results: [['5+ times', 50], ['3–4 times', 25], ['1–2 times', 25]] },
        { q: 'How much do you usually spend on groceries per trip?', results: [['Over ₦20,000', 60], ['₦5,000–₦20,000', 25], ['Less than ₦5,000', 15]] },
        { q: 'Have you ever paid someone to help you shop for groceries?', results: [['Yes', 70], ['No', 30]] },
        {
          q: 'On a scale of 1–5, how stressful is your grocery shopping experience?',
          results: [['3, moderately stressful', 45], ['4, very stressful', 25], ['5, extremely stressful', 15]],
          note: 'The remaining 15% chose 1 or 2.',
        },
        { q: 'Would you trust a personal shopper to shop on your behalf if verified?', results: [['Yes', 65], ['Maybe', 20], ['No', 15]] },
        { q: 'How important is price negotiation to you when shopping for groceries?', results: [['Very important', 55], ['Somewhat important', 30], ['Not important', 15]] },
        { q: 'How likely are you to use a mobile app to outsource your grocery shopping?', results: [['Very likely', 50], ['Unlikely', 25], ['Likely', 15], ['Not likely at all', 10]] },
        { q: 'Would you prefer chatting with a personal shopper before payment?', results: [['Yes', 80], ['No', 20]] },
        { q: 'How many minutes would you spend negotiating prices before confirming an order?', results: [['5–10 minutes', 50], ['10+ minutes', 35], ['Less than 5 minutes', 15]] },
        {
          q: 'Which payment method would you prefer for such a service?',
          results: [['Debit card', 45], ['Bank transfer', 45]],
          note: 'The remaining 10% is split between a wallet system and USSD.',
        },
      ],
      note: 'Share of survey respondents.',
    },
    {
      kind: 'personas',
      label: 'Who it’s for',
      title: 'Two people, *one transaction.*',
      body: 'Two personas guided the design: one for buyers who want a convenient way to shop, and one for the personal shoppers who provide the service.',
      personas: [
        {
          name: 'Priscilla Adebero',
          meta: 'Buyer · 32 · UI/UX designer and mother of two',
          image: { name: 'persona-priscilla', w: 900, h: 1350, widths: [500, 900], alt: 'Portrait of Priscilla, the buyer persona.' },
          background: 'A working professional who juggles work and family life, with little time left for shopping, especially for picking out quality items for her home.',
          goals: ['A faster, easier way to shop without going to physical stores', 'A trustworthy personal shopper who picks quality items at the right price', 'To feel in control of the shopping'],
          pains: ['Shopping takes time and drains her limited energy', 'Unclear prices leave her second-guessing every purchase', 'Without verified shoppers, she struggles to trust the process'],
        },
        {
          name: 'John Okeke',
          meta: 'Personal shopper · 27 · student and freelance shopper',
          image: { name: 'persona-john', w: 900, h: 1516, widths: [500, 900], alt: 'Portrait of John, the personal shopper persona.' },
          background: 'He enjoys helping people get their shopping done quickly, but often struggles with unclear communication, untrustworthy buyers and no clear process for delivery.',
          goals: ['To connect with trustworthy buyers and get clear instructions', 'An easy way to send updates from order to delivery', 'A structured process that saves time and grows his income'],
          pains: ['Finding clients who genuinely need his help', 'Slow, unclear messages from buyers', 'A shopping and delivery process without guidance'],
        },
      ],
      empathy: {
        names: ['Priscilla, the busy buyer', 'John, the personal shopper'],
        rows: [
          { label: 'Says', cells: [['“I don’t have time to shop in-store.”', '“I want clear pricing.”', '“I need someone trustworthy to shop for me.”'], ['“I just need reliable buyers who know what they want.”', '“It wastes my time when instructions aren’t clear.”']] },
          { label: 'Thinks', cells: [['“Shopping should be easy.”', '“Are the prices fair?”', '“I need quick delivery.”'], ['“There should be an easier way to keep track of orders.”', '“Good communication would make my work so much smoother.”']] },
          { label: 'Does', cells: [['Shops online, often in a hurry', 'Relies on recommendations', 'Frequently deals with unclear pricing'], ['Spends extra time messaging buyers for clarification', 'Double-checks items to avoid mistakes']] },
          { label: 'Feels', cells: [['Stressed by time constraints', 'Anxious about quality and price', 'Frustrated with poor communication'], ['Anxious about wasting time with unserious clients', 'Relieved when a job runs smoothly', 'Eager to build a steady reputation']] },
        ],
      },
    },
    {
      kind: 'priorities',
      label: 'The approach',
      title: 'Four ideas to make shopping help *feel safe.*',
      intro: 'The research pointed to four things Grouby had to get right. Each became a feature.',
      items: [
        { title: 'Personal shopper match', text: 'Buyers are connected with trusted personal shoppers who do the shopping for them.' },
        { title: 'Verified shoppers', text: 'Every shopper is verified, so buyers can hand over their list with confidence.' },
        { title: 'Easy negotiation', text: 'Buyers and shoppers chat and agree on prices quickly, in just two negotiation rounds.' },
        { title: 'A guided process', text: 'From placing the order to delivery, the app guides both sides step by step.' },
      ],
    },
    {
      kind: 'process',
      label: 'Process',
      title: 'Sketched, scrapped, *sketched again.*',
      body: 'The work started with real people and moved quickly from paper to a clickable prototype that could be put in front of buyers and shoppers.',
      steps: [
        { title: 'Empathise', text: 'Conversations with people who dreaded market runs, and with people already shopping for others, showed where the gaps were.' },
        { title: 'Define', text: 'The stress points: missed messages, unclear prices, trust issues. Shopping felt like a puzzle, and not the fun kind.' },
        { title: 'Ideate and prototype', text: 'Ideas were sketched, kept or dropped, then turned into a clickable prototype people could explore before the build.' },
        { title: 'Test and improve', text: 'Personal shoppers and buyers clicked through the prototype; what was learned went back into the design.' },
      ],
      figures: [
        { image: { name: 'sketches', w: 1400, h: 1946, widths: [700, 1400], alt: 'Paper sketches of six Grouby screens: home, product detail, order, sign up, order request and processing.' }, caption: 'First sketches on paper: home, product, order and the shopper’s order request.', span: 'narrow' },
        { image: { name: 'flow', w: 1249, h: 1250, widths: [700, 1249], alt: 'The Grouby user flow from app launch and onboarding, through choosing an account type, sign-up and the four main tabs, to browsing, the cart and sending an order to a personal shopper for confirmation.' }, caption: 'The user flow: one launch, two account types, and the path from browsing to a confirmed order.', span: 'wide' },
      ],
      compare: {
        before: { name: 'wire-fruits', w: 960, h: 2080, widths: [480, 960], alt: 'Wireframe of the Fruits category: a header and a two-column grid of grey blocks.' },
        after: S.fruits,
        caption: 'The Fruits category as a wireframe and as the finished screen. The structure held; colour, photography and the basket action brought it to life.',
      },
    },
    {
      kind: 'journey',
      label: 'The buyer’s journey',
      title: 'From a grocery list to *a knock at the door.*',
      body: 'For buyers, every screen answers one question: what do I need to do next, and can I trust what happens after?',
      tints: ['#F2F8F3', '#FFF6D6', '#E5F3EA', '#FDEDEF'],
      steps: [
        {
          eyebrow: 'Onboarding',
          title: 'A promise in the first screen.',
          text: '“Skip the Market Rush, We’ve Got You!” and “Shop, Pay, Relax, It’s That Simple!” set out what Grouby does before anything is asked of the buyer.',
          screens: [S.onboard1, S.onboard2],
        },
        {
          eyebrow: 'Browse',
          title: 'Find it fast, add it in one tap.',
          text: 'The home screen leads with categories, then the groceries a buyer reorders, then everything else. Every card shows the price and how many have sold, with the basket one tap away.',
          screens: [S.home, S.fruits],
          notes: [
            { title: 'Browse categories', text: 'Fruits, meat and vegetables, organised so the right aisle is one tap away.' },
            { title: 'Add to cart', text: 'A basket button on every card: like it, add it.' },
          ],
        },
        {
          eyebrow: 'Choose a shopper',
          title: 'Know who is doing your shopping.',
          text: 'The cart recommends a personal shopper, with a rating and the option to change them. A shopper’s profile shows their experience, orders completed, response time and what other buyers said.',
          screens: [S.cart, S.shopperProfile],
        },
        {
          eyebrow: 'Delivery',
          title: 'Follow the order to your door.',
          text: 'Once the shopping is done, the buyer can follow the shopper on a live map, see the status and reach them if needed.',
          screens: [S.tracking],
        },
      ],
    },
    {
      kind: 'annotated',
      label: 'The core idea: negotiation',
      title: 'Haggling, *like at the market.*',
      body: 'Price is where trust is won or lost, so Grouby lets buyers and shoppers agree it in the open, before payment. The chat holds the whole order, and changes are spelled out item by item.',
      image: S.chat,
      side: [S.renegotiate],
      marks: [
        { x: 54, y: 72, title: 'Changes, spelled out', text: 'A modified order lists each changed item with its new price and the new total, then asks for a review.' },
        { x: 22, y: 92, title: 'Confirm', text: 'Once both agree, the buyer confirms and the order moves forward.' },
        { x: 50, y: 92, title: 'Renegotiate', text: 'Suggest a different price. The Edit price screen counts the rounds left: two in all.' },
        { x: 78, y: 92, title: 'Decline', text: 'If they can’t agree, either side can cancel the order.' },
      ],
      caption: 'The order chat and the Renegotiate screen, where the buyer edits the price item by item.',
      tone: 'white',
    },
    {
      kind: 'journey',
      label: 'The shopper’s side',
      title: 'Turn your hustle *into earnings.*',
      body: 'For personal shoppers, Grouby is a way to work: verified once, matched with orders, and paid with a clear view of what they have earned.',
      tints: ['#E5F3EA', '#F2F8F3', '#FFF6D6'],
      steps: [
        {
          eyebrow: 'Verification',
          title: 'A quick ID check, and you’re in.',
          text: 'Shoppers upload the front and back of their national ID card. No long forms: the check is what lets buyers trust them, and it’s their pass to more orders.',
          screens: [S.idEmpty, S.idFilled],
        },
        {
          eyebrow: 'Orders',
          title: 'New requests, front and centre.',
          text: 'The shopper’s home leads with new order requests, each with the buyer, the items and the amount, and the choice to contact the buyer or accept. Recent orders and their status sit below.',
          screens: [S.shopperHome],
        },
        {
          eyebrow: 'Earnings',
          title: 'See the hustle add up.',
          text: 'A second tab turns the same home into earnings: the running total and how it compares with the day before, a reason to keep going.',
          screens: [S.earnings],
        },
      ],
    },
    {
      kind: 'gallery',
      label: 'More of the product',
      title: 'Every step, *designed.*',
      body: 'Beyond the main journeys: signing up, signing in, product details, and loading states that tell people what is happening while they wait.',
      images: [S.signup, S.login, S.product, S.loader, S.cart, S.home],
      caption: 'Sign up, log in, product details, a personalised loading state, the cart and the buyer’s home.',
      layout: 'phones',
      tone: 'soft',
    },
    {
      kind: 'system',
      label: 'Visual identity',
      title: 'Fresh, friendly, *and clear.*',
      body: 'A fresh grocery green leads, with charcoal for text and a warm red, maroon and yellow drawn from the brand applications. One typeface carries the whole product.',
      colours: [
        { name: 'Grouby green', hex: '#26AE60', role: 'Primary actions and highlights' },
        { name: 'Charcoal', hex: '#2E332F', role: 'Text' },
        { name: 'Deep green', hex: '#007331', role: 'Palette' },
        { name: 'Maroon', hex: '#750214', role: 'Palette' },
        { name: 'Red', hex: '#DE0427', role: 'Logo on brand applications' },
        { name: 'Yellow', hex: '#F5C001', role: 'Palette' },
      ],
      type: { family: 'Plus Jakarta Sans', stack: "'Plus Jakarta Sans', sans-serif", text: 'Set in bold and regular weights across a scale from 64 down to 12 pt, from onboarding headlines to the smallest order details.' },
      applications: [
        { image: { name: 'brand-tote', w: 1400, h: 1268, widths: [800, 1400], alt: 'A black Grouby tote bag with the logo in red, on a green background.' }, label: 'Tote bag' },
        { image: { name: 'brand-bag', w: 1400, h: 1150, widths: [800, 1400], alt: 'A Grouby paper bag handed to a smiling customer, with order status notifications above.' }, label: 'Delivery bag and order updates' },
        { image: { name: 'brand-courier', w: 1400, h: 1453, widths: [800, 1400], alt: 'A Grouby courier on a bicycle with a branded delivery box, beside a “Thank you for shopping with Grouby” confirmation.' }, label: 'Courier' },
      ],
    },
    {
      kind: 'video',
      label: 'The prototype',
      title: 'A prototype that *felt real.*',
      body: 'The designs became a clickable prototype covering the whole app, so buyers and shoppers could explore the flow before the real build began.',
      asset: 'GROUBY_PROTOTYPE_VIDEO',
      still: { name: 'prototype', w: 1800, h: 1197, widths: [900, 1800], alt: 'The Grouby prototype in Figma: splash, onboarding, sign-up, home, cart, checkout, orders, wallet and profile screens linked by prototype connections.' },
    },
  ],
  closing: {
    title: 'Shopping help you can *trust,* at a price you agreed.',
    body: 'Grouby brings personal shopping into one product built around trust: verified shoppers, open conversations, prices both sides agree on, and an order you can follow to your door.',
  },
}
