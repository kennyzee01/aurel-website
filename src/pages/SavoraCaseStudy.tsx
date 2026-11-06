import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { usePageMeta } from '../components/usePageMeta'
import { Caption, Img, Marker, Phone, Reveal, SectionLabel, wrap } from '../components/CaseStudyKit'
import { RelatedProjects } from '../components/RelatedProjects'
import { Footer } from '../sections/Footer'
import { Header } from '../sections/Header'
import { Words } from '../components/Motion'

/*
  Savora case study (Aurel Studio, project 01).
  Every screen, illustration, photograph and the film come from the Savora Figma exports and film
  (public/assets/savora). Copy describes the design; it makes no claims about research or results.
*/

const h2 = 'text-[clamp(2.5rem,5.8vw,5.75rem)] leading-[0.95] font-semibold tracking-[-0.04em] text-balance'
const body = 'text-[17px] leading-[1.65] text-sv-brown/80 md:text-[18px]'
const h3 = 'text-[22px] leading-[1.2] font-semibold tracking-[-0.015em] text-sv-brown md:text-[26px]'
const eyebrow = 'font-mono text-[11px] leading-none tracking-[0.18em] uppercase'

export function SavoraCaseStudy() {
  usePageMeta('Savora — Aurel Studio case study', 'Savora: a food-discovery and ordering app built around Meal Match. A product design case study by Aurel Studio.')

  return (
    <>
      <Header />
      <main className="text-sv-brown">
        <Hero />
        <Overview />
        <Problem />
        <Challenge />
        <MealMatch />
        <MatchReveal />
        <Ordering />
        <HomeExperience />
        <DesignLanguage />
        <InMotion />
        <Outcome />
        <Closing />
        <RelatedProjects division="studio" currentSlug="savora" />
      </main>
      <Footer subject="Project enquiry (via the Savora case study)" />
    </>
  )
}

/* 01 — Hero ---------------------------------------------------------------------------------- */

const META = [
  ['Project', 'Savora'],
  ['Studio', 'Aurel Studio'],
  ['Discipline', 'Product design, UI/UX'],
  ['Platform', 'Mobile app'],
]

