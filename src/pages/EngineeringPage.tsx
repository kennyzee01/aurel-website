import { AurelQuote } from '../components/AurelQuote'
import { EngineeringPlanArt } from '../components/EngineeringPlanArt'
import { WalkthroughCard, type WalkthroughMedia } from '../components/Walkthrough'
import { PlanLoupe, SheetLoupe, type Focus, type Sheet } from '../components/EngineeringDrawings'
import { DivisionHero, FeatureIndex, PageShell, ProcessNarrative, SectionHead, wrap, type FeatureItem } from '../components/PageKit'
import { DIVISIONS } from '../sections/DivisionShowcase'
import { SelectedWork, type WorkItem } from '../sections/SelectedWork'
import { DISCIPLINES, findProject, type Project } from '../content/projects'
import { PORTFOLIO_FILTERS } from '../content/filters'
import { caseStudiesFor } from '../content/portfolio'
import { PageSections, S } from '../cms/Sections'

const ACCENT = DISCIPLINES.engineering.accent
const plan = findProject('residential-electrical-layout')!

/**
 * The lighting walkthrough: the same house at night, lit only by the fittings on the electrical drawing, at their drawing
 * positions. Rendered by render/walkthrough.py and encoded by render/build-walkthrough.mjs. Chapter times follow the
 * shot lengths there (each scene starts as the previous one dissolves into it).
 */
const WALKTHROUGH: WalkthroughMedia = {
  src: '/assets/engineering/walkthrough/walkthrough-1280.mp4',
  srcSmall: '/assets/engineering/walkthrough/walkthrough-854.mp4',
  preview: '/assets/engineering/walkthrough/preview-640.mp4',
  poster: '/assets/engineering/walkthrough/poster.jpg',
  duration: 26.5,
  title: 'The lighting plan, walked through',
  alt: 'An animated walkthrough of the residence at night, lit by the fittings on its electrical lighting layout: an overview of the whole plan with the lights coming on room by room, then the living room, dining area, a bedroom, the kitchen and the hall, and a final view of the whole plan lit.',
  fallback: {
    src: '/assets/engineering/residence-1600.webp',
    alt: 'An architectural cutaway render of the same house as the electrical plan, furnished.',
  },
  chapters: [
    { at: 0, title: 'The whole lighting layout', detail: 'Every fitting on the drawing, coming on room by room.' },
    { at: 4.75, title: 'Living room', detail: 'Four recessed downlights, the decorative pendant and two wall lights.' },
    { at: 8.5, title: 'Dining area', detail: 'The pendant over the table, with six recessed downlights around it.' },
    { at: 11.75, title: 'Bedroom', detail: 'Five recessed downlights, and a wall light either side of the bed.' },
    { at: 15, title: 'Kitchen', detail: 'Six recessed downlights over the island and the worktop.' },
    { at: 18.25, title: 'Hall', detail: 'Recessed downlights carrying light through the house.' },
    { at: 21.5, title: 'The plan, lit', detail: 'The lighting as drawn, across every room.' },
  ],
}

/** The engineering projects whose drawings the capabilities are shown on, by their short names. */
const SRC = {
  layout: plan.title,
  student: 'Student residential facility',
  development: 'Residential development',
  building: 'Residential building',
}

/** Drawing sheets (the high-resolution exports used by the case studies), for views beyond the residential plan. */
const SHEETS = {
  sketch: { src: '/assets/drawing-structure.png', width: 1774, height: 887 },
  srfMains: { src: '/assets/engineering/student-residence/e-05-4000.webp', width: 4000, height: 2826 },
  srfSolar: { src: '/assets/engineering/student-residence/e-04-4000.webp', width: 4000, height: 2861 },
  rdBoards: { src: '/assets/engineering/residential-development/e-06-4000.webp', width: 4000, height: 2858 },
  rbWater: { src: '/assets/engineering/residential-building/m2-02-4000.webp', width: 4000, height: 2831 },
} satisfies Record<string, Sheet>

type Capability = FeatureItem & { caption: string; project: string } & (
    | { focus: Focus; sheet?: Sheet; walkthrough?: never }
    | { walkthrough: WalkthroughMedia; focus?: never; sheet?: never }
  )

/**
 * Engineering capabilities, each shown on a real drawing from the projects. `focus` is a point on the drawing (in % of
 * its width and height) and a zoom; without `sheet` it is the residential electrical plan. `walkthrough` shows the
 * lighting walkthrough instead. Add, remove or reorder freely.
 */
