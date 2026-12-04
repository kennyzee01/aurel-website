import type { Pic, StudioCase } from './types'

/*
  SureSay — trusted reviews app.
  Sources: the SureSay Figma case study (Portfolio file, node 68:4205) for every screen, the logo, wireframe,
  information architecture and review flowchart; the SureSay Behance presentation for the story, interview questions,
  survey results, competitive analysis, personas and ideas.
  The original personas give conflicting names, ages, locations and pronouns between their card and story, so they
  are presented by role, keeping only details that agree. Flagged for the designer to confirm.
*/

const phone = (name: string, alt: string): Pic => ({ name, w: 960, h: 1963, widths: [480, 960], alt })

const S = {
  home: phone('home', 'SureSay home: a welcome, categories (Electronics, Food, Clothing, Health), recent reviews with ratings and trending reviews.'),
  reviews: phone('reviews', 'The Reviews tab: recent reviews with verified badges and ratings, then a top pick for Light Electronics with product photos and a Leave a review field.'),
  comments: phone('comments', 'Comments open over a review: replies from other users and a reply from the business, each with upvotes, downvotes and comment counts.'),
  bookmarkFlag: phone('bookmark-flag', 'The options sheet on the home screen: Bookmark and Flag Reviews.'),
  write: phone('write-review', 'Write a Review: business name, category, a five-star rating, a summary of the experience and an Add Photos option.'),
  addPhoto: phone('add-photo', 'Write a Review, completed, with a prompt beneath: reviews with pictures are three times more trustworthy, so add one.'),
  thanks: phone('thank-you', 'Thank you for your review: the review is being processed and checked by the AI system, with an Upload Receipt button.'),
  receipt: phone('upload-receipt', 'Upload Receipt: a photo of a shop receipt attached to confirm the purchase and earn the Verified Buyer badge.'),
  status: phone('review-status', 'View Review Status: a list of reviews, each marked Successful, Pending or Rejected.'),
  rejected: phone('review-rejected', 'A rejected review: the explanation that it couldn’t be verified, and a Resend Review button.'),
  onboardInfluencers: phone('onboard-influencers', 'Onboarding: “See Influencers’ Reviews”, with an illustration of review cards and a Next button.'),
  onboardTrack: phone('onboard-track', 'Onboarding: “Write & Track Reviews”, with an illustration of a person beside a chart.'),
  signup: phone('signup', 'Sign up: email, username, password and confirm password, with social sign-in options.'),
  business: phone('business', 'A business page for Elite Bite Group: rating summary, a Write a review button and the latest reviews.'),
  profile: phone('profile', 'Profile: bookmarks, review overview, settings, dark mode, FAQs and log out, with Create a business account.'),
  addBusiness: phone('add-business', 'Write a Review with the business search open, suggesting matching businesses as the user types.'),
  writePhotos: phone('write-photos', 'A finished review with three product photos attached and a Submit Review button.'),
}

