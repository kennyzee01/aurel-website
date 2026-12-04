import type { Pic, StudioCase } from './types'

/*
  AthletiQ — a fitness app for staying consistent with workouts, meals and progress. A self-initiated project.
  Sources: the AthletiQ Figma case study (file FsgHZJqS0Cb1A7j6CGxtju, node 276:28318) for every screen and the
  desktop render; the AthletiQ Behance presentation for the story, research, persona, screen narratives and the
  typography and colour guide.

  Flags (see the batch report): the screen narratives call Liam "a young athlete preparing for his first marathon" and
  once "her", while the persona is a 28-year-old marketing executive; the persona is followed here. The sign-up screen
  reads "Start your fitness journey with Homiez", so it is not shown. The palette has no published hex values; the
  colours below are sampled from the guide.
*/

const phone = (name: string, alt: string): Pic => ({ name, w: 960, h: 1963, widths: [480, 960], alt })

const S = {
  splash: phone('splash', 'The AthletiQ splash screen: the wordmark in blue on a pale background.'),
  onboard1: phone('onboard-1', 'Onboarding: “Crush Your Fitness Goals, One Day at a Time”, showing the home screen, with Next.'),
  onboard2: phone('onboard-2', 'Onboarding: “Smart Meals That Match Your Goals”, showing the meal plan, with Get started.'),
  signin: phone('signin', 'Sign in: Google and Apple sign-in, email and password, and Forgot password.'),
  home: phone('home', 'Home: a streak count, today’s challenge to walk 10,000 steps with a progress ring at 7,540 of 9,000, quick stats for calories, meal plan, workouts and active time, and an overview chart.'),
  meal: phone('meal', 'Today’s meal: breakfast of oatmeal and berries, 320 kcal, and a grilled chicken wrap, 500 kcal, with Refresh.'),
  workouts: phone('workouts', 'Workouts: favourites such as push-ups and deadlifts, and recommended workouts with exercise counts and time estimates.'),
  schedule: phone('schedule', 'Schedules: an April calendar marking past activity, today’s schedule with checkboxes, and upcoming sessions, with New schedule.'),
}

const desktop: Pic = { name: 'desktop', w: 1600, h: 1200, widths: [900, 1600], alt: 'An AthletiQ dashboard on a MacBook, set on a dark stone pedestal.' }