function Hero() {
  const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
  return (
    <section id="top" aria-labelledby="sv-title" className="relative overflow-hidden bg-page" data-asset="SAVORA_HERO_MOCKUP">
      {/* The orange field runs to the right edge of the screen on desktop. */}
      <div aria-hidden className="cs-enter-wipe absolute inset-y-0 right-0 hidden w-[34%] bg-sv-orange lg:block" style={d(200)} />

      <div className={`${wrap} relative grid gap-y-10 pt-6 pb-20 md:pt-10 lg:min-h-[calc(100svh-90px)] lg:grid-cols-12 lg:gap-x-8 lg:pb-12`}>
        <div className="relative z-10 flex flex-col lg:col-span-7 lg:py-6">
          <p className={`hero-rise ${eyebrow} flex items-center gap-3 text-sv-brown/70`} style={d(0)}>
            <span className="whitespace-nowrap text-sv-brown">Aurel Studio</span>
            <span aria-hidden className="h-px w-8 shrink-0 bg-sv-brown/30" />
            <span className="whitespace-nowrap">Case study 01</span>
          </p>
          <h1 id="sv-title" className="mt-8 text-[clamp(3.6rem,min(11vw,15.5svh),8.25rem)] leading-[0.88] font-semibold tracking-[-0.05em] text-sv-brown md:mt-10">
            <Words start={80} step={60}>
              Too <span className="text-sv-orange">hungry</span>
              <br />
              to keep
              <br />
              scrolling.
            </Words>
          </h1>
          <div className="mt-8 grid max-w-[46rem] gap-4 md:mt-10 md:grid-cols-2 md:gap-10">
            <p className="text-[20px] leading-[1.3] font-medium tracking-[-0.01em] text-sv-brown md:text-[22px]">
              <Words start={420} step={30}>
                Meet Savora. A more personal way to discover what to eat.
              </Words>
            </p>
            <p className="text-[16px] leading-[1.6] text-sv-brown/75">
              <Words start={520} step={12}>
                Savora explores a simpler approach to food discovery, helping people find meals that match their mood, cravings, and appetite.
              </Words>
            </p>
          </div>
          <dl className="hero-rise mt-12 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-sv-brown/15 pt-5 sm:grid-cols-4 lg:mt-auto lg:max-w-[46rem]" style={d(850)}>
            {META.map(([k, v]) => (
              <div key={k}>
                <dt className="font-mono text-[10.5px] tracking-[0.16em] text-sv-brown/60 uppercase">{k}</dt>
                <dd className="mt-1.5 text-[14px] leading-[1.35] font-medium text-sv-brown">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative lg:col-span-5">
          <div aria-hidden className="cs-enter-wipe absolute inset-x-[-1rem] top-[16%] bottom-[-5rem] bg-sv-orange sm:inset-x-[-1.5rem] lg:hidden" style={d(200)} />
          <div className="relative mx-auto flex h-full w-full max-w-[480px] items-center justify-center py-4 lg:max-w-none lg:py-0">
            <div className="relative w-[62%] sm:w-[56%] lg:w-[min(74%,380px,calc((100svh-170px)/2.17))]">
              <div className="cs-enter-wipe absolute bottom-[6%] -right-[34%] w-[60%] lg:-right-[52%] lg:bottom-[10%] lg:w-[68%]" style={d(950)}>
                <Img name="photo-fries" widths={[380, 600]} width={600} height={760} alt="" sizes="(min-width: 1024px) 280px, 40vw" eager className="block h-auto w-full" />
              </div>
              <div className="cs-enter-rise relative" style={d(480)}>
                <Phone
                  name="results"
                  eager
                  asset="SAVORA_HERO_MOCKUP"
                  sizes="(min-width: 1024px) 400px, 60vw"
                  alt="Savora's Meal Match results screen: “We found your Meal Match” above a Spicy Chicken Burger card marked 90% match, with Order this and Rematch buttons."
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div aria-hidden className="cs-enter absolute right-6 bottom-8 hidden flex-col items-center gap-3 text-sv-brown lg:flex xl:right-10" style={d(1500)}>
        <span className="font-mono text-[10px] tracking-[0.3em] uppercase [writing-mode:vertical-rl]">Scroll</span>
        <span className="h-14 w-px bg-sv-brown/60" />
      </div>
    </section>
  )
}

/* 02 — Overview ------------------------------------------------------------------------------ */

const FACTS = [
  ['Project', 'Savora'],
  ['Studio', 'Aurel Studio'],
  ['Discipline', 'Product design, UI/UX'],
  ['Platform', 'Mobile app, designed on a 430 × 932 iPhone frame'],
  ['Scope', 'Meal Match, home, checkout, payment and order confirmation'],
  ['Deliverables', 'High-fidelity screens, Figma prototype, product film'],
]

function Overview() {
  return (
    <section aria-labelledby="sv-overview" className="bg-surface">
      <div className={`${wrap} grid gap-y-10 pt-24 pb-16 md:pt-32 lg:grid-cols-12 lg:gap-x-8 lg:pt-40 lg:pb-24`}>
        <Reveal className="lg:col-span-12">
          <SectionLabel n="01">Overview</SectionLabel>
        </Reveal>
        <div className="lg:col-span-7">
          <Reveal>
            <h2 id="sv-overview" className={`${h2} max-w-[14ch]`}>
              Making food discovery feel more personal.
            </h2>
          </Reveal>
          <Reveal as="p" delay={120} className={`${body} mt-8 max-w-[36rem]`}>
            Savora is a food-discovery and ordering app built around a familiar everyday question: what should I eat? The design explores how a short, preference-led journey can
            make finding a satisfying meal feel simpler and more engaging, then carries that choice all the way through to a placed order.
          </Reveal>
        </div>
        <Reveal as="dl" delay={200} className="self-end border-t border-sv-brown lg:col-span-4 lg:col-start-9">
          {FACTS.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-sv-brown/15 py-3.5">
              <dt className="pt-0.5 font-mono text-[10.5px] tracking-[0.16em] text-sv-brown/60 uppercase">{k}</dt>
              <dd className="text-[15px] leading-[1.45] text-sv-brown">{v}</dd>
            </div>
          ))}
        </Reveal>
      </div>

      <figure className={`${wrap} pb-24 md:pb-32 lg:pb-40`} data-asset="SAVORA_PROJECT_OVERVIEW">
        <div className="relative aspect-[4/5] overflow-hidden bg-sv-lavender sm:aspect-[4/3] lg:aspect-[16/10]">
          <Reveal className="absolute top-[7%] left-[6%] w-[46%] sm:w-[34%] lg:w-[28%]">
            <img src="/assets/savora/logo-800.webp" width={800} height={239} alt="Savora" loading="lazy" decoding="async" className="block h-auto w-full" />
            <p className="mt-3 text-[13px] text-sv-brown/70 sm:text-[15px] lg:mt-5 lg:text-[18px]">Find your next favourite meal.</p>
          </Reveal>
          <Reveal delay={250} className="absolute top-[44%] left-[6%] w-[36%] sm:top-[40%] sm:left-[10%] sm:w-[24%] lg:top-[36%] lg:left-[36%] lg:w-[16%]">
            <Phone name="loader" sizes="(min-width: 1024px) 220px, 36vw" alt="The Meal Match loading screen: the words Meal Match in large orange type above a loading bar and a checkerboard of food photos." />
          </Reveal>
          <Reveal delay={100} className="absolute top-[24%] right-[6%] w-[50%] sm:top-[12%] sm:right-[10%] sm:w-[34%] lg:top-[9%] lg:right-[9%] lg:w-[26%]">
            <Phone
              name="home"
              sizes="(min-width: 1024px) 340px, 50vw"
              alt="Savora's home screen: an orange header greeting the user with a Meal Match button, a promotional banner, food categories, Your Usual Spot restaurants and Ready in 15 mins meals."
            />
          </Reveal>
        </div>
        <Caption fig="01" className="mt-4">
          Home, and the Meal Match loader it leads to, shown at different scales.
        </Caption>
      </figure>
    </section>
  )
}

/* 03 — Problem ------------------------------------------------------------------------------- */

function Problem() {
  return (
    <section aria-labelledby="sv-problem" className="bg-sv-brown text-white">
      <div className={`${wrap} py-24 md:py-32 lg:py-40`}>
        <Reveal>
          <SectionLabel n="02" light>
            The problem
          </SectionLabel>
        </Reveal>
        <h2 id="sv-problem" className="mt-10 text-[clamp(3rem,8.6vw,9rem)] leading-[0.9] font-semibold tracking-[-0.05em] md:mt-14">
          <Reveal as="span" className="block">
            Too many choices.
          </Reveal>
          <Reveal as="span" delay={160} className="block text-sv-orange lg:pl-[14%]">
            Still nothing to eat.
          </Reveal>
        </h2>

        <div className="mt-14 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-4 lg:pt-8">
            <Reveal as="p" className="text-[18px] leading-[1.6] text-white/85 md:text-[20px]">
              Finding food is easy. Deciding what actually sounds good can be another story. Browsing endless menus and comparing options can turn a simple decision into a
              frustrating experience.
            </Reveal>
          </div>
          <figure className="lg:col-span-8" data-asset="SAVORA_PROBLEM_VISUAL">
            <div className="relative aspect-[4/5] sm:aspect-[3/2]">
              <Reveal variant="clip" className="absolute top-0 left-0 w-full sm:w-[70%]">
                <Img
                  name="scene-scrolling"
                  widths={[800, 1536]}
                  width={1536}
                  height={1024}
                  sizes="(min-width: 1024px) 560px, 100vw"
                  alt="A man on a sofa frowns at his phone while a stack of food listings, burgers, pizza, pasta and fried chicken, floats beside him."
                  className="block aspect-[3/2] h-auto w-full object-cover"
                />
              </Reveal>
              <Reveal variant="clip" delay={200} className="absolute top-[38%] right-0 w-[52%] sm:top-[6%] sm:w-[34%]">
                <Img
                  name="scene-fridge"
                  widths={[800, 1536]}
                  width={1536}
                  height={1024}
                  sizes="(min-width: 1024px) 280px, 52vw"
                  alt="The same man peering into an open fridge, unconvinced."
                  className="block aspect-[3/4] h-auto w-full object-cover object-[62%_50%]"
                />
              </Reveal>
              <Reveal variant="clip" delay={400} className="absolute bottom-0 left-[6%] w-[60%] sm:right-[16%] sm:left-auto sm:w-[42%]">
                <Img
                  name="scene-dilemma"
                  widths={[800, 1536]}
                  width={1536}
                  height={1024}
                  sizes="(min-width: 1024px) 340px, 60vw"
                  alt="Back on the sofa, head in hand, still looking at his phone."
                  className="block aspect-[4/3] h-auto w-full object-cover"
                />
              </Reveal>
            </div>
            <Caption fig="02" light className="mt-5">
              Stills from the Savora film: scrolling, checking the fridge, and still not deciding.
            </Caption>
          </figure>
        </div>

        <Reveal as="p" className="mt-20 max-w-[50rem] text-[clamp(1.5rem,2.6vw,2.5rem)] leading-[1.22] font-medium tracking-[-0.02em] lg:mt-32 lg:ml-[33.33%]">
          Savora explores a different starting point: <span className="text-sv-orange">understanding what someone feels like eating</span> before asking them to choose from a long
          list of meals.
        </Reveal>
      </div>
    </section>
  )
}

/* 04 — Challenge ----------------------------------------------------------------------------- */

const PRIORITIES = [
  ['Understand the craving', 'Help people express what they feel like eating without having to browse every available option.'],
  ['Make discovery engaging', 'Make the experience feel approachable and enjoyable from the first tap, rather than transactional.'],
  ['Make the next step clear', 'Move people from a meal they like to a placed order without unnecessary friction.'],
]

const DETAIL_NOTES = [
  { x: 50, y: 4, t: 'Three numbered steps stay in view, so the end is never far away.' },
  { x: 84, y: 31, t: 'A plain, conversational question takes the place of a menu.' },
  { x: 90, y: 78, t: 'Each option is a character, so a feeling is quick to recognise and pick.' },
]

function Challenge() {
  return (
    <section aria-labelledby="sv-challenge" className="bg-sv-cream">
      <div className={`${wrap} py-24 md:py-32 lg:py-40`}>
        <Reveal>
          <SectionLabel n="03">The design challenge</SectionLabel>
        </Reveal>
        <Reveal className="mt-10 md:mt-14">
          <h2 id="sv-challenge" className={`${h2} max-w-[17ch]`}>
            How might we make choosing a meal feel <span className="text-sv-orange">effortless?</span>
          </h2>
        </Reveal>

        <div className="mt-16 grid gap-16 lg:mt-24 lg:grid-cols-12 lg:gap-x-8">
          <figure className="lg:col-span-5" data-asset="SAVORA_CHALLENGE_DETAIL">
            <Reveal variant="clip" className="relative">
              <Img
                name="detail-mood"
                widths={[600, 1200]}
                width={1200}
                height={1079}
                sizes="(min-width: 1024px) 480px, 100vw"
                alt="Close-up of the mood step: a three-step progress bar, the question “How are you feeling?” and the first row of character cards: Happy, Tired and Stressed."
                className="block h-auto w-full"
              />
              {DETAIL_NOTES.map((m, i) => (
                <Marker key={i} n={'ABC'[i]} x={m.x} y={m.y} delay={500 + i * 150} />
              ))}
            </Reveal>
            <ol className="mt-6 space-y-3">
              {DETAIL_NOTES.map((m, i) => (
                <li key={i} className="flex gap-3 text-[14px] leading-[1.5] text-sv-brown/80">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-sv-brown text-[11px] font-semibold text-white">{'ABC'[i]}</span>
                  {m.t}
                </li>
              ))}
            </ol>
          </figure>

          <div className="lg:col-span-6 lg:col-start-7">
            <ol>
              {PRIORITIES.map(([t, d], i) => (
                <Reveal as="li" key={t} delay={i * 120} className="grid grid-cols-[4.5rem_1fr] gap-x-4 border-t border-sv-brown/20 py-8 md:grid-cols-[7rem_1fr] md:py-10">
                  <span aria-hidden className="font-display text-[44px] leading-[0.9] text-sv-orange md:text-[64px]">
                    0{i + 1}
                  </span>
                  <div>
                    <h3 className={h3}>
                      <span className="sr-only">Priority {i + 1}: </span>
                      {t}
                    </h3>
                    <p className={`${body} mt-3 max-w-[32rem]`}>{d}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
            <p className="border-t border-sv-brown/20 pt-5 text-[13px] leading-[1.5] text-sv-brown/60">
              These objectives come from the product concept. They are the yardstick for the design decisions that follow.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* 05 — Meal Match ---------------------------------------------------------------------------- */

type Step = {
  key: string
  title: string
  screen: string
  asset: string
  alt: string
  text: string
  options: string
  bg: string
  sel: { name: string; widths: number[]; w: number; h: number; alt: string }
}

const STEPS: Step[] = [
  {
    key: 'Mood',
    title: 'How are you feeling?',
    screen: 'mood',
    asset: 'SAVORA_MOOD_SELECTION',
    alt: 'The mood step: “How are you feeling?” with six character cards (Happy, Tired, Stressed, Lazy, Excited, Bougie), an optional text field, and Next and Prev buttons.',
    text: 'The first question is about how you feel, not what you want. Six expressive characters turn an abstract feeling into a quick, recognisable tap, and a free-text line underneath lets people describe a mood in their own words.',
    options: 'Happy, Tired, Stressed, Lazy, Excited, Bougie',
    bg: '#e8e2ed',
    sel: { name: 'sel-lazy', widths: [300, 363], w: 363, h: 384, alt: 'The Lazy card in its selected state: filled radio button and an orange label band.' },
  },
  {
    key: 'Time of day',
    title: 'What’s the vibe?',
    screen: 'time',
    asset: 'SAVORA_TIME_SELECTION',
    alt: 'The time step: “What time vibe is this?” with four illustrated cards (Breakfast, Lunch, Dinner, Late Night) and Next and Prev buttons.',
    text: 'Next comes the occasion. Each part of the day has its own character, so the moment is set with a single choice. Prev sits under Next on every step, so any answer can be changed.',
    options: 'Breakfast, Lunch, Dinner, Late Night',
    bg: '#efddd8',
    sel: { name: 'sel-latenight', widths: [300, 566], w: 566, h: 453, alt: 'The Late Night card in its selected state.' },
  },
  {
    key: 'Craving',
    title: 'What are you craving?',
    screen: 'craving',
    asset: 'SAVORA_CRAVING_SELECTION',
    alt: 'The craving step: “What are you craving?” with six food characters (Spicy, Sweet, Strong, Crunchy, Light, Fast) and Continue and Prev buttons.',
    text: 'Last, the craving itself. The options describe a quality of food rather than a dish, which keeps the choice quick even when someone doesn’t know exactly what they want. Continue leads straight to the match.',
    options: 'Spicy, Sweet, Strong, Crunchy, Light, Fast',
    bg: '#daeded',
    sel: { name: 'sel-spicy', widths: [300, 363], w: 363, h: 384, alt: 'The Spicy card in its selected state.' },
  },
]

/** The app's own three-step progress rail, filled to `step`. */
function Rail({ step }: { step: number }) {
  return (
    <div aria-hidden className="relative flex h-6 w-[200px] items-center justify-between">
      <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-card" />
      <span className="absolute top-1/2 left-0 h-[3px] -translate-y-1/2 rounded-full bg-sv-orange" style={{ width: `${step * 50}%` }} />
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`relative grid size-6 place-items-center rounded-full text-[11px] font-semibold ${i <= step ? 'bg-sv-orange text-white' : 'bg-[#fbd3c9] text-sv-brown'}`}
        >
          {i + 1}
        </span>
      ))}
    </div>
  )
}

function MealMatch() {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLLIElement | null)[]>([])

  // The section takes on the background colour of the step in the middle of the screen, as the app does.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step))
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <section aria-labelledby="sv-match-title" className="cs-bg overflow-hidden" style={{ backgroundColor: STEPS[active].bg }}>
      <div className={`${wrap} grid gap-y-10 pt-24 md:pt-32 lg:grid-cols-12 lg:gap-x-8 lg:pt-40`}>
        <div className="lg:col-span-8">
          <Reveal>
            <SectionLabel n="04">The core idea: Meal Match</SectionLabel>
          </Reveal>
          <Reveal className="mt-10 md:mt-14">
            <h2 id="sv-match-title" className="text-[clamp(3rem,6.6vw,7.5rem)] leading-[0.9] font-semibold tracking-[-0.05em]">
              Less scrolling.
              <br />
              <span className="text-sv-orange">More feeling.</span>
            </h2>
          </Reveal>
        </div>
        <Reveal as="p" delay={150} className={`${body} lg:col-span-4 lg:col-start-9 lg:self-end`}>
          Meal Match gives food discovery a more personal starting point. Instead of beginning with a long menu, people move through a short guided experience shaped by how they
          feel, the time of day, and what they are craving.
        </Reveal>
      </div>

      <ol className={`${wrap} pt-12 pb-20 md:pb-28 lg:pt-16 lg:pb-32`}>
        {STEPS.map((s, i) => {
          const flip = i === 1
          const phoneW = ['lg:w-[min(400px,calc((100svh-100px)/2.17))]', 'lg:w-[min(350px,calc((100svh-140px)/2.17))]', 'lg:w-[min(380px,calc((100svh-110px)/2.17))]'][i]
          const selPos = ['-left-[14%] bottom-[16%] -rotate-6 w-[38%]', '-right-[30%] top-[46%] rotate-[5deg] w-[50%] lg:-right-[46%]', '-left-[16%] top-[30%] -rotate-[5deg] w-[36%]'][i]
          return (
            <li
              key={s.key}
              ref={(el) => {
                refs.current[i] = el
              }}
              data-step={i}
              className="grid items-center gap-y-12 py-14 md:py-20 lg:min-h-[88svh] lg:grid-cols-12 lg:gap-x-8"
            >
              <Reveal className={`lg:col-span-5 ${flip ? 'lg:order-2 lg:col-start-8' : ''}`}>
                <div className="flex items-center gap-5">
                  <Rail step={i} />
                  <span className={`${eyebrow} text-sv-brown/70`}>
                    Step 0{i + 1} — {s.key}
                  </span>
                </div>
                <h3 className="mt-8 text-[clamp(2.25rem,4.4vw,4rem)] leading-[0.98] font-semibold tracking-[-0.04em]">{s.title}</h3>
                <p className={`${body} mt-6 max-w-[30rem]`}>{s.text}</p>
                <p className="mt-6 border-t border-sv-brown/20 pt-4 text-[14px] leading-[1.5] text-sv-brown/70">
                  <span className={`${eyebrow} mr-3 text-[10px] text-sv-brown`}>Options</span>
                  {s.options}
                </p>
              </Reveal>

              <figure className={`relative mx-auto w-[min(72vw,340px)] ${phoneW} ${flip ? 'lg:order-1 lg:col-span-5 lg:col-start-2' : 'lg:col-span-5 lg:col-start-7'}`} data-asset={s.asset}>
                <Reveal delay={120}>
                  <Phone name={s.screen} alt={s.alt} sizes="(min-width: 1024px) 400px, 72vw" />
                </Reveal>
                <Reveal variant="pop" delay={520} className={`absolute ${selPos}`}>
                  <Img name={s.sel.name} widths={s.sel.widths} width={s.sel.w} height={s.sel.h} sizes="200px" alt={s.sel.alt} className="block h-auto w-full rounded-[10px] shadow-[0_24px_40px_-18px_rgba(47,13,6,0.45)]" />
                </Reveal>
                <figcaption className="sr-only">
                  Step {i + 1} of 3, with the selected state of one option shown alongside.
                </figcaption>
              </figure>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/* 06 — Match reveal -------------------------------------------------------------------------- */

const MATCH_NOTES = [
  { x: 88, y: 14, t: 'The announcement', d: '“We found your Meal Match” answers in the same friendly voice as the questions.' },
  { x: 68, y: 33, t: 'Five suggestions', d: '“1/5” shows this is the first of five cards, so a near miss is one swipe away.' },
  { x: 33, y: 70, t: 'Match indicator', d: 'A badge signals fit at a glance. It’s an interface cue for the concept, not a measured score.' },
  { x: 50, y: 94, t: 'Order this or Rematch', d: 'One clear next step, plus an easy way to ask again without starting over.' },
]

const MATCHES = [
  'Spicy Chicken Burger, 90% match',
  'Loaded Shawarma, 95% match',
  'Peppered Chicken & Fries, 87% match',
  'BBQ Pizza Slice, 92% match',
  'Hot Wings Combo, 85% match',
]

function MatchReveal() {
  return (
    <section aria-labelledby="sv-reveal" className="overflow-hidden bg-sv-lilac">
      <div className={`${wrap} py-24 md:py-32 lg:py-40`}>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-7">
            <Reveal>
              <SectionLabel n="05">The match</SectionLabel>
            </Reveal>
            <Reveal className="mt-10 md:mt-14">
              <h2 id="sv-reveal" className={`${h2} max-w-[13ch]`}>
                Your cravings, translated into a meal.
              </h2>
            </Reveal>
          </div>
          <Reveal as="p" delay={150} className={`${body} lg:col-span-4 lg:col-start-9 lg:self-end`}>
            Once the three questions are answered, Savora presents a personalised meal suggestion, designed to make the next decision feel easier.
          </Reveal>
        </div>

        <figure className="relative mt-16 lg:mt-24" data-asset="SAVORA_MATCH_REVEAL">
          <div className="relative flex justify-center">
            <Reveal variant="clip" delay={450} className="absolute top-[14%] left-[-6%] w-[44%] sm:left-[4%] sm:w-[30%] lg:left-[6%] lg:w-[26%]">
              <Img name="photo-burger" widths={[380, 600]} width={600} height={760} alt="" sizes="(min-width: 1024px) 340px, 44vw" className="block h-auto w-full" />
            </Reveal>

            <div aria-hidden className="absolute top-[10%] right-[4%] hidden w-[26%] md:block lg:right-[8%] lg:w-[22%]">
              {[2, 3, 4, 5].map((n, i) => (
                <Reveal
                  key={n}
                  delay={600 + i * 110}
                  className={i === 0 ? 'relative' : 'absolute inset-x-0 top-0'}
                  style={{ transform: `translate(${i * 16}%, ${i * 7}%) rotate(${i * 3}deg)`, zIndex: 4 - i }}
                >
                  <Img name={`match-${n}`} widths={[364, 728]} width={728} height={976} alt="" sizes="(min-width: 1024px) 260px, 26vw" className="block h-auto w-full rounded-[14px] shadow-[0_20px_40px_-24px_rgba(47,13,6,0.5)]" />
                </Reveal>
              ))}
            </div>

            <Reveal delay={150} className="relative z-10 w-[min(76vw,400px,calc((100svh-90px)/2.17))]">
              <Phone name="results" sizes="(min-width: 1024px) 420px, 76vw" alt="The Meal Match results screen with a Spicy Chicken Burger card, a 90% match badge, the line “Bold heat, quick satisfaction”, and Order this and Rematch buttons.">
                {MATCH_NOTES.map((m, i) => (
                  <Marker key={i} n={i + 1} x={m.x} y={m.y} delay={900 + i * 120} />
                ))}
              </Phone>
            </Reveal>
          </div>
          <Caption fig="03" className="mx-auto mt-8 max-w-[44rem] justify-center">
            The results screen, with the photograph from its first card and, behind, the other four cards in the results carousel.
          </Caption>
        </figure>

        <ol className="mt-16 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {MATCH_NOTES.map((m, i) => (
            <Reveal as="li" key={m.t} delay={i * 90} className="border-t border-sv-brown/25 pt-5">
              <p className="flex items-center gap-3">
                <span className="grid size-6 place-items-center rounded-full bg-sv-brown text-[11px] font-semibold text-white">{i + 1}</span>
                <span className="text-[17px] font-semibold tracking-[-0.01em]">{m.t}</span>
              </p>
              <p className="mt-3 text-[15px] leading-[1.55] text-sv-brown/80">{m.d}</p>
            </Reveal>
          ))}
        </ol>

        <div className="mt-20 md:hidden">
          <p className={`${eyebrow} text-sv-brown/70`}>All five matches</p>
          <ul className="no-scrollbar -mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6" aria-label="The five Meal Match cards">
            {MATCHES.map((alt, i) => (
              <li key={alt} className="w-[58%] shrink-0 snap-start">
                <Img name={`match-${i + 1}`} widths={[364, 728]} width={728} height={976} alt={alt} sizes="58vw" className="block h-auto w-full rounded-[14px]" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/* 07 — Ordering ------------------------------------------------------------------------------ */

const STAGES = [
  {
    title: 'Checkout',
    asset: 'SAVORA_CHECKOUT',
    text: 'One screen holds the whole decision: the item with its photo, price and a quantity stepper, then the subtotal, taxes and fees, delivery fee and total, with Checkout as the single action at the bottom.',
  },
  {
    title: 'Payment',
    asset: 'SAVORA_PAYMENT',
    text: 'Choosing how to pay gets its own screen, separate from the order. Wallet and Card sit as two clear options, the selected one outlined, with card details below and Proceed where the thumb already is.',
  },
  {
    title: 'Confirmation',
    asset: 'SAVORA_ORDER_CONFIRMATION',
    text: 'A processing message appears over the dimmed form, so it’s clear something is happening. Then “Payment Successful” confirms the order is placed, with Track order first and Continue shopping second.',
  },
]

function Ordering() {
  return (
    <section aria-labelledby="sv-order" className="bg-sv-cream">
      <div className={`${wrap} py-24 md:py-32 lg:py-40`}>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-7">
            <Reveal>
              <SectionLabel n="06">From discovery to ordering</SectionLabel>
            </Reveal>
            <Reveal className="mt-10 md:mt-14">
              <h2 id="sv-order" className={`${h2} max-w-[15ch]`}>
                From the first craving to the final confirmation.
              </h2>
            </Reveal>
          </div>
          <Reveal as="p" delay={150} className={`${body} lg:col-span-4 lg:col-start-9 lg:self-end`}>
            Discovering the right meal is only part of the experience. Savora also designs the steps needed to review an order, choose a payment method, and confirm that the order
            has been placed.
          </Reveal>
        </div>

        <ol className="mt-16 grid gap-y-20 lg:mt-24 lg:grid-cols-3 lg:gap-x-10">
          {STAGES.map((s, i) => (
            <li key={s.title} className={['', 'lg:pt-16', 'lg:pt-32'][i]} data-asset={s.asset}>
              <Reveal delay={i * 140} className="flex items-center gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sv-orange text-[14px] font-semibold text-white">{i + 1}</span>
                <span className="h-px flex-1 bg-sv-brown/25" />
                <span className={`${eyebrow} text-sv-brown/70`}>Stage 0{i + 1}</span>
              </Reveal>
              <Reveal delay={i * 140 + 100} className="mx-auto mt-10 w-[min(72vw,320px)] lg:w-full">
                {i < 2 ? (
                  <Phone
                    name={i === 0 ? 'checkout' : 'payment'}
                    sizes="(min-width: 1024px) 300px, 72vw"
                    className="mx-auto w-full lg:w-[82%]"
                    alt={
                      i === 0
                        ? 'The checkout screen: a Hot Wings Combo at $25.00 with a quantity stepper, then subtotal $25.00, taxes and fees $2.00, delivery fee $5.00, total $32.00, and a Checkout button.'
                        : 'The payment methods screen: Wallet and Card options with Card selected, card number, expiry and CVC fields, and a Proceed button.'
                    }
                  />
                ) : (
                  <div className="grid">
                    <Phone
                      name="processing"
                      sizes="(min-width: 1024px) 240px, 56vw"
                      className="col-start-1 row-start-1 w-[74%] justify-self-start opacity-90"
                      alt="The processing state: the payment form is blurred behind a card reading “Processing your payment…”."
                    />
                    <Phone
                      name="success"
                      sizes="(min-width: 1024px) 240px, 56vw"
                      className="col-start-1 row-start-1 mt-[26%] w-[74%] justify-self-end"
                      alt="The confirmation state: “Payment Successful. Your order has been placed”, with Track order and Continue shopping buttons."
                    />
                  </div>
                )}
              </Reveal>
              <Reveal delay={i * 140 + 200} className="mt-10">
                <h3 className={h3}>{s.title}</h3>
                <p className={`${body} mt-3`}>{s.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* 08 — Home ---------------------------------------------------------------------------------- */

const HOME_MARKS = [
  { x: 8, y: 5.6, t: 'Personal greeting', d: '“Hey David, hungry? We’ve got you” opens on a person, not a catalogue.' },
  { x: 72, y: 5.6, t: 'Meal Match entry', d: 'The guided flow sits in the header, one tap away.' },
  { x: 5, y: 11.6, t: 'Promotional banner', d: 'A rotating banner for timely ideas, like “Craving something cheesy tonight?”.' },
  { x: 5, y: 20, t: 'Categories', d: 'Quick Lunch, Study snacks and Healthy choices: occasions rather than cuisines.' },
  { x: 5, y: 30.5, t: 'Your Usual Spot', d: 'Familiar restaurants with cuisine, rating and reviews, for when habit wins.' },
  { x: 5, y: 45.5, t: 'Ready in 15 mins', d: 'Quick meals with open or closed status and a favourite control on every card.' },
  { x: 5, y: 62, t: 'Comfort Food Picks', d: 'Large photographs for slower browsing, each with price, availability and a favourite.' },
  { x: 5, y: 96.5, t: 'Bottom navigation', d: 'Home, Search, Order and Profile keep the rest of the app in reach.' },
]

function HomeExperience() {
  return (
    <section aria-labelledby="sv-home" className="bg-surface">
      <div className={`${wrap} grid gap-y-14 py-24 md:py-32 lg:grid-cols-12 lg:gap-x-8 lg:py-40`}>
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <Reveal>
            <SectionLabel n="07">The home experience</SectionLabel>
          </Reveal>
          <Reveal className="mt-10 md:mt-14">
            <h2 id="sv-home" className={`${h2} max-w-[13ch] text-[clamp(2.5rem,5vw,4.75rem)]`}>
              An entire food experience, in one place.
            </h2>
          </Reveal>
          <Reveal as="p" delay={120} className={`${body} mt-8 max-w-[34rem]`}>
            Meal Match is one part of Savora. The home screen also brings together restaurant discovery, familiar favourites, quick meal options and comfort-food recommendations,
            each a different way in, ordered from the most personal to the most open-ended.
          </Reveal>
          <ol className="mt-10 grid gap-x-6 sm:grid-cols-2">
            {HOME_MARKS.map((m, i) => (
              <li key={m.t} className="border-t border-sv-brown/15 py-3.5">
                <p className="flex items-center gap-2.5 text-[15px] font-semibold">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-sv-brown text-[11px] text-white">{i + 1}</span>
                  {m.t}
                </p>
                <p className="mt-1.5 text-[14px] leading-[1.5] text-sv-brown/75">{m.d}</p>
              </li>
            ))}
          </ol>
        </div>

        <figure className="lg:col-span-6 lg:col-start-7" data-asset="SAVORA_HOME_EXPERIENCE">
          <div className="relative">
            <Reveal className="relative mx-auto w-[min(86vw,360px)] lg:mx-0 lg:w-[46%]">
              <div className="overflow-hidden rounded-[28px] shadow-[0_50px_90px_-50px_rgba(47,13,6,0.55)] ring-1 ring-sv-brown/10">
                <Img
                  name="home-full"
                  widths={[430, 860]}
                  width={430}
                  height={1547}
                  sizes="(min-width: 1024px) 360px, 86vw"
                  alt="The full length of Savora's home screen, from the orange header with greeting and Meal Match button, through the banner, categories, Your Usual Spot, Ready in 15 mins and Comfort Food Picks, to the bottom navigation."
                  className="block h-auto w-full"
                />
              </div>
              {HOME_MARKS.map((m, i) => (
                <Marker key={m.t} n={i + 1} x={m.x} y={m.y} delay={300 + i * 80} />
              ))}
            </Reveal>

            <div className="mt-10 grid gap-6 lg:absolute lg:inset-y-0 lg:right-0 lg:z-20 lg:mt-0 lg:block lg:w-[64%]">
              <Reveal delay={200} className="lg:absolute lg:top-[27%] lg:right-0 lg:w-full">
                <Img
                  name="home-usual"
                  widths={[600, 1200]}
                  width={1200}
                  height={540}
                  sizes="(min-width: 1024px) 420px, 90vw"
                  alt="Detail: Your Usual Spot, with restaurant cards for Domino's Pizza and Taco Bell showing cuisine, rating and review count."
                  className="block h-auto w-full shadow-[0_30px_60px_-30px_rgba(47,13,6,0.45)] ring-1 ring-sv-brown/10"
                />
              </Reveal>
              <Reveal delay={320} className="lg:absolute lg:top-[47%] lg:right-0 lg:w-full">
                <Img
                  name="home-ready"
                  widths={[600, 1200]}
                  width={1200}
                  height={549}
                  sizes="(min-width: 1024px) 420px, 90vw"
                  alt="Detail: Ready in 15 mins, with Burgers from RT Foods marked Open and Indomie noodles marked Closed, each with a favourite heart."
                  className="block h-auto w-full shadow-[0_30px_60px_-30px_rgba(47,13,6,0.45)] ring-1 ring-sv-brown/10"
                />
              </Reveal>
            </div>
          </div>
          <Caption fig="04" className="mt-8">
            The home screen at full length, with Your Usual Spot and Ready in 15 mins enlarged over the rows they come from.
          </Caption>
        </figure>
      </div>
    </section>
  )
}

/* 09 — Visual language ----------------------------------------------------------------------- */

const SWATCHES = [
  { name: 'Savora Orange', hex: '#ED401F', role: 'Actions, header, emphasis', cls: 'bg-sv-orange text-sv-brown ring-1 ring-inset ring-white/70', grow: 'lg:flex-[1.7]' },
  { name: 'Deep Brown', hex: '#2F0D06', role: 'Headings and text', cls: 'bg-sv-brown text-white', grow: 'lg:flex-[1.2]' },
  { name: 'Lavender', hex: '#E8E2ED', role: 'Mood step', cls: 'bg-sv-lavender text-sv-brown', grow: 'lg:flex-1' },
  { name: 'Blush', hex: '#EFDDD8', role: 'Time step', cls: 'bg-sv-blush text-sv-brown', grow: 'lg:flex-1' },
  { name: 'Aqua', hex: '#DAEDED', role: 'Craving step', cls: 'bg-sv-aqua text-sv-brown', grow: 'lg:flex-1' },
  { name: 'Lilac', hex: '#E5D0F8', role: 'Match results', cls: 'bg-sv-lilac text-sv-brown', grow: 'lg:flex-1' },
  { name: 'Off-white', hex: '#F8F7F7', role: 'Checkout and payment', cls: 'bg-sv-cream text-sv-brown', grow: 'lg:flex-1' },
]

const COMPONENTS = [
  { name: 'comp-progress', widths: [600, 1200], w: 1200, h: 129, label: 'Progress indicator', alt: 'The three-step progress indicator, on step one.', cls: 'lg:col-span-7' },
  { name: 'comp-buttons', widths: [600, 770], w: 770, h: 380, label: 'Primary and secondary buttons', alt: 'An orange Next button above a pale Prev button.', cls: 'lg:col-span-4 lg:col-start-9' },
  { name: 'comp-payment', widths: [600, 1200], w: 1200, h: 932, label: 'Payment selection', alt: 'Wallet and Card payment options with Card selected, above card number, expiry and CVC fields.', cls: 'lg:col-span-4' },
  { name: 'comp-confirm', widths: [600, 1110], w: 1110, h: 1070, label: 'Confirmation actions', alt: 'The Payment Successful dialog with Track order and Continue shopping buttons.', cls: 'lg:col-span-4' },
  { name: 'home-categories', widths: [600, 1200], w: 1200, h: 316, label: 'Category cards', alt: 'Category cards for Quick Lunch, Study snacks and Healthy choices.', cls: 'lg:col-span-4 lg:self-end' },
]

function DesignLanguage() {
  return (
    <section aria-labelledby="sv-system">
      <div className="bg-sv-orange">
        <div className={`${wrap} py-24 md:py-32 lg:py-40`}>
          <Reveal>
            <SectionLabel n="08">Visual identity and design system</SectionLabel>
          </Reveal>
          <Reveal className="mt-10 md:mt-14">
            <h2 id="sv-system" className="max-w-[12ch] text-[clamp(3rem,8vw,8rem)] leading-[0.9] font-semibold tracking-[-0.05em] text-white">
              Built to feel as good as it looks.
            </h2>
          </Reveal>
          <Reveal as="p" delay={150} className="mt-10 max-w-[36rem] text-[18px] leading-[1.6] text-sv-brown md:text-[20px] lg:ml-[50%]">
            Savora combines a vibrant colour palette, expressive illustrations, approachable typography, food photography and familiar interaction patterns, so the experience
            feels lively without losing clarity.
          </Reveal>

          <div className="mt-20 lg:mt-28">
            <h3 className={`${eyebrow} text-sv-brown`}>A — Colour</h3>
            <ul className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:flex lg:h-[400px]">
              {SWATCHES.map((s, i) => (
                <Reveal as="li" key={s.hex} delay={i * 70} className={`flex min-h-[170px] flex-col justify-between p-4 ${s.cls} ${s.grow} ${i === 0 ? 'col-span-2 sm:col-span-3' : ''}`}>
                  <span className="text-[15px] leading-[1.2] font-semibold">{s.name}</span>
                  <span>
                    <span className="block font-mono text-[12px] tracking-[0.06em]">{s.hex}</span>
                    <span className="mt-1 block text-[13px] leading-[1.35] opacity-80">{s.role}</span>
                  </span>
                </Reveal>
              ))}
            </ul>
            <p className="mt-4 text-[13px] leading-[1.5] text-sv-brown">
              Values are sampled from the exported screens, so they are close readings of the designed colours rather than formal brand specifications.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-sv-cream">
        <div className={`${wrap} grid gap-y-24 py-24 md:py-32 lg:grid-cols-12 lg:gap-x-8 lg:py-40`}>
          <div className="lg:col-span-6">
            <h3 className={`${eyebrow} text-sv-brown`}>B — Typography</h3>
            <p className={`${body} mt-5 max-w-[30rem]`}>
              One rounded, geometric sans carries the product. Questions are set heavy and conversational, so each step reads like someone talking to you; supporting lines step
              back to a lighter, regular weight.
            </p>
            <figure className="mt-10">
              <Reveal variant="clip">
                <Img name="type-display" widths={[600, 1060]} width={1060} height={370} sizes="(min-width: 1024px) 600px, 100vw" alt="The heading “How are you feeling?” as set on the mood screen." className="block h-auto w-full" />
              </Reveal>
              <Reveal variant="clip" delay={150} className="mt-3 w-[78%]">
                <Img name="type-body" widths={[600, 1060]} width={1060} height={110} sizes="(min-width: 1024px) 460px, 78vw" alt="The supporting line “Picked based on your mood and cravings” from the results screen." className="block h-auto w-full" />
              </Reveal>
              <Caption fig="05" className="mt-4">
                Display and body text, cropped from the mood and results screens.
              </Caption>
            </figure>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <h3 className={`${eyebrow} text-sv-brown`}>C — Illustrations</h3>
            <p className={`${body} mt-5 max-w-[30rem]`}>
              Moods, moments and cravings are drawn as characters: a chilli that’s visibly too hot, a dozing face, a starry night. They make each option quick to read and give the
              guided flow its warmth. Selected cards switch to a solid orange band.
            </p>
            <figure className="relative mt-10 pb-[14%]">
              <Reveal variant="clip">
                <Img name="illus-craving" widths={[600, 1200]} width={1200} height={853} sizes="(min-width: 1024px) 500px, 100vw" alt="The six craving characters: Spicy, Sweet, Strong, Crunchy, Light and Fast." className="block h-auto w-full" />
              </Reveal>
              <Reveal variant="pop" delay={300} className="absolute bottom-0 left-[6%] w-[30%] -rotate-6">
                <Img name="sel-spicy" widths={[300, 363]} width={363} height={384} sizes="160px" alt="The Spicy card, selected." className="block h-auto w-full rounded-[10px] shadow-[0_20px_36px_-16px_rgba(47,13,6,0.5)]" />
              </Reveal>
              <Reveal variant="pop" delay={420} className="absolute right-[4%] bottom-[2%] w-[30%] rotate-[5deg]">
                <Img name="sel-lazy" widths={[300, 363]} width={363} height={384} sizes="160px" alt="The Lazy card, selected." className="block h-auto w-full rounded-[10px] shadow-[0_20px_36px_-16px_rgba(47,13,6,0.5)]" />
              </Reveal>
              <figcaption className="sr-only">The craving characters, with two cards shown in their selected state.</figcaption>
            </figure>
          </div>

          <div className="lg:col-span-12">
            <div className="grid gap-6 lg:grid-cols-12 lg:gap-x-8">
              <h3 className={`${eyebrow} text-sv-brown lg:col-span-3`}>D — Components</h3>
              <p className={`${body} max-w-[40rem] lg:col-span-7 lg:col-start-5`}>
                A small set of parts does most of the work: soft white option cards, a single orange primary button with a quiet secondary beneath it, outlined selection states, and
                photo-led cards with ratings and a favourite heart.
              </p>
            </div>
            <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-12 lg:items-start">
              {COMPONENTS.map((c, i) => (
                <Reveal as="figure" key={c.name} delay={(i % 3) * 100} className={`${c.cls} ${i === 0 ? 'sm:col-span-2' : ''}`}>
                  <Img name={c.name} widths={c.widths} width={c.w} height={c.h} sizes="(min-width: 1024px) 560px, 100vw" alt={c.alt} className="block h-auto w-full ring-1 ring-sv-brown/10" />
                  <figcaption className={`${eyebrow} mt-3 text-[10px] text-sv-brown/70`}>{c.label}</figcaption>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="grid gap-10 lg:col-span-12 lg:grid-cols-12 lg:gap-x-8">
            <div className="lg:col-span-4">
              <h3 className={`${eyebrow} text-sv-brown`}>E — Photography</h3>
              <p className={`${body} mt-5`}>
                Photography does the appetite work. Dishes are shot close and warm, cropped so the food fills the frame, and the largest images sit where a choice is being made: the
                match card, the comfort picks, the quick meals.
              </p>
            </div>
            <div className="grid grid-cols-[5fr_7fr] items-end gap-4 sm:gap-6 lg:col-span-8">
              <Reveal variant="clip">
                <Img name="photo-burger" widths={[380, 600]} width={600} height={760} alt="Close-up of a spicy chicken burger, the photograph used on the first Meal Match card." sizes="(min-width: 1024px) 320px, 40vw" className="block h-auto w-full" />
              </Reveal>
              <Reveal variant="clip" delay={150} className="pb-[8%]">
                <Img name="match-5" widths={[364, 728]} width={728} height={976} alt="The Hot Wings Combo Meal Match card: glazed wings filling the frame, with an 85% match badge." sizes="(min-width: 1024px) 420px, 55vw" className="ml-auto block h-auto w-[78%] rounded-[14px]" />
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* 10 — In motion ----------------------------------------------------------------------------- */

function InMotion() {
  const video = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const start = () => {
    setStarted(true)
    void video.current?.play()
  }
  return (
    <section aria-labelledby="sv-motion" className="bg-sv-brown text-white" data-asset="SAVORA_PROTOTYPE_VIDEO">
      <div className={`${wrap} py-24 md:py-32 lg:py-40`}>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-7">
            <Reveal>
              <SectionLabel n="09" light>
                The product in motion
              </SectionLabel>
            </Reveal>
            <Reveal className="mt-10 md:mt-14">
              <h2 id="sv-motion" className={`${h2} max-w-[14ch]`}>
                See the experience come together.
              </h2>
            </Reveal>
          </div>
          <Reveal as="p" delay={150} className="text-[17px] leading-[1.65] text-white/80 md:text-[18px] lg:col-span-4 lg:col-start-9 lg:self-end">
            From expressing a craving to discovering a meal, the experience is designed around a short, guided journey.
          </Reveal>
        </div>

        <Reveal as="figure" delay={100} className="mt-14 lg:mt-20">
          <div className="relative aspect-video overflow-hidden bg-black">
            <video
              ref={video}
              className="absolute inset-0 size-full"
              poster="/assets/savora/poster.jpg"
              preload="none"
              playsInline
              controls={started}
              onPlay={() => setStarted(true)}
              aria-label="Savora film, 53 seconds, with voice-over"
            >
              <source src="/assets/savora/savora-film-720.mp4" type="video/mp4" />
            </video>
            {!started && (
              <button
                type="button"
                onClick={start}
                className="group absolute inset-0 flex cursor-pointer items-end justify-start bg-gradient-to-t from-black/55 via-transparent to-transparent p-5 focus-visible:outline-none sm:p-8"
              >
                <span className="flex items-center gap-4 rounded-full bg-white py-2 pr-6 pl-2 text-sv-brown transition-transform duration-200 group-hover:-translate-y-0.5 group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-white">
                  <span aria-hidden className="grid size-11 place-items-center rounded-full bg-sv-orange">
                    <svg viewBox="0 0 24 24" className="ml-0.5 size-4 fill-white">
                      <path d="M7 4.5v15l13-7.5z" />
                    </svg>
                  </span>
                  <span className="text-[15px] font-semibold">Play the film</span>
                  <span className="font-mono text-[12px] text-sv-brown/60">0:53</span>
                </span>
              </button>
            )}
          </div>
          <Caption fig="06" light className="mt-5">
            The Savora film, with voice-over. It is built from the exported Figma screens and follows the prototype’s flow: Meal Match, mood, time and craving, the match, then
            checkout through to confirmation.
          </Caption>
        </Reveal>
      </div>
    </section>
  )
}

/* 11 — Outcome ------------------------------------------------------------------------------- */

const OUTCOMES = [
  ['A guided discovery experience', 'The Meal Match flow gives people a structured starting point for expressing what they want: three short questions, then a suggestion.'],
  ['A distinctive visual personality', 'Expressive illustrations, vibrant colour and generous food photography give Savora a character people can recognise.'],
  ['A connected ordering journey', 'The design extends from discovery into checkout, payment selection and order confirmation, so the idea holds up end to end.'],
]

const QUESTIONS = [
  'Do people understand what Meal Match is before they start?',
  'Do the three guided questions help them find a meal that suits them?',
  'Do the suggestions feel relevant to the answers they gave?',
  'Can people complete checkout and payment without confusion?',
  'Does the interface hold up across different screen sizes?',
]

function Outcome() {
  return (
    <section aria-labelledby="sv-outcome" className="bg-surface">
      <div className={`${wrap} py-24 md:py-32 lg:py-40`}>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-8">
            <Reveal>
              <SectionLabel n="10">Outcome and reflection</SectionLabel>
            </Reveal>
            <Reveal className="mt-10 md:mt-14">
              <h2 id="sv-outcome" className={`${h2} max-w-[15ch]`}>
                A more thoughtful way to choose what to eat.
              </h2>
            </Reveal>
          </div>
          <Reveal as="p" delay={150} className={`${body} lg:col-span-4 lg:self-end`}>
            Savora explores how food discovery can begin with a person’s mood and cravings rather than an endless list of options. By connecting a guided discovery flow with an
            ordering experience, it brings personality and structure to a familiar everyday decision.
          </Reveal>
        </div>

        <figure className="relative mt-16 lg:mt-24" data-asset="SAVORA_OUTCOME_VISUAL">
          <Reveal variant="clip" className="w-full lg:w-[82%]">
            <Img
              name="brand-hero"
              widths={[900, 1672]}
              width={1672}
              height={941}
              sizes="(min-width: 1024px) 1000px, 100vw"
              alt="Savora brand artwork: the Savora logo and the line “Find your next favourite meal”, surrounded by pasta, a burger, rice and a salad."
              className="block h-auto w-full"
            />
          </Reveal>
          <Reveal delay={300} className="absolute right-0 -bottom-[10%] w-[30%] rotate-[4deg] sm:w-[22%] lg:right-[4%] lg:w-[19%]">
            <Img name="match-1" widths={[364, 728]} width={728} height={976} alt="The Spicy Chicken Burger Meal Match card, 90% match." sizes="(min-width: 1024px) 260px, 30vw" className="block h-auto w-full rounded-[14px] shadow-[0_40px_60px_-30px_rgba(47,13,6,0.55)]" />
          </Reveal>
          <Caption fig="07" className="mt-6 max-w-[70%] lg:max-w-none">
            Savora’s brand artwork, with the first Meal Match card.
          </Caption>
        </figure>

        <ol className="mt-24 lg:mt-32">
          {OUTCOMES.map(([t, d], i) => (
            <Reveal as="li" key={t} delay={i * 100} className="grid gap-x-8 gap-y-3 border-t border-sv-brown/20 py-8 md:grid-cols-12 md:py-10">
              <span aria-hidden className="font-display text-[40px] leading-none text-sv-orange md:col-span-2 md:text-[56px]">
                0{i + 1}
              </span>
              <h3 className={`${h3} md:col-span-5`}>
                <span className="sr-only">Outcome {i + 1}: </span>
                {t}
              </h3>
              <p className={`${body} md:col-span-5`}>{d}</p>
            </Reveal>
          ))}
        </ol>
        <p className="border-t border-sv-brown/20 pt-5 text-[13px] leading-[1.5] text-sv-brown/60">
          These are design outcomes visible in the work itself, not measures of commercial performance.
        </p>

        <Reveal className="mt-20 grid gap-10 bg-sv-blush p-6 sm:p-10 lg:mt-28 lg:grid-cols-12 lg:gap-x-8 lg:p-16">
          <div className="lg:col-span-5">
            <p className={`${eyebrow} text-sv-brown/70`}>Reflection</p>
            <h3 className="mt-5 text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.05] font-semibold tracking-[-0.03em]">What the next phase would put to the test.</h3>
            <p className={`${body} mt-5`}>
              The design sets out a clear hypothesis: that starting from mood and cravings makes choosing easier. The next step is to validate it with the people it’s for.
            </p>
          </div>
          <ul className="lg:col-span-6 lg:col-start-7">
            {QUESTIONS.map((q) => (
              <li key={q} className="border-b border-sv-brown/20 py-4 text-[17px] leading-[1.45] first:pt-0 md:text-[19px]">
                {q}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}

/* 12 — Closing ------------------------------------------------------------------------------- */

function Closing() {
  return (
    <section aria-labelledby="sv-close" className="bg-page">
      <div className={`${wrap} pt-24 pb-20 md:pt-36 lg:pt-44 lg:pb-28`}>
        <Reveal>
          <h2 id="sv-close" className="max-w-[17ch] text-[clamp(2.75rem,7vw,7.25rem)] leading-[0.94] font-semibold tracking-[-0.05em]">
            Good experiences make everyday decisions feel <span className="text-sv-orange">easier.</span>
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-x-8">
          <Reveal as="p" delay={120} className={`${body} lg:col-span-5`}>
            Savora is one exploration of what thoughtful digital product design can make possible. Discover more work from Aurel Studio.
          </Reveal>
        </div>

      </div>
    </section>
  )
}