const CAPABILITIES: Capability[] = [
  {
    name: 'Concept & Planning',
    text: 'Working out what a building needs before anything is drawn: how each space will be used, which loads it carries, and how circuits and services should run through it.',
    sheet: SHEETS.sketch,
    focus: { x: 50, y: 50, zoom: 1 },
    caption: 'The concept sketch',
    project: SRC.layout,
  },
  {
    name: 'Design & Drafting',
    text: 'Room-by-room layouts of lighting, power and services, drawn to one standard with a full legend, so the drawings can be built from without guesswork.',
    focus: { x: 50, y: 50, zoom: 1 },
    caption: 'The complete floor plan',
    project: SRC.layout,
  },
  {
    name: 'System Integration',
    text: 'Making the parts work as one: mains, generator and inverter supplies brought together through changeovers, and outlets matched to the equipment they serve.',
    sheet: SHEETS.srfMains,
    focus: { x: 45, y: 80, zoom: 2.2 },
    caption: 'Mains and generator changeover',
    project: SRC.student,
  },
  {
    name: 'Analysis & Optimisation',
    text: 'A schedule and load analysis for every distribution board: connected load, diversity, maximum demand and phase balance, so cables and protection are sized to what the building actually draws.',
    sheet: SHEETS.rdBoards,
    focus: { x: 70, y: 24, zoom: 2.1 },
    caption: 'A board schedule with its load analysis',
    project: SRC.development,
  },
  {
    name: 'Mechanical Design',
    text: 'Water supply, fire fighting, drainage and air conditioning: storage tanks, pipe runs, sanitary fittings and AC positions, coordinated with the electrical design.',
    sheet: SHEETS.rbWater,
    focus: { x: 38, y: 20, zoom: 2.2 },
    caption: 'Water storage and cold and hot water pipes',
    project: SRC.building,
  },
  {
    name: 'Solar Systems',
    text: 'Backup power built around a hybrid inverter, battery storage and solar panels, keeping lighting and selected sockets running when the mains supply is off.',
    sheet: SHEETS.srfSolar,
    focus: { x: 52, y: 84, zoom: 2.4 },
    caption: 'Inverter, battery and solar panels',
    project: SRC.student,
  },
  {
    name: 'Execution',
    text: 'Bringing engineering plans to life through coordinated installation, practical implementation, and attention to every detail.',
    walkthrough: WALKTHROUGH,
    caption: 'The lighting layout, as a lit home (rendered walkthrough)',
    project: SRC.layout,
  },
]

/** A capability's picture: a view of a drawing, or (for execution) the lighting walkthrough, in the same frame. */
function CapabilityVisual({ c, className = '' }: { c: Capability; className?: string }) {
  if (c.walkthrough) return <WalkthroughCard media={c.walkthrough} className={className} label={`${String(CAPABILITIES.indexOf(c) + 1).padStart(2, '0')} · ${c.name}`} />
  const label = `${c.caption}, on the ${c.project.toLowerCase()} drawings.`
  if (c.sheet) return <SheetLoupe sheet={c.sheet} focus={c.focus} label={label} className={className} />
  return <PlanLoupe focus={c.focus} label={label} className={className} />
}

const STEPS = [
  { title: 'Understand the requirements.', text: 'What the building is for, how each space will be used and what has to run where. Getting this right first prevents expensive changes later.' },
  { title: 'Plan the system.', text: 'We decide how the parts connect before drawing them in detail: circuits, loads and where everything begins, so the whole works as one system.' },
  { title: 'Develop the design.', text: 'The plan becomes precise drawings, with every fitting placed and every run drawn, coded and accounted for.' },
  { title: 'Review and refine the deliverable.', text: 'Each drawing is checked against the requirements and made clear enough to build from without guesswork.' },
  { title: 'On-site execution.', text: 'Bringing engineering plans to life through coordinated installation, practical implementation, and attention to every detail.' },
]

/**
 * Engineering projects with a published case study, in the portfolio's display order (content/portfolio.ts). A project
 * on the shared template (added in the admin, without a drawing-set study) is listed by its own card image and type.
 */
const WORK = caseStudiesFor('engineering').map((x): Project & { engineering: NonNullable<Project['engineering']> } => ({ ...x.project, engineering: x.project.engineering ?? { services: [], documentation: [] } }))

/** The card's picture: the residence the drawing serves, giving way to the drawing itself on hover or focus. */
function WorkMedia({ p }: { p: (typeof WORK)[number] }) {
  // A project shown through its drawings alone (no visualisation): the drawing, with no hover swap.
  if (!p.engineering.preview)
    return (
      <div className="plan-glow absolute inset-0 bg-white">
        <img src={p.image.src} alt={p.image.alt} loading="lazy" decoding="async" className="absolute inset-0 size-full object-contain p-4 sm:p-6" />
        <span className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-fg/10 bg-white/90 px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-text-sub-1 uppercase">The drawing</span>
      </div>
    )
  const preview = p.engineering.preview
  return (
    <div className="ew-media plan-glow absolute inset-0 bg-white">
      {/* Feathered at the edges, so the render's soft ground shadow melts into the white panel. */}
      <img
        src={preview.src}
        alt={preview.alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-contain p-4 sm:p-6"
        style={{ maskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 72%, transparent 100%)', WebkitMaskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 72%, transparent 100%)' }}
      />
      <img src={p.image.src} alt="" aria-hidden loading="lazy" decoding="async" className="ew-plan absolute inset-0 size-full bg-white object-contain p-4 opacity-0 transition-opacity duration-700 sm:p-6" />
      <span className="ew-hint pointer-events-none absolute bottom-3 left-3 rounded-full border border-fg/10 bg-white/90 px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-text-sub-1 uppercase">
        <span className="ew-hint-a">Visualisation</span>
        <span className="ew-hint-b">The drawing</span>
      </span>
    </div>
  )
}