export const athletiq: StudioCase = {
  slug: 'athletiq',
  name: 'AthletiQ',
  meta: {
    title: 'AthletiQ — Aurel Studio case study',
    description: 'AthletiQ: a fitness app that keeps workouts, meals, schedules and progress in one place, so staying consistent gets easier. A product design case study by Aurel Studio.',
  },
  theme: { ink: '#1E2A33', accent: '#0B74B7', onAccent: '#FFFFFF', deep: '#16232D', soft: '#F6F4F0', tint: '#E3EFF7' , display: { family: 'Poppins', weight: 600, tracking: '-0.04em' }},
  category: 'Product design',
  card: desktop,
  attribution: 'Designed by Pelumi Kehinde · Aurel Studio',
  hero: {
    number: 'Case study — AthletiQ',
    title: 'Discipline builds results. *AthletiQ keeps you on track.*',
    lead: 'Meet AthletiQ. Fitness, meals and progress in one place.',
    intro: 'AthletiQ helps people, from casual movers to serious athletes, stay consistent with daily fitness through smart progress tracking, meal planning and motivation.',
    facts: [
      ['Discipline', 'Product design, UI/UX'],
      ['Platform', 'Mobile app'],
      ['Tools', 'Figma, Miro, Photoshop, Google Forms'],
      ['Typeface', 'Poppins'],
    ],
    main: S.home,
    second: S.workouts,
  },
  sections: [
    {
      kind: 'overview',
      label: 'Overview',
      title: 'Staying fit isn’t the hard part. *Staying consistent is.*',
      body: [
        'Most people start strong and lose momentum, because fitness feels scattered: workouts in one app, meal plans in another, and progress tracking somewhere else, if at all. Without structure, motivation fades. Without motivation, goals get lost.',
        'AthletiQ brings it together: progress tracking, targeted workouts, meal plans, a daily schedule and streaks, in one app.',
      ],
      facts: [
        ['Project', 'AthletiQ (self-initiated)'],
        ['Studio', 'Aurel Studio'],
        ['Designer', 'Pelumi Kehinde'],
        ['Role', 'User research, flow mapping, wireframing, UI design, prototyping'],
      ],
      visual: { screens: [S.home, S.meal, S.schedule], caption: 'Home, today’s meals and the schedule.', bg: '#E3EFF7' },
    },
    // A photographed moment: the real screen in a real scene (Pexels photo, Pexels licence; screen mapped in).
    {
      kind: 'showcase',
      layout: 'bleed',
      caption: 'Home: today’s challenge, quick stats and the week at a glance.',
      shots: [{ name: 'photo-hand', w: 2000, h: 1483, widths: [900, 1600, 2000], alt: 'The AthletiQ home screen on an iPhone held in an office.' }],
    },
    {
      kind: 'statement',
      label: 'The solution',
      lines: ['One app for the whole routine.', 'Built to keep momentum.'],
      body: 'Five features, each aimed at the reasons people fall off.',
      points: [
        { title: 'Progress tracking', text: 'Monitoring steps, with a daily goal and challenge.' },
        { title: 'Targeted workouts', text: 'Workouts for specific muscle groups.' },
        { title: 'Meal plans', text: 'Tailored to each user’s goals.' },
        { title: 'Daily schedules', text: 'For staying organised.' },
        { title: 'Streaks', text: 'To boost motivation.' },
      ],
    },
    {
      kind: 'priorities',
      label: 'Qualitative research',
      title: 'What *five people* told us.',
      intro: 'One-on-one interviews over chat and voice, with people aged 20 to 35 at mixed fitness levels: two athletes and three casual users.',
      items: [
        { title: 'Seamless progress', text: 'Users want a seamless way to stay updated on progress without overwhelming navigation.' },
        { title: 'Ready-to-go workouts', text: 'There’s a need for tailored, ready-to-go workout suggestions.' },
        { title: 'Visible progress', text: 'Motivation is strongly tied to visible progress and consistency indicators like streaks and daily rings.' },
        { title: 'Dynamic meals', text: 'Users prefer dynamic meal suggestions based on activity and fitness goals.' },
      ],
      tone: 'soft',
    },
    {
      kind: 'personas',
      label: 'User persona',
      title: 'Meet *Liam.*',
      personas: [
        {
          name: 'Liam Carter',
          meta: '28 · Marketing executive',
          background: 'Liam works full-time at a fast-paced tech startup. He loves hiking at weekends and hitting the gym, but his work often demands long hours at a desk. Over the past year he’s been losing consistency with fitness and meal planning. He wants to get back in shape, boost his energy and build healthier habits without it feeling like another task.',
          goals: ['Stay consistent with workouts and meals', 'Track progress easily, for workouts and meals', 'Fit fitness and meal planning into a busy schedule'],
          pains: ['Overwhelmed by complex meal planning', 'A lack of flexibility in fitness apps', 'Difficulty tracking both meals and workouts seamlessly'],
        },
      ],
      note: 'What motivates him: celebrating small wins, the flexibility to adjust workouts and meals to his preferences, and a simple, manageable routine.',
    },
    {
      kind: 'journey',
      label: 'A day with AthletiQ',
      title: 'From morning check-in *to tomorrow’s plan.*',
      body: 'The four main tabs, following Liam through a day.',
      tints: ['#E3EFF7', '#F6F4F0', '#E3EFF7', '#F6F4F0'],
      steps: [
        {
          eyebrow: 'Home',
          title: 'Organised, motivated and ready.',
          text: 'Liam opens AthletiQ every morning. The first thing he sees is his step ring, already glowing with yesterday’s achievement, and his streak count climbing: a daily reminder that consistency is paying off. Today’s goals are right there: more steps, calories to burn, one workout left. A glance at the meal tracker shows breakfast is done and lunch is next.',
          screens: [S.home],
        },
        {
          eyebrow: 'Workouts',
          title: 'Not sure what to do? AthletiQ is.',
          text: 'His favourite workouts sit at the top for one-tap access. Below, recommended workouts such as Full Body Workouts and Back & Shoulder exercises each show a time estimate, so they fit into a busy day. Without overthinking, he picks a session and starts.',
          screens: [S.workouts],
        },
        {
          eyebrow: 'Meal plan',
          title: 'Flexible, not forced.',
          text: 'His meals are laid out clearly, breakfast, lunch, dinner and snacks, based on his fitness goals. Not feeling today’s lunch? He taps Refresh and AthletiQ suggests a new healthy option. He can trust the plan, and still swap meals any time.',
          screens: [S.meal],
        },
        {
          eyebrow: 'Schedule',
          title: 'Accountable, day after day.',
          text: 'In the evening, the calendar shows his past activity, marking every day he stayed consistent. Today’s plan is mostly checked off. For the week ahead, he adds a new workout session and a meal-prep reminder.',
          screens: [S.schedule],
        },
      ],
    },
    {
      kind: 'gallery',
      label: 'Getting started',
      title: 'First steps *into the app.*',
      images: [S.splash, S.onboard1, S.onboard2, S.signin, S.home, S.workouts],
      caption: 'Splash, two onboarding screens, sign in, home and workouts.',
      layout: 'phones',
      tone: 'soft',
    },
    {
      kind: 'system',
      label: 'Typography and colour',
      title: 'Energetic, *and easy to read.*',
      body: 'A strong blue for progress and actions, a slate grey and a warm off-white. Poppins in semibold and regular, from H1 down to captions.',
      colours: [
        { name: 'Blue', hex: '#0B74B7', role: 'Primary: challenges, progress and actions' },
        { name: 'Slate', hex: '#57656E', role: 'Secondary text and detail' },
        { name: 'Off-white', hex: '#F6F4F0', role: 'Backgrounds' },
      ],
      type: { family: 'Poppins', stack: "'Poppins', sans-serif", text: 'Semibold and regular, across H1–H4, three title sizes, body and caption.' },
    },
    {
      kind: 'video',
      label: 'The product in motion',
      title: 'See AthletiQ *in use.*',
      body: 'A walkthrough of the prototype, from onboarding to a day’s workout, meals and schedule.',
      asset: 'ATHLETIQ_PROTOTYPE_VIDEO',
      still: desktop,
    },
  ],
  closing: {
    title: 'Consistency, *made simple.*',
    body: 'AthletiQ keeps workouts, meals, schedules and progress in one place, so staying on track feels less like a task.',
  },
}