export const suresay: StudioCase = {
  slug: 'suresay',
  name: 'SureSay',
  meta: {
    title: 'SureSay — Aurel Studio case study',
    description: 'SureSay: a Nigerian reviews app built around trust, with verified buyers, photo reviews, comments, voting and flagging. A product design case study by Aurel Studio.',
  },
  theme: { ink: '#2E3360', accent: '#04C192', onAccent: '#04281F', deep: '#1E2148', soft: '#F4F5FA', tint: '#E9EBF5' , display: { family: 'Manrope', weight: 700, tracking: '-0.045em' }},
  category: 'Product design',
  card: { name: 'reviews', w: 960, h: 1963, widths: [480, 960], alt: '' },
  attribution: 'Designed by Pelumi Kehinde · Aurel Studio',
  hero: {
    number: 'Case study — SureSay',
    title: 'Reviews you can *actually trust.*',
    lead: 'Meet SureSay. A Nigerian app for authentic reviews.',
    intro: 'SureSay helps people make trusted shopping and business decisions, with reviews that are verified, shown with photos, and open to the community.',
    facts: [
      ['Discipline', 'Product design, UI/UX, logo'],
      ['Platform', 'Mobile app'],
      ['Audience', 'Shoppers and local businesses'],
      ['Tools', 'Figma, Miro, Microsoft Excel'],
    ],
    main: S.reviews,
    // Art direction: a reviews app: the reviews screen leads, on SureSay navy.
    layout: 'stage',
    second: S.home,
  },
  sections: [
    {
      kind: 'overview',
      label: 'Overview',
      title: 'Trust, built *into every review.*',
      body: [
        'Shopping online or visiting local businesses in Nigeria can be tricky. Reviews are often unreliable, and some influencers recommend products that don’t live up to the hype, so it’s hard to know who to trust and where to spend money.',
        'SureSay is a reviews app designed around that problem: an easy-to-use platform with verified reviews, clear influencer transparency and personalised content, where trust grows through community feedback.',
      ],
      facts: [
        ['Project', 'SureSay'],
        ['Studio', 'Aurel Studio'],
        ['Designer', 'Pelumi Kehinde'],
        ['Role', 'Design strategy, user research, competitive analysis, personas, information architecture, user flow, wireframes, logo and visual design'],
        ['Audience', 'Local business customers, online shoppers, young adults and millennials'],
        ['Process', 'Empathise, define, ideate, design, test'],
      ],
      visual: { screens: [S.home, S.reviews, S.status], caption: 'Home, reviews and the review status tracker.', bg: '#E9EBF5' },
    },
    // A photographed moment: the real screen in a real scene (Pexels photo, Pexels licence; screen mapped in).
    {
      kind: 'showcase',
      layout: 'bleed',
      caption: 'Reviews on SureSay: shown with photos, and checked before they count.',
      shots: [{ name: 'photo-office', w: 2000, h: 1334, widths: [900, 1600, 2000], alt: 'The SureSay reviews screen on a phone held in an office.' }],
    },
    {
      kind: 'statement',
      label: 'The problem',
      lines: ['Plenty of reviews.', 'Not much trust.'],
      body: 'Fabricated, biased and paid-for reviews make it hard for people to judge a product or a business. Without credible information, decisions turn into guesswork, and money gets wasted.',
      points: [
        { title: 'Shopping in Nigeria is hard to judge', text: 'Little trustworthy information online makes it hard to assess product quality, service and reliability.' },
        { title: 'Unreliable reviews', text: 'Fabricated or biased reviews mislead customers and hide flaws.' },
        { title: 'Fake influencer reviews', text: 'Some influencers endorse products that don’t meet expectations, eroding consumer trust.' },
        { title: 'Difficult decisions', text: 'Without credible reviews, choices are uncertain, and purchases disappoint.' },
      ],
      images: [{ name: 'photo-shopper', w: 1800, h: 1200, widths: [900, 1800], alt: 'A smiling woman walking with shopping bags in both hands.' }],
      closing: 'SureSay asks a simple question: *what would make a review worth believing?*',
    },
    {
      kind: 'research',
      label: 'Research',
      title: 'What makes a review *believable?*',
      body: 'Interviews explored how people use reviews and what earns their trust. A short yes/no survey then measured how much the key ideas mattered: photos, comments, verified badges, flagging and voting.',
      questions: [
        { q: 'Do you trust reviews more if they include photos of the product?', results: [['Yes', 67], ['No', 33]] },
        { q: 'Would you find it helpful to be able to comment on reviews for further discussion?', results: [['Yes', 60], ['No', 40]] },
        { q: 'Do you think a verified badge makes a review more trustworthy?', results: [['Yes', 80], ['No', 20]] },
        { q: 'Would you use a flagging system to report inappropriate reviews?', results: [['Yes', 76], ['No', 24]] },
        { q: 'Do you prefer seeing upvotes and downvotes on reviews to indicate helpfulness?', results: [['Yes', 62], ['No', 38]] },
      ],
      note: 'Share of survey respondents.',
      asked: {
        intro: 'The interviews explored behaviours and frustrations around reviews, including:',
        list: [
          'What features do you look for in a review platform when making a purchase decision?',
          'How important is it for you to see photos of products alongside reviews?',
          'Have you ever been misled by a review or found it unhelpful? What made you feel that way?',
          'Would you prefer to read reviews that allow further discussion or comments? Why?',
          'How do you feel about a verified badge system for reviews? Would it influence your trust?',
          'If you could vote on whether a review was helpful, would you use it? How?',
          'How do you feel about reviews that are not verified or come from unconfirmed sources?',
          'What is the most frustrating part of reading or interacting with reviews on a platform?',
        ],
      },
      insights: [
        'Photos in reviews build trust: visual proof makes a review more credible.',
        'People want to comment on reviews, for deeper discussion and more context.',
        'Verified badges significantly increase trust, because people want to know a review comes from a real buyer.',
        'People would use a flagging system to report inappropriate reviews.',
        'Upvotes and downvotes help people find the most helpful reviews.',
      ],
    },
    {
      kind: 'table',
      label: 'Competitive analysis',
      title: 'No one did *all of it.*',
      body: 'Seven review platforms, compared on the features the research pointed to. None combined them, and none offered review downvotes or bookmarks.',
      columns: ['Commenting on reviews', 'Flagging reviews', 'Verified badges', 'Photo uploads', 'Review upvotes', 'Review downvotes', 'Bookmark'],
      rows: [
        { name: 'Trustpilot', cells: [false, true, true, true, false, false, false] },
        { name: 'Feffo', cells: [false, true, true, true, false, false, false] },
        { name: 'Capterra', cells: [false, true, false, true, false, false, false] },
        { name: 'Yelp', cells: [true, true, false, true, true, false, false] },
        { name: 'Amazon Reviews', cells: [true, true, true, true, true, false, false] },
        { name: 'Zomato', cells: [false, true, false, true, true, false, false] },
        { name: 'Google Review', cells: [false, true, true, true, true, false, false] },
      ],
      tone: 'soft',
    },
    {
      kind: 'personas',
      label: 'Who it’s for',
      title: 'People who read reviews, *and people who earn them.*',
      body: 'Two personas framed the work: someone who relies on reviews to decide what to buy, and a business owner whose reputation depends on them.',
      personas: [
        {
          name: 'The freelancer',
          meta: 'Reviewer and shopper · freelance graphic designer',
          background: 'Creates marketing visuals and branding for clients and relies on online reviews to choose tools and services. Misleading reviews have let them down before.',
          goals: ['Find genuine reviews to avoid wasting money on poor-quality products', 'Share experiences that help others decide', 'Join discussions about products they care about'],
          pains: ['Fake or unverified reviews', 'No trust in reviews without verified badges or photos', 'Inappropriate reviews that aren’t flagged quickly'],
        },
        {
          name: 'The business owner',
          meta: 'Business owner and lifestyle blogger',
          background: 'Writes about travel, food and gadgets, relies heavily on online reviews, and is frustrated by fake and incomplete ones, both as a buyer and as a business.',
          goals: ['Improve the business’s reputation by encouraging genuine reviews', 'Understand customer concerns through comments and flagged reviews', 'Highlight helpful feedback through upvotes and downvotes'],
          pains: ['Fake reviews harming the business’s credibility', 'Managing inappropriate or harmful reviews', 'Platforms that don’t allow direct engagement with reviewers'],
        },
      ],
      empathy: {
        names: ['People who rely on reviews'],
        rows: [
          { label: 'Says', cells: [['“I need a platform where reviews are real, trustworthy, and visually backed.”', '“Photos in reviews make them more believable and reliable.”', '“Platforms with verified reviews save time and prevent frustration.”']] },
          { label: 'Thinks', cells: [['Fake reviews undermine trust and waste valuable time.', 'Verified badges and photos improve credibility.', 'A safe platform must allow users to flag inappropriate content.']] },
          { label: 'Does', cells: [['Writes and shares detailed feedback to promote transparency.', 'Researches and compares reviews before making decisions.', 'Advocates for platforms with verified, transparent feedback.']] },
          { label: 'Feels', cells: [['Frustrated by fake, misleading and incomplete reviews.', 'Relieved on platforms that prioritise authenticity.', 'Motivated to promote trustworthy, user-focused platforms.']] },
        ],
      },
    },
    {
      kind: 'priorities',
      label: 'The approach',
      title: 'Six ways to make a review *worth believing.*',
      intro: 'The goal: a reliable, user-friendly review platform that builds trust through verified reviews, photo uploads, comments, voting and flagging, so people can decide with confidence and businesses are held to account.',
      items: [
        { title: 'Verified customer reviews', text: 'Upload a receipt, and once it’s approved, earn the Verified Buyer badge.' },
        { title: 'AI-powered review checks', text: 'Reviews are analysed for signs of fakery, such as language patterns and timing, before they are published.' },
        { title: 'Photos of what was bought', text: 'Reviews can include photos of the product, as visual proof.' },
        { title: 'Comments on reviews', text: 'Ask a question or add an experience, and learn more about how a review holds up.' },
        { title: 'Upvotes and downvotes', text: 'The community surfaces the most helpful, relevant reviews.' },
        { title: 'Flagging', text: 'Suspicious reviews can be flagged for review, so only genuine feedback stays.' },
      ],
    },
    {
      kind: 'process',
      label: 'Process',
      title: 'From research *to a structure.*',
      body: 'A design-thinking process moved from research and personas to brainstorming and card sorting, then to an information architecture, a review flow, paper wireframes and high-fidelity screens.',
      steps: [
        { title: 'Empathise', text: 'User research and competitive analysis.' },
        { title: 'Define', text: 'Personas, a user journey, an empathy map and the goal statement.' },
        { title: 'Ideate', text: 'Brainstorming, card sorting (review actions, community features, filters and search), information architecture and user flow.' },
        { title: 'Design and test', text: 'Paper wireframes, visual design and a prototype, checked for usability and improved with survey insight.' },
      ],
      figures: [
        { image: { name: 'ia', w: 2000, h: 1820, widths: [1000, 2000], alt: 'SureSay information architecture: Home, Search, Review and Profile, each with its pages, and a Business Profile branch with Manage Reviews, Business Insights and Feedback.' }, caption: 'Information architecture: four tabs, and a business profile for the other side of every review.', span: 'half' },
        { image: { name: 'flowchart', w: 2000, h: 1148, widths: [1000, 2000], alt: 'The review flowchart: explore reviews, interact with them (upvote, downvote, comment, flag, bookmark), write a review, upload a receipt, check the status, and resubmit if rejected.' }, caption: 'The review flow, from exploring reviews to a verified review, including what happens when one is rejected.', span: 'half' },
      ],
      compare: {
        before: { name: 'wire-home', w: 393, h: 852, widths: [393], alt: 'Wireframe of the home screen: categories, recent reviews and trending reviews as grey blocks.' },
        after: S.home,
        caption: 'The home screen as a wireframe and as designed.',
      },
    },
    {
      kind: 'journey',
      label: 'The experience',
      title: 'Following one review, *from doubt to verified.*',
      body: 'The screens follow a shopper, Mrs. Ayo, who has been burned by fake reviews before, from reading reviews to writing a verified one of her own.',
      tints: ['#F4F5FA', '#E6F8F2', '#FFF7CC', '#FFEDED'],
      steps: [
        {
          eyebrow: 'Transparency',
          title: 'Reviews that answer back.',
          text: 'Reviews show who wrote them, a verified badge and photos. When she’s unsure, Mrs. Ayo asks a question in the comments, and real buyers answer within minutes.',
          screens: [S.reviews, S.comments],
          notes: [
            { title: 'Upvote and downvote', text: 'More upvotes signal a shared truth; a downvote filters out what doesn’t add value.' },
            { title: 'Comment', text: 'Questions get answers from people who bought the product.' },
          ],
        },
        {
          eyebrow: 'Community',
          title: 'Keep what helps, flag what doesn’t.',
          text: 'From home, any review can be bookmarked for later or flagged. Flagged reviews are checked against community guidelines, protecting everyone from misinformation.',
          screens: [S.home, S.bookmarkFlag],
        },
        {
          eyebrow: 'Credibility',
          title: 'A review with proof.',
          text: 'Writing a review asks for the business, a category, a rating and a summary. A gentle prompt suggests adding a photo, so future buyers see the real thing.',
          screens: [S.write, S.addPhoto],
        },
        {
          eyebrow: 'Authenticity',
          title: 'Verified, not just posted.',
          text: 'After submitting, she’s asked to upload her receipt. Once it’s approved, the Verified Buyer badge marks her review as coming from a real customer, and the AI check looks for anything suspicious.',
          screens: [S.thanks, S.receipt],
        },
      ],
    },
    {
      kind: 'annotated',
      label: 'Review status',
      title: 'Always know *where your review stands.*',
      body: 'A review status tracker shows what happens after submission. The AI system checks each review first; anything it flags as suspicious can be resubmitted for a manual check by the team.',
      image: S.status,
      side: [S.rejected],
      marks: [
        { x: 82, y: 20, title: 'Successful', text: 'Verified and published.' },
        { x: 78, y: 32, title: 'Pending', text: 'Still being checked.' },
        { x: 78, y: 68, title: 'Rejected', text: 'Couldn’t be verified: the reason is shown, with a way to resend the review.' },
      ],
      caption: 'View Review Status, and a rejected review with the option to resend.',
      tone: 'white',
    },
    {
      kind: 'gallery',
      label: 'More of the product',
      title: 'Built for both sides *of a review.*',
      body: 'Onboarding, sign-up, business pages, a profile with bookmarks and settings, and a business account for owners who want to respond.',
      images: [S.onboardInfluencers, S.onboardTrack, S.signup, S.business, S.profile, S.addBusiness],
      caption: 'Onboarding, sign-up, a business page, the profile and choosing a business to review.',
      layout: 'phones',
      tone: 'soft',
    },
    {
      kind: 'system',
      label: 'Visual identity',
      title: 'Calm, credible, *clear.*',
      body: 'A deep navy carries the trust; a fresh mint marks what’s verified. Ratings and categories add warmth without competing with the reviews themselves.',
      colours: [
        { name: 'SureSay navy', hex: '#2E3360', role: 'Logo, text and primary buttons' },
        { name: 'Mint', hex: '#04C192', role: 'Logo tick and wordmark' },
        { name: 'Rating red', hex: '#FF5252', role: 'Star ratings' },
        { name: 'Yellow', hex: '#FFE200', role: 'Business avatars and categories' },
        { name: 'Blue', hex: '#558CE6', role: 'Business avatars' },
      ],
      logo: {
        image: { name: 'logo', w: 1024, h: 1024, widths: [512, 1024], alt: 'The SureSay logo: a navy speech bubble with three stars and a mint tick, above the SureSay wordmark.' },
        text: 'The logo puts the idea in one mark: a speech bubble for the review, stars for the rating, and a tick for verification.',
      },
    },
    {
      kind: 'video',
      label: 'The product in motion',
      title: 'See SureSay *in use.*',
      body: 'A walkthrough of the app, from reading and questioning reviews to writing and verifying one.',
      asset: 'SURESAY_PROTOTYPE_VIDEO',
    },
  ],
  closing: {
    title: 'When reviews are real, *decisions get easier.*',
    body: 'SureSay brings verification, photos, comments, voting and flagging into one review platform, so shoppers can trust what they read and businesses earn the reputation they deserve.',
  },
}