/**
 * Engineering work for the shared Selected Work section. Its filters are the Engineering filters managed in the admin
 * (content/filters.ts); a project sits under those in its `categories`. Its services stay on its label.
 */
const ENGINEERING_ITEMS: WorkItem[] = WORK.map((p, i) => ({
  key: p.slug,
  filters: p.categories,
  media: <WorkMedia p={p} />,
  card: {
    label: `Project ${String(i + 1).padStart(2, '0')} — ${p.engineering.services.join(' · ') || p.type}`,
    title: p.title,
    description: p.summary ?? '',
    tags: p.deliverables ?? [],
    href: p.href,
  },
}))

export function EngineeringPage() {
  return (
    <PageShell
      title="Aurel Engineering — electrical design and technical drawings"
      description="Aurel Engineering approaches electrical design with precision: building layouts, lighting and power distribution, and clear technical drawings people can depend on."
      cta={{
        heading: "Let's get the details right.",
        subline: "Tell us what you're planning, what needs to work, or what you're trying to solve. We'll take it from there.",
        subject: 'Project enquiry — Aurel Engineering',
      }}
    >
      <PageSections page="engineering">
        <S id="hero">
          <DivisionHero
            division="engineering"
            title="Every detail has a purpose. Every system a reason."
            copy="We approach engineering with precision, considering how individual components connect to form systems people can depend on."
            primary={{ label: "Let's solve it", href: '/start' }}
            secondary={{ label: 'Explore our work', href: '#engineering-work' }}
            scope={['Electrical design', 'Building layouts', 'Lighting and power', 'Technical drawings']}
            illustration={<EngineeringPlanArt className="w-full lg:-ml-[6%] lg:w-[112%] xl:-ml-[5%] xl:w-[125%]" />}
          />
        </S>
        <S id="capabilities">
          <section aria-labelledby="capabilities-title" className="bg-surface">
            <div className={`${wrap} py-24 md:py-32 lg:py-40`}>
              <SectionHead
                label="Engineering capabilities"
                id="capabilities-title"
                title="From the first requirement to the final drawing."
                intro="Each capability below is shown on a real drawing from our projects: hover or select one to see it."
              />
              <div className="mt-16 lg:mt-24">
                <FeatureIndex
                  items={CAPABILITIES}
                  preview={(a) => (
                    <figure className="m-0">
                      <CapabilityVisual c={CAPABILITIES[a]} />
                      <figcaption className="mt-4 flex items-center gap-2 text-[13px] text-text-sub-1">
                        <span aria-hidden className="size-2 rounded-full" style={{ background: ACCENT }} />
                        {CAPABILITIES[a].caption} — {CAPABILITIES[a].project}
                      </figcaption>
                    </figure>
                  )}
                  inlinePreview={(i) => <CapabilityVisual c={CAPABILITIES[i]} className="rounded-[14px]" />}
                />
              </div>
            </div>
          </section>
        </S>
        <S id="selected-work">
          <SelectedWork
            id="engineering-work"
            name="Aurel Engineering"
            accent={ACCENT}
            card={DIVISIONS.engineering.card}
            panel="#ffffff"
            label="Engineering work"
            title="The drawing is where the thinking shows."
            intro="Every line on a good drawing is a decision. Open a project to follow its circuits through the building, from the first sketch to the finished plan."
            filters={PORTFOLIO_FILTERS.engineering}
            items={ENGINEERING_ITEMS}
          />
        </S>
        <S id="process">
          <ProcessNarrative
            label="Our approach"
            title="Precision is a process, not a finishing touch."
            intro="How we take an engineering problem from requirements to a drawing you can build from."
            steps={STEPS}
            accent={ACCENT}
          />
        </S>
        <S id="closing">
          <section className="bg-surface pb-24 md:pb-32">
            <AurelQuote
              source="engineering"
              lines={['Every possibility the world takes for granted', 'begins with something someone', 'took the time to get right.']}
              attribution="Aurel Engineering"
              quoteClassName="max-w-[44rem] text-[20px] font-medium tracking-[-0.01em] text-text-main sm:text-[24px] lg:text-[28px]"
              markStyle={{ color: ACCENT }}
            />
          </section>
        </S>
      </PageSections>
    </PageShell>
  )
}
