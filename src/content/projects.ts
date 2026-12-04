/**
 * Every project shown on the Studio, Engineering and Works pages, and the content of their case studies.
 *
 * Rules for this file:
 * - Only write what is true and verifiable. Leave a field out rather than guessing: the pages show a clearly
 *   marked "to be supplied" placeholder wherever a field is missing.
 * - `outcome` is for verified results only.
 * - Order here is the order on the pages. Add a project by adding an entry; nothing else needs to change.
 */

import type { FilmMedia, GalleryItem } from './media'
import type { Presentation } from './studio/types'

export type Discipline = 'studio' | 'engineering'

/**
 * A portfolio filter's id (content/filters.ts): the filters a project appears under. A project can have several
 * (e.g. ['Product', 'Development']), each from its own division's filters. Only tag Development when the project was
 * actually built, not only designed.
 */
export type Category = string

/**
 * Where a project's own development stands, shown on its cards, in Featured Work and in its case study. Left out, the
 * project is complete and nothing is shown. Independent of visibility (`_status`), Featured Work and the case-study switch.
 */
export type ProjectStage = 'in-development'

export const PROJECT_STAGES: Record<ProjectStage, string> = { 'in-development': 'In development' }

/** The project's stage as a label, e.g. "In development", or undefined when it is complete. */
export const stageLabel = (stage: string | undefined) => (stage && stage in PROJECT_STAGES ? PROJECT_STAGES[stage as ProjectStage] : undefined)

export type ProjectImage = {
  src: string
  alt: string
  width: number
  height: number
  /** `contain` for drawings and cut-outs that must be shown whole. Default `cover`. */
  fit?: 'cover' | 'contain'
  /** Background behind a `contain` image. */
  bg?: string
}

export type Figure = ProjectImage & { caption: string }

/** What an engineering project covers. The Engineering page's filters are built from these, so only used ones show. */
export type EngineeringService = 'Electrical design' | 'Mechanical services' | 'Lighting & power' | 'Solar & power systems' | 'Technical consulting'

/**
 * TEMPORARY: placeholder cards for each division's "Other projects" carousel at the end of its case studies
 * (components/RelatedProjects). They have no page and no picture. Published projects of the division are shown before
 * them automatically; remove an entry once a real project of that kind is published (an empty list shows none).
 */
/** A drawing or visual from an engineering project. `focus` shows a detail of a larger sheet (in % and a zoom). */
export type Artefact = ProjectImage & {
  title: string
  caption: string
  kind: 'Drawing' | 'Sketch' | 'Detail' | 'Visualisation'
  focus?: { x: number; y: number; zoom: number }
  /** Responsive sources for the whole picture (not used for zoomed details, which need the full size). */
  srcSet?: string
  /** Shown in place of the picture where a page supports it (the case study outcome). The picture stays as the fallback. */
  video?: { src: string; srcSmall: string; poster: string; width: number; height: number; kind: string; alt: string; caption: string }
}

/**
 * The detailed engineering case study (/works/:slug for engineering projects). Everything is optional except the
 * services and documentation; a section with no content is left out, never filled in. Write only what the project's
 * own drawings and documents show: no specifications, ratings or results that are not on them.
 */
export type EngineeringStudy = {
  services: EngineeringService[]
  location?: string
  scope?: string[]
  objectives?: string[]
  challenge?: string
  approach?: { title: string; text: string }[]
  /** The project's drawings and details, in reading order. */
  documentation: Artefact[]
  /** Documents a full set often includes that are not published for this project (listed, never invented). */
  unpublished?: string[]
  /** The circuit types, exactly as the drawing's legend defines them. */
  systems?: { label: string; colour: string; items: string[]; note: string }[]
  /** The finished visualisation, with an honest caption. */
  outcome?: Artefact
  /** Shown on the Engineering page's project card. */
  preview?: ProjectImage
  /** Who the work was for, as it may be published (a neutral description where the client is confidential). */
  client?: string
  /** Design attribution, e.g. "Pelumi Kehinde · Aurel Engineering". */
  designedBy?: string
  /** The drawing shown large at the top of the page. Defaults to the first documentation entry. */
  hero?: Artefact
  /** Section labels and headings, where a project needs different ones from the defaults. */
  labels?: Partial<Record<'overview' | 'approach' | 'drawings' | 'outcome', { label?: string; title?: string }>>
  /** What the design had to provide, read from the drawings. */
  requirements?: string[]
  /** One section per engineering discipline: what was designed, with its drawings and details. */
  designs?: Array<{
    id: string
    label: string
    title: string
    intro: string
    colour: string
    points: { title: string; text: string }[]
    /** Artefacts from `documentation` (the same objects), shown in this section. */
    sheets: Artefact[]
    /** Symbols and line types exactly as the drawing's legend defines them. */
    legend?: string[]
  }>
  /** A step-by-step breakdown of one distribution board, shown after the design section with id `after`. */
  board?: BoardBreakdown
  /** Two drawings shown side by side, e.g. the electrical and mechanical layouts of the same floor. */
  comparison?: { left: Artefact; right: Artefact; caption: string }
  /** What was delivered, stated plainly (no results that are not documented). */
  delivered?: string[]
  /** The case study's film. Without `src` it falls back to the project's Film (`video`); with neither, no film section. */
  film?: { src?: string; poster?: string; caption: string }
  /** Visualisations still to come, shown as clearly marked RENDER_PENDING frames. */
  pendingVisuals?: string[]
}

/**
 * A distribution board taken apart on its own drawing. Each step is a crop of the real sheet with the parts outside
 * the step washed back (made by a script from the plotted sheet, never redrawn); callouts sit at % positions on that
 * crop and say only what the drawing says.
 */
export type BoardBreakdown = {
  after: string
  /** The section label. Default "Circuits and systems". */
  label?: string
  title: string
  intro: string
  /** The crop images: `${base}-2400.webp` and `${base}-1200.webp`, all the same size. */
  width: number
  height: number
  steps: Array<{
    id: string
    label: string
    heading: string
    colour: string
    base: string
    /** Set when this step's crop is a different size from the board's (e.g. the supply diagram). */
    width?: number
    height?: number
    alt: string
    text: string
    callouts?: { x: number; y: number; text: string }[]
    /** The same circuits on the floor plan. */
    detail?: Artefact
    /** A plain statement of what the drawing does not show. */
    note?: string
  }>
  /** Where the board is drawn, e.g. "Sheet E-05, board A". */
  source: string
}

export type Project = {
  slug: string
  title: string
  discipline: Discipline
  /** Filter categories; see `Category`. */
  categories: Category[]
  /** The kind of work, e.g. "Product design · Mobile app". */
  type: string
  /** One or two sentences. */
  summary?: string
  /** The problem or opportunity. */
  problem?: string
  /** What was delivered. */
  deliverables?: string[]
  /** Verified outcome only. */
  outcome?: string
  image: ProjectImage
  /** The project's film, played in the homepage featured-work player. Leave out until one exists: the player then shows `image`. */
  video?: FilmMedia
  /** More images and videos, shown at the end of the case study. */
  gallery?: GalleryItem[]
  /** The project presentation: one finished image of the whole design (see `StudioCase.presentation`). */
  presentation?: Presentation
  /** Case-study link. Projects with a bespoke page point there; the rest use the shared template at /works/:slug. */
  href: string
  /** The live website, when the project is online. */
  liveUrl?: string
  /** Still being developed (see `ProjectStage`); left out when complete. */
  stage?: ProjectStage
  /** Content for the shared case-study template. Every part is optional. */
  study?: {
    overview?: string
    brief?: string
    approach?: string
    process?: string[]
    figures?: Figure[]
    /** A sketch-to-finished comparison (the homepage slider). Both images share the finished one's proportions. */
    compare?: { wireframe: string; product: string; width: number; height: number; wireframeAlt: string; productAlt: string; caption: string }
    /** Shows the interactive circuit layers of the electrical plan. */
    circuits?: boolean
  }
  /** Engineering projects only: the detailed case study. */
  engineering?: EngineeringStudy
}

export const DISCIPLINES: Record<Discipline, { name: string; accent: string; href: string }> = {
  studio: { name: 'Aurel Studio', accent: '#CFA3DA', href: '/studio' },
  engineering: { name: 'Aurel Engineering', accent: '#06B211', href: '/engineering' },
}

/** The residential electrical plan sheet, shared by its documentation entries. */
const PLAN_SHEET = { src: '/assets/electrical-plan.png', width: 1774, height: 887, fit: 'contain' as const, bg: '#ffffff' }

/*
  Student Residential Facility: the 12-sheet services set, reissued for the portfolio under Aurel Engineering
  (engineering-portfolio/student-residential-facility). Images are plotted from that DWG; only the title blocks were
  rebranded. Written from the drawings only. Confirmed by the designer (2026-10-31): the battery is 5 kWh; no fire
  alarm layout was designed; load figures and sanitary brands are deliberately left off the page.
*/
const SRF = '/assets/engineering/student-residence'
const srfSheet = (code: string, height: number, title: string, alt: string, caption: string): Artefact => ({
  src: `${SRF}/${code.toLowerCase()}-4000.webp`,
  srcSet: `${SRF}/${code.toLowerCase()}-1600.webp 1600w, ${SRF}/${code.toLowerCase()}-4000.webp 4000w`,
  width: 4000,
  height,
  fit: 'contain',
  bg: '#ffffff',
  kind: 'Drawing',
  title: `${code} · ${title}`,
  alt,
  caption,
})
const SRF_E00 = srfSheet('E-00', 2852, 'Electrical services cover', 'Cover sheet of the electrical services set: Electrical Services Layout for a Student Residential Facility, for a private client, by Aurel Engineering.', 'The cover of the electrical set.')
const SRF_E01 = srfSheet('E-01', 2826, 'Electrical legend and general notes', 'The electrical legend: symbols for LED fittings, ceiling fans, reading lights, switches, 13A sockets (some on the inverter supply), water-heater switches and points, distribution boards and the low-voltage panel, beside the general notes.', 'Every electrical symbol, defined once, with the installation notes: mounting heights, cable sizes and conduit.')
const SRF_E02 = srfSheet('E-02', 2779, 'Typical floor lighting and fan points', 'Typical floor lighting layout of the residence: rooms around a central courtyard, each with its ceiling fitting, ceiling fan, switches and WC fitting, and circuit labels such as L-1A and L-2B running back to the distribution boards.', 'Lighting and fan points for every room, labelled by circuit. Both floors share this layout.')
const SRF_E03 = srfSheet('E-03', 2826, 'Typical floor power points', 'Typical floor power layout: socket outlets and water-heater points in every room, the distribution boards DB-A, DB-B, DB-A1 and DB-B1 on the walkway, and circuit labels such as P-1A.', 'Socket outlets, water-heater points and the four distribution boards on each floor.')
const SRF_E04 = srfSheet('E-04', 2861, 'Distribution boards: inverter supply and solar', 'Schematic of distribution boards A1 and B1 on the inverter supply, each with a circuit schedule and load analysis, and the connection diagram of the hybrid inverter, battery and six roof-mounted solar panels.', 'The inverter boards with their schedules, and how the inverter, battery and solar panels connect.')
const SRF_E05 = srfSheet('E-05', 2826, 'Distribution boards: mains and generator', 'Schematic of the main distribution boards A and B with circuit schedules and load analysis, fed through a changeover switch from the nearest mains supply and a proposed 100 kVA soundproof generator.', 'The main boards with their schedules, and the mains and generator changeover.')
const SRF_M00 = srfSheet('M-00', 2852, 'Mechanical services cover', 'Cover sheet of the mechanical services set: Mechanical Services Layout for a Student Residential Facility, for a private client, by Aurel Engineering.', 'The cover of the mechanical set.')
const SRF_M01 = srfSheet('M-01', 2778, 'Mechanical legend and general notes', 'The mechanical legend: WC, wash hand basin, shower tray, manhole, floor drain, fire extinguisher, water storage tank, gate valve, water heater, fire hose reel, and the line types for soil, waste, cold water, hot water and fire-protection pipes, beside the general notes.', 'Every plumbing symbol and pipe line type, with the notes on fittings and pipe standards.')
const SRF_M02 = srfSheet('M-02', 2826, 'Ground floor cold water and fire fighting', 'Ground floor cold water and fire-fighting layout: ground and overhead storage tanks with the transfer pumps at the top, pipe runs to every WC, basin and shower with their sizes, and the fire hose reel pipe.', 'Water from the borehole to the tanks, then to every room, with the fire hose reel supply.')
const SRF_M03 = srfSheet('M-03', 2826, 'Ground floor drainage', 'Ground floor drainage layout: soil and waste pipes from every room to manholes, rainwater pipes to the side drain, and notes for the septic tank and soakaway pit.', 'Soil, waste and rainwater drainage, with the septic tank and soakaway.')
const SRF_M04 = srfSheet('M-04', 2809, 'First floor cold water and fire fighting', 'First floor cold water and fire-fighting layout: cold and hot water pipe runs with sizes to each room’s fittings, and the fire hose reels.', 'The same supply on the first floor.')
const SRF_M05 = srfSheet('M-05', 2826, 'First floor drainage', 'First floor drainage layout: soil and waste pipes and stacks from each room’s fittings.', 'First floor soil and waste pipes, down to the ground floor runs.')
const srfDetail = (sheet: Artefact, title: string, focus: Artefact['focus'], alt: string, caption: string): Artefact => ({ ...sheet, kind: 'Detail', title, focus, alt, caption })
const SRF_D_SOLAR = srfDetail(SRF_E04, 'Inverter, battery and solar panels', { x: 52, y: 84, zoom: 2.6 }, 'Detail of sheet E-04: the hybrid inverter, 5 kWh LiFePO4 battery, changeover and six 550 W solar panels, with the cables between them.', 'The backup supply: a 3.5 kVA hybrid inverter with a 5 kWh LiFePO4 battery, charged by six 550 W panels on the roof.')
const SRF_D_SCHEDULE = srfDetail(SRF_E04, 'Distribution board schedule', { x: 30, y: 30, zoom: 2.4 }, 'Detail of sheet E-04: the schedule for distribution board A1, listing each circuit’s MCB rating, peak load, diversity factor, load and cable size.', 'A board schedule: every circuit’s rating, load and cable size in one table.')
const SRF_D_CHANGEOVER = srfDetail(SRF_E05, 'Mains and generator changeover', { x: 45, y: 80, zoom: 2.6 }, 'Detail of sheet E-05: the changeover switch between the nearest mains and a proposed 100 kVA soundproof generator, with the cables to the main panel.', 'Mains or generator: the changeover that feeds the main boards.')
const SRF_D_TANKS = srfDetail(SRF_M02, 'Water storage and pumps', { x: 34, y: 12, zoom: 3 }, 'Detail of sheet M-02: four ground tanks and four overhead tanks, the duty and standby transfer pumps, and the pipe from the proposed borehole.', 'Borehole to ground tanks, then pumped to the overhead tanks that supply the building.')
const SRF_PLAN_L = srfDetail(SRF_E02, 'On the lighting layout', { x: 28, y: 30, zoom: 2.8 }, 'Detail of sheet E-02: rooms with their ceiling fittings and fans, labelled with lighting circuits such as L-1A, L-2A and L-3A.', 'Fittings labelled with the circuit that feeds them, such as L-1A and L-3A (sheet E-02).')
const SRF_PLAN_P = srfDetail(SRF_E03, 'On the power layout', { x: 28, y: 55, zoom: 2.8 }, 'Detail of sheet E-03: rooms with socket outlets labelled P-1A and P-1A1, water-heater points labelled WH-4A to WH-7A, and boards DB-A and DB-A1 on the walkway.', 'Socket outlets on P-1A, water-heater points on WH-4A to WH-7A, and the boards DB-A and DB-A1 on the walkway (sheet E-03).')
const SRF_D_DRAINS =srfDetail(SRF_M03, 'Room drainage', { x: 30, y: 12, zoom: 3 }, 'Detail of sheet M-03: soil and waste pipes from the WCs and basins of two rooms to the manholes, with pipe sizes, and the septic tank note.', 'Each room’s soil and waste pipes, sized and run to the manholes.')

/*
  Residential Development (four duplexes): the 16-sheet services set, reissued under Aurel Engineering
  (engineering-portfolio/residential-development). Written from the drawings only. The client's name and the location
  are not shown anywhere. Board A1's current is the calculated 16.37 A, as confirmed by the designer (2026-10-31).
*/
const RD = '/assets/engineering/residential-development'
const rdSheet = (code: string, height: number, title: string, alt: string, caption: string): Artefact => ({
  src: `${RD}/${code.toLowerCase()}-4000.webp`,
  srcSet: `${RD}/${code.toLowerCase()}-1600.webp 1600w, ${RD}/${code.toLowerCase()}-4000.webp 4000w`,
  width: 4000,
  height,
  fit: 'contain',
  bg: '#ffffff',
  kind: 'Drawing',
  title: `${code} · ${title}`,
  alt,
  caption,
})
const RD_E00 = rdSheet('E-00', 2833, 'Electrical services cover', 'Cover sheet of the electrical services set: Electrical Services Layout for a residential development, for a private client, by Aurel Engineering.', 'The cover of the electrical set.')
const RD_E01 = rdSheet('E-01', 2858, 'Electrical legend', 'The electrical legend: chandelier, wall bracket, ceiling-recessed and bulkhead LED fittings, 13A and 15A switched sockets (some on the inverter), 20A DP switch for split-unit AC, 5A switches, television and telephone/intercom sockets, water-heater switch and point, cooker control unit, changeover and gear switches, and the TP&N distribution board.', 'Every electrical symbol on the set, defined once.')
const RD_E02 = rdSheet('E-02', 2858, 'Ground floor lighting and fan points', 'Ground floor lighting layout of the four duplexes, with every fitting labelled by its circuit: L-1A and L-2A in the first duplex, through to L-1D and L-2D in the fourth.', 'Lighting and fan points on the ground floor of all four duplexes, labelled by circuit.')
const RD_E03 = rdSheet('E-03', 2852, 'Ground floor power and communication points', 'Ground floor power layout: sockets, AC outlets, water-heater and cooker points labelled by circuit, and each duplex’s board with its gear switch and changeover.', 'Sockets, AC, water-heater and cooker outlets, and the board in each duplex.')
const RD_E04 = rdSheet('E-04', 2857, 'First floor lighting and fan points', 'First floor lighting layout of the four duplexes, labelled with circuits L-1A1 to L-2D1.', 'Lighting and fan points on the first floor.')
const RD_E05 = rdSheet('E-05', 2858, 'First floor power and communication points', 'First floor power layout: sockets, two AC outlets and two water-heater points per duplex, and boards DB-A1 to DB-D1.', 'Sockets, AC and water-heater outlets on the first floor, and the first-floor boards.')
const RD_E06 = rdSheet('E-06', 2858, 'Distribution boards: schematic and connection diagram', 'The supply diagram for each duplex (mains, fuse, pre-paid meter, generator and inverter changeovers, ELCBs) beside the schedules of boards A and A1 with their load analysis.', 'How each duplex is supplied, and the schedules of its two boards.')
const RD_M00 = rdSheet('M-00', 2833, 'Mechanical services cover', 'Cover sheet of the mechanical services set: Mechanical Services Layout for a residential development, for a private client, by Aurel Engineering.', 'The cover of the mechanical set.')
const RD_M01 = rdSheet('M-01', 2858, 'Mechanical legend', 'The mechanical legend: split-unit air conditioner, WC, wash hand basin, double-bowl sink, manhole, bathroom accessories, pipe line types, gate valve, fire extinguisher, water heater, floor drain, water tank, septic tank, soakaway pit and expeller fan.', 'Every plumbing and mechanical symbol, and the pipe line types.')
const RD_M02 = rdSheet('M-02', 2857, 'Ground floor cold water and fire-fighting points', 'Ground floor water layout: the supply from the proposed borehole up to two 3,000-litre tanks on a 7 m stand, and uPVC pipe runs with sizes to every kitchen and bathroom fitting.', 'From the borehole to the tanks, then to every fitting on the ground floor.')
const RD_M03 = rdSheet('M-03', 2858, 'Ground floor drainage', 'Ground floor drainage layout: soil and waste pipes from every fitting to the manholes, with the septic tank and soakaway pit.', 'Soil and waste drainage, with the septic tank and soakaway.')
const RD_M04 = rdSheet('M-04', 2858, 'Ground floor AC and toilet-furniture points', 'Ground floor layout of split-unit air-conditioner positions and toilet fittings in the four duplexes.', 'Where the ground-floor split units and toilet fittings go.')
const RD_M05 = rdSheet('M-05', 2857, 'First floor cold water and fire-fighting points', 'First floor water layout: uPVC cold-water and copper hot-water pipes, with sizes, to each bathroom’s fittings.', 'Cold and hot water on the first floor.')
const RD_M06 = rdSheet('M-06', 2857, 'First floor drainage', 'First floor drainage layout: soil and waste pipes and stacks from each bathroom.', 'First floor soil and waste pipes.')
const RD_M07 = rdSheet('M-07', 2857, 'First floor AC and toilet-furniture points', 'First floor layout of split-unit air-conditioner positions and toilet fittings in the four duplexes.', 'Where the first-floor split units and toilet fittings go.')
const RD_M08 = rdSheet('M-08', 2836, 'Septic tank, soakaway and manhole details', 'Details of the septic tank, soakaway pit, manholes, floor drain and WC and basin connections, with a septic-tank sizing table by number of users.', 'Construction details for the septic tank, soakaway and manholes, with the sizing table.')
const rdDetail = (sheet: Artefact, title: string, focus: Artefact['focus'], alt: string, caption: string): Artefact => ({ ...sheet, kind: 'Detail', title, focus, alt, caption })
const RD_PLAN_L = rdDetail(RD_E02, 'On the lighting layout', { x: 16, y: 35, zoom: 3 }, 'Detail of sheet E-02: the first duplex’s ground floor, with fittings labelled L-1A and L-2A.', 'Fittings labelled with their circuit, L-1A or L-2A (sheet E-02).')
const RD_PLAN_P = rdDetail(RD_E03, 'On the power layout', { x: 14, y: 48, zoom: 3 }, 'Detail of sheet E-03: sockets on P-1A and P-2A and the AC outlet AC-1A in the first duplex, with board DB-A.', 'Socket outlets on P-1A and P-2A, and the AC outlet on AC-1A (sheet E-03).')
const RD_PLAN_DB = rdDetail(RD_E03, 'The board on the plan', { x: 16, y: 30, zoom: 3 }, 'Detail of sheet E-03: board DB-A with its 100A TPN gear switch and 100A TPN knife-switch change-over, beside the water-heater and cooker points.', 'DB-A on the plan, with its gear switch and changeover beside it (sheet E-03).')
const RD_FF = rdDetail(RD_E05, 'The first floor', { x: 16, y: 35, zoom: 3 }, 'Detail of sheet E-05: first-floor rooms with outlets on AC-1A1, P-1A1, P-2A1 and water-heater points WH-1A1 and WH-2A1, and board DB-A1.', 'Board A1’s circuits in the rooms: AC-1A1, P-1A1, P-2A1 and the water heaters (sheet E-05).')
const RD_AC_UNIT = rdDetail(RD_M04, 'The split unit', { x: 14, y: 40, zoom: 3 }, 'Detail of sheet M-04: a 1.5 hp split-unit air conditioner position in the first duplex.', 'A 1.5 hp split-unit air conditioner on the mechanical layout (sheet M-04).')
const RD_TANKS = rdDetail(RD_M02, 'Water storage', { x: 82, y: 15, zoom: 3 }, 'Detail of sheet M-02: two 3,000-litre PVC cold-water tanks on a 7 m steel stanchion, fed by a 25 mm uPVC pipe from the proposed borehole.', 'Two 3,000-litre tanks on a 7 m stand, fed from the borehole.')
const RD_SEPTIC_NOTE = rdDetail(RD_M03, 'Septic tank and soakaway', { x: 80, y: 15, zoom: 3 }, 'Detail of sheet M-03: the septic tank and soakaway pit, sized 2.8 × 1.8 × 1.8 m and 1.8 × 1.8 × 1.8 m, to be sited on site, with the soil and waste pipes running to them.', 'The septic tank and soakaway, with their sizes and the pipes that reach them.')
const RD_SEPTIC = rdDetail(RD_M08, 'Septic tank sizing', { x: 75, y: 70, zoom: 2 }, 'Detail of sheet M-08: the septic-tank sizing table, giving tank volume, length, width, depth and desludging interval by number of users.', 'The sizing table: tank size and desludging interval by number of users.')

/*
  Residential Building (a 2-bedroom building and a duplex): the 33-sheet services set, reissued under Aurel Engineering
  (engineering-portfolio/residential-building). E1/M1 = 2-bedroom building, E2/M2 = duplex. Written from the drawings
  only; no client name or location anywhere. Currents are quoted only where they match their own load figures.
*/
const RB = '/assets/engineering/residential-building'
const rbSheet = (code: string, height: number, title: string, alt: string, caption: string): Artefact => ({
  src: `${RB}/${code.toLowerCase()}-4000.webp`,
  srcSet: `${RB}/${code.toLowerCase()}-1600.webp 1600w, ${RB}/${code.toLowerCase()}-4000.webp 4000w`,
  width: 4000,
  height,
  fit: 'contain',
  bg: '#ffffff',
  kind: 'Drawing',
  title: `${code} · ${title}`,
  alt,
  caption,
})
const RB_E1_00 = rbSheet('E1-00', 2804, '2-bedroom building: electrical cover', 'Cover sheet of the 2-bedroom building’s electrical set, for a private client, by Aurel Engineering.', 'The cover of the 2-bedroom building’s electrical set.')
const RB_E1_01 = rbSheet('E1-01', 2833, '2-bedroom building: electrical legend', 'Electrical legend: light fittings, switches, 13A sockets (some on the inverter), 20A DP switch for split-unit AC, television and telephone points, water-heater switch and point, cooker control unit, changeover switch and distribution board.', 'Every electrical symbol in the 2-bedroom building’s set.')
const RB_E1_02 = rbSheet('E1-02', 2828, '2-bedroom building: lighting points', 'Lighting layout of the single-storey 2-bedroom building, with fittings labelled by circuit.', 'Lighting points, labelled by circuit.')
const RB_E1_03 = rbSheet('E1-03', 2833, '2-bedroom building: power and communication points', 'Power layout of the 2-bedroom building: sockets, AC, water-heater and cooker outlets labelled by circuit, and the distribution boards.', 'Sockets, AC, water-heater and cooker outlets, and the boards.')
const RB_E1_04 = rbSheet('E1-04', 2830, '2-bedroom building: board schematic and connection', 'Schedules of the 2-bedroom building’s mains and inverter boards, with the supply connection diagram.', 'The building’s boards and how they are supplied.')
const RB_E2_00 = rbSheet('E2-00', 2804, 'Duplex: electrical cover', 'Cover sheet of the duplex’s electrical set, for a private client, by Aurel Engineering.', 'The cover of the duplex’s electrical set.')
const RB_E2_01 = rbSheet('E2-01', 2832, 'Duplex: electrical legend', 'Electrical legend for the duplex, including the solar outdoor top-fence lighting fitting.', 'Every electrical symbol in the duplex’s set.')
const RB_E2_02 = rbSheet('E2-02', 2831, 'Duplex: ground floor lighting', 'Ground floor lighting layout of the duplex, with fittings labelled by circuits L-1A1 to L-3B1.', 'Lighting points on the ground floor, labelled by circuit.')
const RB_E2_03 = rbSheet('E2-03', 2832, 'Duplex: ground floor power and communication', 'Ground floor power layout of the duplex: sockets, AC, water-heater and cooker outlets labelled by circuit, and boards DB-A and DB-A1.', 'Sockets, AC, water-heater and cooker outlets, and the ground-floor boards.')
const RB_E2_04 = rbSheet('E2-04', 2835, 'Duplex: board schedules (A, A1, C)', 'Schedules of the duplex’s board A (ground floor, mains), board A1 (ground floor, inverter) and board C (pent floor, inverter), with load analysis.', 'Three of the duplex’s five boards, with their schedules.')
const RB_E2_05 = rbSheet('E2-05', 2875, 'Duplex: first floor lighting', 'First floor lighting layout of the duplex, with fittings labelled by circuit.', 'Lighting points on the first floor.')
const RB_E2_06 = rbSheet('E2-06', 2837, 'Duplex: first floor power and communication', 'First floor power layout of the duplex: sockets, AC and water-heater outlets, and boards DB-B and DB-B1.', 'Sockets, AC and water-heater outlets on the first floor, and its boards.')
const RB_E2_07 = rbSheet('E2-07', 2835, 'Duplex: pent floor lighting', 'Pent floor lighting layout of the duplex, under the roof plan.', 'Lighting points on the pent floor.')
const RB_E2_08 = rbSheet('E2-08', 2833, 'Duplex: pent floor power and communication', 'Pent floor power and communication layout of the duplex, under the roof plan.', 'Power points on the pent floor.')
const RB_E2_09 = rbSheet('E2-09', 2830, 'Duplex: board schematic and connection', 'Schedules of boards B and B1 and the supply diagram: mains, fuse, pre-paid meter, generator changeover, inverter changeover and the five boards.', 'The first-floor boards, and how all five boards are supplied.')
const RB_E2_10 = rbSheet('E2-10', 2831, 'Site: external lighting', 'Site plan with the 2-bedroom building and the duplex, and solar outdoor top-fence lighting fittings along the boundary.', 'Solar fence lighting around both buildings.')
const RB_M1_00 = rbSheet('M1-00', 2803, '2-bedroom building: mechanical cover', 'Cover sheet of the 2-bedroom building’s mechanical set, for a private client, by Aurel Engineering.', 'The cover of the 2-bedroom building’s mechanical set.')
const RB_M1_01 = rbSheet('M1-01', 2835, '2-bedroom building: mechanical legend', 'Mechanical legend: split-unit AC, sanitary fittings, sink, shower tray, manhole, bathroom accessories, pipe line types, gate valve, fire extinguisher, water heater, floor drain, tank, septic tank, soakaway and expeller fan.', 'Every plumbing and mechanical symbol.')
const RB_M1_02 = rbSheet('M1-02', 2831, '2-bedroom building: cold water and fire fighting', 'Water layout of the 2-bedroom building: a 3,000-litre tank on a 9 m stand fed from the proposed borehole, and pipe runs to every fitting.', 'From the borehole to the tank, then to every fitting.')
const RB_M1_03 = rbSheet('M1-03', 2829, '2-bedroom building: drainage', 'Drainage layout of the 2-bedroom building: soil and waste pipes to the manholes.', 'Soil and waste drainage.')
const RB_M1_04 = rbSheet('M1-04', 2832, '2-bedroom building: AC and toilet fittings', 'Layout of air-conditioner positions and toilet fittings in the 2-bedroom building.', 'Where the AC units and toilet fittings go.')
const RB_M2_00 = rbSheet('M2-00', 2803, 'Duplex: mechanical cover', 'Cover sheet of the duplex’s mechanical set, for a private client, by Aurel Engineering.', 'The cover of the duplex’s mechanical set.')
const RB_M2_01 = rbSheet('M2-01', 2834, 'Duplex: mechanical legend', 'Mechanical legend for the duplex.', 'Every plumbing and mechanical symbol.')
const RB_M2_02 = rbSheet('M2-02', 2831, 'Duplex: ground floor cold water and fire fighting', 'Ground floor water layout of the duplex: two 2,000-litre tanks on a 9 m stand fed from the proposed borehole, and pipe runs with sizes to every fitting.', 'From the borehole to the tanks, then to every fitting.')
const RB_M2_03 = rbSheet('M2-03', 2833, 'Duplex: ground floor drainage', 'Ground floor drainage layout of the duplex: soil and waste pipes to the manholes.', 'Soil and waste drainage on the ground floor.')
const RB_M2_04 = rbSheet('M2-04', 2836, 'Duplex: ground floor AC and toilet fittings', 'Ground floor layout of the duplex: 1.5 hp split units, a 3.0 hp floor-standing unit and toilet fittings.', 'Where the ground-floor AC units and toilet fittings go.')
const RB_M2_05 = rbSheet('M2-05', 2834, 'Duplex: first floor cold water and fire fighting', 'First floor water layout of the duplex: cold and hot water pipe runs with sizes.', 'Cold and hot water on the first floor.')
const RB_M2_06 = rbSheet('M2-06', 2834, 'Duplex: first floor drainage', 'First floor drainage layout of the duplex.', 'Soil and waste drainage on the first floor.')
const RB_M2_07 = rbSheet('M2-07', 2834, 'Duplex: first floor AC and toilet fittings', 'First floor layout of the duplex’s split units and toilet fittings.', 'Where the first-floor AC units and toilet fittings go.')
const RB_M2_08 = rbSheet('M2-08', 2834, 'Duplex: second floor cold water and fire fighting', 'Second (pent) floor water layout of the duplex.', 'Water on the pent floor.')
const RB_M2_09 = rbSheet('M2-09', 2834, 'Duplex: second floor drainage', 'Second (pent) floor drainage layout of the duplex.', 'Drainage on the pent floor.')
const RB_M2_10 = rbSheet('M2-10', 2834, 'Duplex: second floor AC and toilet fittings', 'Second (pent) floor layout of the duplex’s split unit and toilet fittings.', 'AC and toilet fittings on the pent floor.')
const RB_M2_11 = rbSheet('M2-11', 2831, 'Septic tank, soakaway and manhole details', 'Details of the septic tank, soakaway pit, manholes and WC and basin connections, with a septic-tank sizing table by number of users.', 'Construction details, with the sizing table.')
const rbDetail = (sheet: Artefact, title: string, focus: Artefact['focus'], alt: string, caption: string): Artefact => ({ ...sheet, kind: 'Detail', title, focus, alt, caption })
const RB_PLAN_L = rbDetail(RB_E2_02, 'On the lighting layout', { x: 40, y: 35, zoom: 2.5 }, 'Detail of sheet E2-02: duplex ground floor rooms with fittings labelled L-1A1, L-2A1 and L-3B1.', 'Lighting labelled with inverter-board circuits such as L-1A1 and L-2A1 (sheet E2-02).')
const RB_PLAN_P = rbDetail(RB_E2_03, 'On the power layout', { x: 40, y: 45, zoom: 2.5 }, 'Detail of sheet E2-03: boards DB-A and DB-A1, the cooker point CCU-1A, sockets on P-1A, P-2A and P-1A1, and AC outlets AC-1A and AC-3A.', 'DB-A and DB-A1 side by side, with sockets, AC and cooker outlets (sheet E2-03).')
const RB_AC_UNITS = rbDetail(RB_M2_04, 'The AC units', { x: 40, y: 60, zoom: 2.5 }, 'Detail of sheet M2-04: 1.5 hp split units and a 3.0 hp 220 V floor-standing unit on the duplex ground floor.', '1.5 hp split units and a 3.0 hp floor-standing unit (sheet M2-04).')
const RB_FENCE = rbDetail(RB_E2_10, 'Solar fence lighting', { x: 45, y: 40, zoom: 1.6 }, 'Detail of sheet E2-10: solar outdoor top-fence lighting fittings along the site boundary, with the 2-bedroom building and the duplex.', 'Solar fence lights around the two buildings (sheet E2-10).')
const RB_E1_DB = rbDetail(RB_E1_03, 'The 2-bedroom building’s boards', { x: 38, y: 50, zoom: 2.2 }, 'Detail of sheet E1-03: boards DB-A and DB-A1 with the changeover switch, and sockets, AC, water-heater and cooker outlets.', 'Its mains and inverter boards side by side (sheet E1-03).')
const RB_TANKS = rbDetail(RB_M2_02, 'Duplex water storage', { x: 38, y: 15, zoom: 3 }, 'Detail of sheet M2-02: two 2,000-litre PVC cold-water tanks on a 9 m steel stanchion, fed by a 25 mm uPVC pipe from the proposed borehole.', 'Two 2,000-litre tanks on a 9 m stand, fed from the borehole.')
const RB_TANK_1 = rbDetail(RB_M1_02, '2-bedroom building water storage', { x: 45, y: 14, zoom: 3 }, 'Detail of sheet M1-02: a 3,000-litre PVC cold-water tank on a 9 m steel stanchion, fed from the proposed borehole.', 'A 3,000-litre tank on a 9 m stand.')
const RB_SEPTIC = rbDetail(RB_M2_11, 'Septic tank sizing', { x: 52, y: 72, zoom: 1.8 }, 'Detail of sheet M2-11: the septic-tank sizing table by number of users.', 'Tank size and desludging interval by number of users.')

export const PROJECTS: Project[] = [
  {
    slug: 'savora',
    title: 'Savora',
    discipline: 'studio',
    categories: ['Product'],
    type: 'Product design · Mobile app',
    summary:
      'A food-discovery and ordering app built around Meal Match: a short, guided flow that suggests a meal from your mood, the time of day and what you are craving.',
    problem: 'Finding food is easy. Deciding what actually sounds good is not: endless menus turn a simple decision into a frustrating one.',
    deliverables: ['High-fidelity screens', 'Figma prototype', 'Product film'],
    image: { src: '/assets/savora/brand-hero-1672.webp', alt: 'The Savora wordmark and tagline, “Find your next favourite meal”, surrounded by plated food.', width: 1672, height: 941 },
    video: { src: '/assets/savora/savora-film-720.mp4', poster: '/assets/savora/poster.jpg' },
    href: '/studio/savora',
  },
  {
    slug: 'residential-electrical-layout',
    title: 'Residential electrical layout',
    discipline: 'engineering',
    categories: ['Electrical design'],
    type: 'Electrical design · Building layout',
    summary:
      'An electrical floor plan for a home: lighting, socket and AC circuits run from a single distribution board, documented with a full symbol legend.',
    deliverables: ['Electrical floor plan', 'Symbol legend', 'Concept sketch'],
    image: {
      src: '/assets/electrical-plan.png',
      alt: 'Electrical floor plan of a home, with lighting circuits in red, socket circuits in blue and AC circuits in green running from a central distribution board, and a symbol legend.',
      width: 1774,
      height: 887,
      fit: 'contain',
      bg: '#ffffff',
    },
    href: '/works/residential-electrical-layout',
    study: {
      overview:
        'A complete electrical layout for a residence, covering bedrooms, bathrooms, living, dining and kitchen spaces. Every fitting, switch and outlet is placed on the plan and every run is colour-coded by circuit type, so the drawing can be read at a glance and built from.',
      process: [
        'Concept: an early hand-drawn sketch of how circuits leave the distribution board and run through the building.',
        'Layout: fittings, switches and outlets placed room by room on the floor plan.',
        'Circuits: lighting, socket and AC runs drawn from the distribution board and colour-coded.',
        'Documentation: a legend defining every symbol and line type used on the drawing.',
      ],
      circuits: true,
      compare: {
        wireframe: '/assets/drawing-structure.png',
        product: '/assets/electrical-plan.png',
        width: 1774,
        height: 887,
        wireframeAlt: 'Hand-drawn electrical concept sketch',
        productAlt: 'Finished electrical floor plan',
        caption: 'From the hand-drawn concept to the finished drawing. Drag the handle to compare.',
      },
    },
    engineering: {
      services: ['Electrical design', 'Lighting & power'],
      scope: [
        'Lighting layout and switching, room by room',
        'Socket outlets and extract fans',
        'Dedicated AC circuits',
        'Circuit routing from a single distribution board',
        'A legend defining every symbol and line type',
      ],
      challenge:
        'A home needs light and power in every room, all of it fed from one distribution board. The drawing has to place every fitting, switch and outlet where each room is actually used, keep the lighting, socket and AC circuits distinct from one another, and stay clear enough that whoever installs it can build from it without guesswork.',
      approach: [
        { title: 'Concept', text: 'An early hand-drawn sketch of how circuits leave the distribution board and run through the building.' },
        { title: 'Layout', text: 'Fittings, switches and outlets placed room by room on the floor plan.' },
        { title: 'Circuits', text: 'Lighting, socket and AC runs drawn from the distribution board and colour-coded.' },
        { title: 'Documentation', text: 'A legend defining every symbol and line type used on the drawing.' },
      ],
      documentation: [
        {
          ...PLAN_SHEET,
          title: 'Electrical floor plan',
          kind: 'Drawing',
          alt: 'The complete electrical floor plan: lighting circuits in red, socket circuits in blue and AC circuits in green, all running from the distribution board, with the symbol legend.',
          caption: 'The complete layout as issued: every room, fitting and circuit, with the legend.',
        },
        {
          src: '/assets/drawing-structure.png',
          width: 1774,
          height: 887,
          fit: 'contain',
          bg: '#ffffff',
          title: 'Concept sketch',
          kind: 'Sketch',
          alt: 'Hand-drawn concept sketch of circuit runs leaving the distribution boards and running through the building.',
          caption: 'The first, hand-drawn thinking: how the circuits leave the board and move through the building.',
        },
        {
          ...PLAN_SHEET,
          title: 'Distribution board',
          kind: 'Detail',
          focus: { x: 31.5, y: 70, zoom: 2.6 },
          alt: 'Detail of the electrical plan: the distribution board, with the lighting, socket and AC circuits leaving it.',
          caption: 'Every circuit starts here: the runs leaving the distribution board, by colour.',
        },
        {
          ...PLAN_SHEET,
          title: 'Kitchen services',
          kind: 'Detail',
          focus: { x: 63, y: 76, zoom: 2.4 },
          alt: 'Detail of the electrical plan: the kitchen, with its lighting, socket outlets and exhaust fan.',
          caption: 'The kitchen: downlights on the lighting circuit; outlets and the exhaust fan on the socket circuit.',
        },
        {
          ...PLAN_SHEET,
          title: 'Legend',
          kind: 'Detail',
          focus: { x: 90, y: 62, zoom: 1.6 },
          alt: 'Detail of the electrical plan: the legend of symbols and circuit line types.',
          caption: 'The legend: every symbol and line type on the drawing, defined once.',
        },
      ],
      unpublished: ['Architectural floor plan (without services)', 'Single-line diagram', 'Distribution board schedule'],
      systems: [
        { label: 'Lighting circuits', colour: '#e22020', items: ['Ceiling light (pendant)', 'Ceiling light (downlight)', 'Wall light', 'Switches: 1 gang, 2 gang, intermediate'], note: 'Drawn as red dashed runs.' },
        { label: 'Socket circuits', colour: '#1e50e6', items: ['Socket outlets: 13A, 15A, 20A', 'Exhaust fans'], note: 'Drawn as blue dashed runs.' },
        { label: 'AC circuits', colour: '#12a028', items: ['Dedicated air-conditioning circuits'], note: 'Drawn as green dashed runs.' },
        { label: 'Distribution board', colour: '#000010', items: ['One distribution board (DB)', 'The origin of every circuit on the plan'], note: 'Marked DB on the drawing.' },
      ],
      outcome: {
        src: '/assets/engineering/residence-2400.webp',
        width: 2400,
        height: 1200,
        bg: '#ffffff',
        title: 'The plan, visualised',
        kind: 'Visualisation',
        alt: 'An architectural cutaway render of the same house as the electrical plan, furnished: bedrooms, bathrooms and living room across the top; dining, entrance, store, kitchen and stair across the bottom.',
        caption: 'A rendered visualisation of the same floor plan as a furnished home: the space the drawing serves. It is a render, not a photograph of the completed building.',
        video: {
          src: '/assets/engineering/walkthrough/walkthrough-1280.mp4',
          srcSmall: '/assets/engineering/walkthrough/walkthrough-854.mp4',
          poster: '/assets/engineering/walkthrough/poster.jpg',
          width: 1280,
          height: 720,
          kind: 'Walkthrough',
          alt: 'An animated walkthrough of the residence at night, lit by the fittings on its electrical lighting layout: an overview of the whole plan with the lights coming on room by room, then the living room, dining area, a bedroom, the kitchen and the hall, and a final view of the whole plan lit.',
          caption:
            'A rendered walkthrough of the same floor plan at night, lit only by the fittings on the electrical drawing, at their drawing positions. It is a render, not footage of the completed building.',
        },
      },
      preview: {
        src: '/assets/engineering/residence-1600.webp',
        width: 1600,
        height: 800,
        alt: 'A rendered cutaway of the residence the electrical plan was drawn for.',
      },
    },
  },
  {
    slug: 'student-residential-facility',
    title: 'Electrical & Mechanical Services Design for a Student Residential Facility',
    discipline: 'engineering',
    categories: ['Electrical design', 'Mechanical services', 'Solar & power systems'],
    type: 'Electrical & mechanical services · Student residence',
    summary:
      'The services design for a two-storey student residence around a central courtyard: lighting, power, distribution and backup supply, cold and hot water, fire fighting and drainage, drawn as one twelve-sheet set.',
    deliverables: ['Electrical services layouts', 'Mechanical services layouts', 'Distribution board schedules', 'Legends and general notes'],
    image: {
      src: `${SRF}/e-02-1600.webp`,
      alt: 'Typical floor lighting layout of a student residence: rooms around a central courtyard, each with its lighting and fan points.',
      width: 1600,
      height: 1112,
      fit: 'contain',
      bg: '#ffffff',
    },
    href: '/works/student-residential-facility',
    study: {
      overview:
        'A complete services design for a student residence. The building has two floors of rooms arranged around a central courtyard, each room with its own WC. The drawings cover both halves of the job: the electrical services (where every light, fan, socket and water heater goes, and how each is fed and protected) and the mechanical services (how water reaches every room, how the fire hose reels are supplied, and how waste leaves the building).',
    },
    outcome:
      'Twelve drawing sheets that set out the building’s electrical and mechanical services together: what goes where, how it is fed, and what size each cable and pipe is. This page presents the design drawings. It does not describe construction or installation.',
    engineering: {
      services: ['Electrical design', 'Mechanical services', 'Lighting & power', 'Solar & power systems'],
      client: 'Private Client — Residential Development',
      designedBy: 'Pelumi Kehinde · Aurel Engineering',
      hero: SRF_E02,
      labels: {
        overview: { title: 'What the drawings cover.' },
        approach: { label: 'Engineering assessment', title: 'How the building is served.' },
        drawings: { label: 'Technical documentation', title: 'Twelve sheets, two disciplines.' },
        outcome: { title: 'A coordinated services set.' },
      },
      scope: [
        'Lighting and ceiling-fan points, with switching',
        'Socket outlets and water-heater points',
        'Distribution boards on each floor, with schedules and load analysis',
        'Mains and standby generator, through a changeover switch',
        'Inverter and solar backup for essential points',
        'Cold and hot water to every room',
        'Fire-fighting supply to hose reels',
        'Soil, waste and rainwater drainage',
        'Legends and general notes for both disciplines',
      ],
      requirements: [
        'Light, ceiling fans and power in every room, on a layout that repeats from floor to floor.',
        'Hot water in every room, from a water heater on its own circuit.',
        'Reading lights and selected sockets kept on a backup supply, from an inverter charged by solar panels.',
        'A standby generator alongside the mains.',
        'Water from a borehole, stored on site and delivered to both floors.',
        'Fire hose reels on both floors, with their own supply pipe.',
        'Drainage from every WC, basin and shower to manholes, a septic tank and a soakaway.',
      ],
      approach: [
        { title: 'Repeat the typical floor', text: 'Both floors share the same room layout, so one lighting layout and one power layout serve both, and every room is fed the same way.' },
        { title: 'Split the boards', text: 'Each floor has boards A and B on the mains and generator supply, and boards A1 and B1 on the inverter. Every board has its own schedule and load analysis.' },
        { title: 'Back up the essentials', text: 'Reading lights and selected sockets are wired to the inverter boards, fed by a hybrid inverter with a 5 kWh lithium (LiFePO4) battery and solar panels on the roof.' },
        { title: 'Store, pump, distribute', text: 'Borehole water fills ground-level tanks; a duty and standby pump lifts it to overhead tanks on an 8 m stand, which supply both floors.' },
      ],
      designs: [
        {
          id: 'electrical',
          label: 'Electrical design',
          title: 'Light, power and backup, room by room.',
          intro:
            'The electrical drawings place every fitting and outlet, show which circuit feeds it, and set out how the boards are supplied and protected. Circuit labels on the plans, such as L-1A or P-2B, tie each point back to its line in a board schedule.',
          colour: '#e22020',
          points: [
            { title: 'Lighting and fans', text: 'LED ceiling, bulkhead and toilet fittings, ceiling fans with regulators, and adjustable wall-mounted reading lights on the inverter supply.' },
            { title: 'Power', text: '13A switched sockets, single and double, some on the inverter supply, with a switch and supply point for each room’s water heater.' },
            { title: 'Distribution', text: 'Main boards A and B are 4-way TP&N MCCB boards; boards A1 and B1 on the inverter each have an ELCB. Each schedule lists every circuit’s MCB rating, load and cable size.' },
            { title: 'Supply and backup', text: 'The mains and a proposed 100 kVA soundproof generator meet at a changeover switch. A 3.5 kVA hybrid inverter, a 5 kWh LiFePO4 battery and six 550 W solar panels feeds the inverter boards.' },
          ],
          sheets: [SRF_E02, SRF_E03, SRF_D_SCHEDULE, SRF_D_SOLAR, SRF_D_CHANGEOVER],
          legend: [
            'Bulkhead fitting, 10W LED',
            'Ceiling-mounted fitting, 10W LED',
            'Toilet fitting, 6W LED',
            'Ceiling fan with regulator',
            'Wall-mounted reading light, 10W LED, on inverter',
            '5A switches: 1-gang and 2-gang, 1-way and 2-way',
            '13A switched sockets, single and double',
            'Water-heater switch and point',
            'Distribution board with ELCB',
            'Low-voltage panel',
          ],
        },
        {
          id: 'mechanical',
          label: 'Mechanical design',
          title: 'Water in, fire protection, waste out.',
          intro:
            'The mechanical drawings cover the plumbing on each floor: cold and hot water to every WC, basin and shower, a fire-fighting supply to the hose reels, and soil, waste and rainwater drainage. Every pipe run is marked with its size and material.',
          colour: '#1e50e6',
          points: [
            { title: 'Storage and pumping', text: 'Four 3,000-litre ground tanks on a 1.2 m base, a duty and standby transfer pump, and four 3,000-litre overhead tanks on an 8 m steel stand, fed from a proposed borehole.' },
            { title: 'Cold and hot water', text: 'uPVC cold-water pipes and copper hot-water pipes to each room’s fittings, sized run by run.' },
            { title: 'Fire fighting', text: 'A dedicated uPVC fire hose reel pipe serving hose reels on both floors, with 6 kg dry-powder extinguishers.' },
            { title: 'Drainage', text: '100 mm soil and 50 mm waste pipes to 600 × 600 mm manholes, 200 mm rainwater pipes to the side drain, and a septic tank and soakaway pit, to be sited on site.' },
          ],
          sheets: [SRF_M02, SRF_M03, SRF_D_TANKS, SRF_D_DRAINS],
          legend: [
            'WC with cistern',
            'Wash hand basin',
            'Shower tray with pole',
            'Water heater',
            'Gate valve',
            'Fire hose reel',
            '6 kg DCP fire extinguisher',
            'PVC water storage tank',
            '600 × 600 mm sandcrete manhole',
            '50 mm PVC floor drain',
            'Soil, waste, cold-water, hot-water and fire-protection pipes',
          ],
        },
      ],
      board: {
        after: 'electrical',
        title: 'One board, taken apart.',
        intro:
          'Distribution board A on sheet E-05, step by step. Each step keeps the real drawing and washes back everything outside one group of circuits, so you can follow how the board is organised. Every circuit, rating and cable size here is read from its schedule.',
        source: 'Sheet E-05 · distribution board A',
        width: 2400,
        height: 1451,
        steps: [
          {
            id: 'complete',
            label: 'Complete board',
            heading: 'Distribution board A, as drawn.',
            colour: '#3a3f4b',
            base: `${SRF}/db-a-board`,
            alt: 'Distribution board A on sheet E-05: the supply from the sub-panel through a 60A TPN ELCB, the 4-way TP&N MCCB board, and its schedule of lighting, socket and water-heater circuits with ratings, phases and cable sizes.',
            text: 'Board A is one of the two main boards on each floor. Its schedule lists every outgoing circuit with its breaker, its phase and its cable. The drawing notes the same board for the first floor, and board B carries an identical schedule for its own circuits (L-1B, P-1B, WH-1B and so on).',
          },
          {
            id: 'lighting',
            label: 'Lighting circuits',
            heading: 'Three lighting circuits.',
            colour: '#e22020',
            base: `${SRF}/db-a-lighting`,
            alt: 'Board A schedule with the lighting columns L-1A, L-2A and L-3A highlighted in red and the rest washed back.',
            text: 'The lighting and fan points on the typical-floor layout are labelled with the circuit that feeds them, and those labels lead back here.',
            callouts: [
              { x: 45.3, y: 51.2, text: 'Circuits L-1A, L-2A and L-3A' },
              { x: 45.3, y: 55.9, text: 'Each protected by a 10A MCB' },
              { x: 45.3, y: 81.7, text: 'Loaded on the red phase (L-1A, L-3A) and the blue phase (L-2A)' },
              { x: 45.3, y: 94.4, text: 'Wired in 2 × 1.5 mm² single-core PVC copper cable' },
            ],
            detail: SRF_PLAN_L,
          },
          {
            id: 'socket',
            label: 'Socket circuits',
            heading: 'Three ring-main socket circuits.',
            colour: '#1e50e6',
            base: `${SRF}/db-a-socket`,
            alt: 'Board A schedule with the socket columns P-1A, P-2A and P-3A highlighted in blue and the rest washed back.',
            text: 'The 13A socket outlets are wired as ring circuits, as the general notes require, and labelled P-1A to P-3A on the power layout.',
            callouts: [
              { x: 54.7, y: 51.2, text: 'Circuits P-1A, P-2A and P-3A' },
              { x: 54.7, y: 55.9, text: 'Each protected by a 30A MCB' },
              { x: 54.7, y: 87.4, text: 'All three on the blue phase' },
              { x: 54.7, y: 94.4, text: '13A ring mains to the socket outlets, in 3 × 2.5 mm² single-core PVC copper cable' },
            ],
            detail: SRF_PLAN_P,
          },
          {
            id: 'heater',
            label: 'Water-heater circuits',
            heading: 'Seven water-heater circuits.',
            colour: '#e08a00',
            base: `${SRF}/db-a-heater`,
            alt: 'Board A schedule with the water-heater columns WH-1A to WH-7A highlighted in orange and the rest washed back.',
            text: 'Each water heater has a circuit of its own, with its own switch and supply point in the room, as defined in the legend.',
            callouts: [
              { x: 76.5, y: 51.2, text: 'Circuits WH-1A to WH-7A, one per water heater' },
              { x: 76.5, y: 55.9, text: 'Each protected by a 30A MCB' },
              { x: 76.5, y: 81.7, text: 'Spread across all three phases: red, yellow and blue' },
              { x: 76.5, y: 94.4, text: 'Feeding the water-heater outlets in 3 × 2.5 mm² single-core PVC copper cable' },
            ],
            detail: SRF_PLAN_P,
            note: 'No air-conditioning circuits: none appear on this board’s schedule or on the power layout. The board’s three circuit types are lighting, sockets and water heaters.',
          },
          {
            id: 'board',
            label: 'Distribution board',
            heading: 'How the board is fed and organised.',
            colour: '#06B211',
            base: `${SRF}/db-a-board-feed`,
            alt: 'Board A with its supply highlighted in green (the cable from the sub-panel, the 60A TPN ELCB and the board title), the phase load rows highlighted, and the spare ways outlined in grey.',
            text: 'The board takes its supply from the sub-panel and spreads its circuits across the three phases, with a load total for each phase and spare ways left free.',
            callouts: [
              { x: 23.5, y: 18.5, text: 'Supply from the sub-panel in 1c × 16 mm² PVC copper cable (4 nos)' },
              { x: 70.5, y: 26, text: 'Incoming protection: a 60A TPN ELCB' },
              { x: 37, y: 37.6, text: 'A 4-way TP&N MCCB distribution board' },
              { x: 84.3, y: 47, text: 'Spare ways, left free' },
              { x: 16, y: 60, text: '1c × 6 mm² single-core cable to earth' },
              { x: 97.5, y: 81.5, text: 'The load on each phase (red, yellow, blue), totalled in the last column' },
            ],
          },
          {
            id: 'connected',
            label: 'Everything together',
            heading: 'The complete board, connected.',
            colour: '#3a3f4b',
            base: `${SRF}/db-a-connected`,
            alt: 'Board A with every group marked at once: lighting in red, sockets in blue, water heaters in orange, and the supply in green.',
            text: 'Every group at once, beneath the supply that feeds them: lighting in red, sockets in blue, water heaters in orange. On the same sheet, the main panel has an outgoing way for boards A and B on each floor, and is supplied from the mains or a standby generator through a changeover switch.',
            detail: SRF_D_CHANGEOVER,
          },
        ],
      },
      comparison: {
        left: SRF_E02,
        right: SRF_M02,
        caption: 'The same building, two services: the typical-floor lighting layout beside the ground-floor water and fire-fighting layout.',
      },
      documentation: [
        SRF_E00, SRF_E01, SRF_E02, SRF_E03, SRF_E04, SRF_E05,
        SRF_M00, SRF_M01, SRF_M02, SRF_M03, SRF_M04, SRF_M05,
        SRF_D_SCHEDULE, SRF_D_SOLAR, SRF_D_CHANGEOVER, SRF_D_TANKS, SRF_D_DRAINS,
      ],
      delivered: [
        'Six electrical sheets: cover, legend and notes, lighting and fan layout, power layout, and two distribution board schematics',
        'Six mechanical sheets: cover, legend and notes, and water, fire-fighting and drainage layouts for both floors',
        'Distribution board schedules with load analysis for every board',
        'Reissued in 2026 under Aurel Engineering for this portfolio; the technical content is as originally drawn',
      ],
      film: { caption: 'A film of this project is in production.' },
      pendingVisuals: ['Architectural visualisation: exterior', 'Architectural visualisation: courtyard', 'Architectural visualisation: a typical room'],
    },
  },
  {
    slug: 'residential-development-services',
    title: 'Electrical & Mechanical Services Design for a Residential Development',
    discipline: 'engineering',
    categories: ['Electrical design', 'Mechanical services'],
    type: 'Electrical & mechanical services · Four duplexes',
    summary:
      'The services design for a terrace of four two-storey duplexes: lighting, power, air conditioning, distribution and backup supply, cold and hot water, fire extinguishers and drainage, drawn as one sixteen-sheet set.',
    deliverables: ['Electrical services layouts', 'Mechanical services layouts', 'Distribution board schedules', 'Septic tank and soakaway details'],
    image: {
      src: `${RD}/e-03-1600.webp`,
      alt: 'Ground floor power layout of four duplexes, with sockets, AC, water-heater and cooker outlets labelled by circuit.',
      width: 1600,
      height: 1141,
      fit: 'contain',
      bg: '#ffffff',
    },
    href: '/works/residential-development-services',
    study: {
      overview:
        'A complete services design for a residential development of four two-storey duplexes, built as one terrace. Every duplex is laid out the same way, with its own pair of distribution boards. The drawings cover both halves of the job: the electrical services (lighting, sockets, television and telephone points, water heaters, cooker and air-conditioning outlets, and how each circuit is fed and protected) and the mechanical services (cold and hot water, fire extinguisher points, split-unit air-conditioner positions, drainage, and the septic tank and soakaway).',
    },
    outcome:
      'Sixteen drawing sheets that set out the electrical and mechanical services of four duplexes together: what goes where, how it is fed, and what size each cable and pipe is. This page presents the design drawings. It does not describe construction or installation.',
    engineering: {
      services: ['Electrical design', 'Mechanical services', 'Lighting & power'],
      client: 'Private Client — Residential Development',
      designedBy: 'Pelumi Kehinde · Aurel Engineering',
      hero: RD_E03,
      labels: {
        overview: { title: 'What the drawings cover.' },
        approach: { label: 'Engineering assessment', title: 'How each duplex is served.' },
        drawings: { label: 'Technical documentation', title: 'Sixteen sheets, two disciplines.' },
        outcome: { title: 'A coordinated services set.' },
      },
      scope: [
        'Lighting and fan points on both floors',
        'Socket outlets, including outlets on the inverter supply',
        'Television and telephone/intercom points',
        'Water-heater, cooker and air-conditioning outlets',
        'Two distribution boards per duplex, with schedules and load analysis',
        'Mains, pre-paid meter, generator and inverter changeovers',
        'Cold and hot water from a borehole and overhead storage',
        'Fire extinguisher points',
        'Split-unit air-conditioner positions',
        'Soil and waste drainage, septic tank and soakaway',
        'Legends for both disciplines',
      ],
      requirements: [
        'Light, fans and power in every room of four identical duplexes.',
        'Split-unit air conditioners on both floors, each on a circuit of its own.',
        'Water heaters and a cooker control unit, each on a circuit of its own.',
        'Lighting and a socket ring kept on an inverter supply, through a changeover.',
        'A generator as an alternative to the mains, through a changeover.',
        'Water from a borehole, stored overhead and piped to every kitchen and bathroom.',
        'Fire extinguishers on both floors.',
        'Drainage from every fitting to a septic tank and soakaway.',
      ],
      approach: [
        { title: 'One duplex, four times', text: 'The four duplexes share one layout, so each is drawn and fed the same way: boards A to D on the ground floor and A1 to D1 above.' },
        { title: 'Two boards per duplex', text: 'A ground-floor and a first-floor board, each a 4-way TP&N MCCB board with its own schedule, phase balance and load analysis.' },
        { title: 'Back up what matters', text: 'On every board the red phase, carrying the lighting and one socket ring, is marked “on inverter”, with a changeover to the proposed inverter source.' },
        { title: 'Water from the ground up', text: 'A borehole fills two 3,000-litre tanks on a 7 m steel stand, which supply every fitting in uPVC; hot water runs in copper.' },
      ],
      designs: [
        {
          id: 'electrical',
          label: 'Electrical design',
          title: 'Light, power and air conditioning, duplex by duplex.',
          intro:
            'The electrical drawings place every fitting and outlet on both floors, label each with its circuit, and show how the boards are fed and protected. A label such as L-1A or AC-1B ties each point to a line in its board’s schedule; the letter says which duplex it belongs to.',
          colour: '#e22020',
          points: [
            { title: 'Lighting', text: 'Chandeliers, wall brackets, and ceiling-recessed and bulkhead LED fittings, on 5A one- and two-gang switches.' },
            { title: 'Power and communication', text: '13A switched sockets (some on the inverter), 15A switched sockets, and television and telephone/intercom points.' },
            { title: 'Dedicated outlets', text: '20A double-pole switches for the split-unit air conditioners, water-heater switches and points, and a cooker control unit.' },
            { title: 'Supply and backup', text: 'Each duplex is supplied from the nearest mains through a 200A fuse and a pre-paid meter, with a 100A TPN changeover to a generator and a 60A SPN changeover to a proposed inverter.' },
          ],
          sheets: [RD_E02, RD_E03, RD_PLAN_DB, RD_FF],
          legend: [
            'Chandelier fitting',
            'Wall bracket, 10W LED',
            'Ceiling-recessed fitting, 4W and 10W LED',
            'Bulkhead fitting, 10W LED',
            '5A switches: 1-gang and 2-gang, 1-way and 2-way',
            '13A switched sockets, single and double (also on inverter)',
            '15A switched socket',
            '20A DP switch for split-unit AC',
            'Television socket',
            'Telephone/intercom socket',
            'Water-heater switch and point',
            'Cooker control unit',
            'TP&N distribution board with ELCB',
            'Changeover and gear switches',
          ],
        },
        {
          id: 'mechanical',
          label: 'Mechanical design',
          title: 'Water, air conditioning and drainage.',
          intro:
            'The mechanical drawings cover the plumbing and air conditioning on each floor: cold and hot water to every fitting, fire extinguisher points, split-unit air-conditioner positions, and soil and waste drainage to a septic tank and soakaway. Pipe sizes and materials are marked on every run.',
          colour: '#1e50e6',
          points: [
            { title: 'Water supply', text: 'A 25 mm uPVC supply from a proposed borehole to two 3,000-litre PVC tanks on a 7 m steel stand, then uPVC cold-water and copper hot-water pipes to each fitting.' },
            { title: 'Air conditioning', text: '1.5 hp split-unit air conditioners on both floors, powered from the dedicated 20A AC circuits on the electrical sheets.' },
            { title: 'Fire safety', text: 'Dry-powder (DCP) fire extinguisher points on both floors.' },
            { title: 'Drainage', text: '100 mm PVC soil and 50 mm PVC waste pipes to 600 × 600 mm sandcrete manholes, a 2.8 × 1.8 × 1.8 m septic tank and a 1.8 × 1.8 × 1.8 m soakaway pit, to be sited on site.' },
          ],
          sheets: [RD_M02, RD_M04, RD_TANKS, RD_AC_UNIT, RD_SEPTIC_NOTE, RD_SEPTIC],
          legend: [
            'Split-unit air conditioner',
            'WC with cistern',
            'Wash hand basin',
            '1200 mm double-bowl sink',
            'Water heater',
            'Gate valve',
            'DCP fire extinguisher',
            'PVC cold-water tank',
            '600 × 600 mm sandcrete manhole',
            '50 mm PVC floor drain',
            'Septic tank and soakaway pit',
            '9″ expeller fan',
            'Hot-water, cold-water, soil and waste-water pipes',
          ],
        },
      ],
      board: {
        after: 'mechanical',
        label: 'Distribution & circuit systems',
        title: 'One board, taken apart.',
        intro:
          'Distribution board A, the ground-floor board of the first duplex, on sheet E-06. Each step keeps the real drawing and washes back everything outside one group of circuits. Every circuit, rating, cable size and load here is read from its schedule. The schedule is drawn in pale grey on the sheet, so these views are darkened to make it readable.',
        source: 'Sheet E-06 · distribution board A',
        width: 2400,
        height: 2533,
        steps: [
          {
            id: 'complete',
            label: 'Complete board',
            heading: 'Distribution board A, as drawn.',
            colour: '#3a3f4b',
            base: `${RD}/db-a-board`,
            alt: 'Distribution board A on sheet E-06: the supply from the nearest mains through a 60A TPN ELCB, the 4-way TP&N MCCB board, and its schedule of twelve circuits with ratings, phases, loads and cable sizes, and the maximum demand below.',
            text: 'Board A is the ground-floor board of the first duplex; the drawing notes that boards B, C and D are the same. It is a 4-way TP&N MCCB board: four three-phase ways, twelve single circuits, each with its breaker, phase, load and cable in the schedule.',
          },
          {
            id: 'lighting',
            label: 'Lighting circuits',
            heading: 'Two lighting circuits.',
            colour: '#e22020',
            base: `${RD}/db-a-lighting`,
            alt: 'Board A schedule with the lighting columns L-1A and L-2A highlighted in red and the rest washed back.',
            text: 'The ground-floor lighting of the first duplex runs on two circuits. Both sit on the red phase, the one marked “on inverter”.',
            callouts: [
              { x: 47.6, y: 42.8, text: 'Circuits L-1A and L-2A' },
              { x: 47.6, y: 46.9, text: 'Each on a 10A MCB' },
              { x: 47.6, y: 67.4, text: 'Both on the red phase, marked “on inverter”' },
              { x: 47.6, y: 79.7, text: 'Wired in 2 × 1.5 mm² single-core PVC copper cable' },
            ],
            detail: RD_PLAN_L,
          },
          {
            id: 'socket',
            label: 'Socket circuits',
            heading: 'Two ring-main socket circuits.',
            colour: '#1e50e6',
            base: `${RD}/db-a-socket`,
            alt: 'Board A schedule with the socket columns P-2A and P-1A highlighted in blue and the rest washed back.',
            text: 'The 13A socket outlets are wired as two ring mains. One of them, P-1A, shares the red phase with the lighting.',
            callouts: [
              { x: 73.5, y: 42.8, text: 'Circuits P-2A and P-1A, 13A ring mains to the socket outlets' },
              { x: 73.5, y: 46.9, text: 'Each on a 30A MCB' },
              { x: 73.5, y: 67.4, text: 'P-1A on the red phase, P-2A on the blue phase' },
              { x: 73.5, y: 79.7, text: 'Wired in 3 × 2.5 mm² single-core PVC copper cable' },
            ],
            detail: RD_PLAN_P,
          },
          {
            id: 'ac',
            label: 'AC circuits',
            heading: 'A dedicated air-conditioning circuit.',
            colour: '#0e96aa',
            base: `${RD}/db-a-ac`,
            alt: 'Board A schedule with the air-conditioning column AC-1A highlighted in teal and the rest washed back.',
            text: 'The ground floor’s split-unit air conditioner has a circuit of its own, with a heavier cable than the socket rings and a 20A double-pole switch at the outlet. Upstairs, board A1 has two such circuits, AC-1A1 and AC-2A1, also on 20A MCBs.',
            callouts: [
              { x: 77.8, y: 42.8, text: 'Circuit AC-1A' },
              { x: 77.8, y: 46.9, text: 'On a 20A MCB' },
              { x: 77.8, y: 67.4, text: 'On the yellow phase' },
              { x: 77.8, y: 79.7, text: '20A DP switched outlet for the AC, in 3 × 4.0 mm² single-core PVC copper cable' },
            ],
            detail: RD_AC_UNIT,
          },
          {
            id: 'other',
            label: 'Water heater and cooker',
            heading: 'Two heavy-duty outlets.',
            colour: '#e08a00',
            base: `${RD}/db-a-other`,
            alt: 'Board A schedule with the water-heater column WH-1A and cooker column CCU-1A highlighted in orange and the rest washed back.',
            text: 'The water heater and the cooker each have a circuit of their own. The water heater is wired in 3 × 2.5 mm² cable; the cooker in the heaviest cable on the board.',
            callouts: [
              { x: 56.2, y: 42.8, text: 'WH-1A, the water-heater outlet, on the blue phase' },
              { x: 64.9, y: 42.8, text: 'CCU-1A, the cooker control unit, on the yellow phase' },
              { x: 64.9, y: 46.9, text: 'Each on a 30A MCB' },
              { x: 64.9, y: 79.7, text: 'CCU-1A in 3 × 6.0 mm² single-core PVC copper cable' },
            ],
          },
          {
            id: 'board',
            label: 'Distribution board',
            heading: 'How the board is fed and organised.',
            colour: '#06B211',
            base: `${RD}/db-a-arrangement`,
            alt: 'Board A with its supply highlighted in green (from the nearest mains, the 1c × 10 mm² cable, the 60A TPN ELCB and the board title), the phase load rows and the maximum demand highlighted, and the five spare ways outlined in grey.',
            text: 'The circuits are spread across the three phases, with five ways left spare. As drawn, the phase loads are red 624 W, yellow 3,500 W and blue 2,950 W.',
            callouts: [
              { x: 48.3, y: 5.1, text: 'Supply from the nearest mains' },
              { x: 6.2, y: 14.1, text: '1c × 10 mm² PVC copper cable (4 nos) into the board' },
              { x: 67.7, y: 25.3, text: 'Incoming protection: a 60A TPN ELCB' },
              { x: 28.2, y: 33.9, text: 'A 4-way TP&N MCCB distribution board' },
              { x: 9.3, y: 62.9, text: 'The load on each phase; the red phase is marked “on inverter”' },
              { x: 78.8, y: 42.8, text: 'Five spare ways, left free' },
              { x: 10.9, y: 85.1, text: 'Maximum demand 7,074 W at 415 V and 0.8 power factor: 12.30 A' },
            ],
          },
          {
            id: 'supply',
            label: 'Supply chain',
            heading: 'From the mains to the boards.',
            colour: '#06B211',
            base: `${RD}/db-supply`,
            width: 2400,
            height: 2358,
            alt: 'The supply diagram on sheet E-06: from the nearest mains through a 200A fuse and base, aluminium cable and a pre-paid meter, a 100A TPN knife-switch change-over with the generator set, a 100A TPN gear switch, 60A TPN ELCBs and boards DB-A and DB-A1, with a 60A SPN knife-switch change-over and gear switch to and from the proposed inverter source.',
            text: 'The left half of sheet E-06 shows how each duplex is supplied, typical for all four. The mains and a generator meet at one changeover; a second changeover connects the proposed inverter.',
            callouts: [
              { x: 10.9, y: 90.5, text: 'Supply from the nearest mains' },
              { x: 46.8, y: 78.9, text: 'A 200A fuse and base' },
              { x: 47.0, y: 86.7, text: '25.0 mm aluminium cable' },
              { x: 11.3, y: 73.0, text: 'A pre-paid meter' },
              { x: 7.3, y: 49.7, text: 'A 100A TPN knife-switch change-over to the generator set' },
              { x: 18.7, y: 43.6, text: 'A 100A TPN gear switch' },
              { x: 23.9, y: 33.3, text: 'A 60A TPN ELCB for each board' },
              { x: 50.6, y: 19.4, text: 'Boards DB-A (ground floor) and DB-A1 (first floor)' },
              { x: 71.3, y: 57.8, text: 'A 60A SPN knife-switch change-over to and from the proposed inverter source' },
              { x: 73.4, y: 49.5, text: 'A 60A SPN gear switch' },
            ],
            detail: RD_PLAN_DB,
          },
          {
            id: 'connected',
            label: 'Everything together',
            heading: 'The complete board, connected.',
            colour: '#3a3f4b',
            base: `${RD}/db-a-connected`,
            alt: 'Board A with every group marked at once: lighting in red, sockets in blue, AC in teal, water heater and cooker in orange, and the supply in green.',
            text: 'Every group at once: lighting in red, sockets in blue, AC in teal, water heater and cooker in orange, and the supply in green. The first-floor board, A1, follows the same pattern with two lighting circuits, two socket rings, two water heaters and two AC circuits; its maximum demand is 9,416 W, drawing 16.37 A.',
            detail: RD_FF,
          },
        ],
      },
      comparison: {
        left: RD_E03,
        right: RD_M04,
        caption: 'The same ground floor, two services: the power layout with its AC outlets beside the mechanical layout with the split units they feed.',
      },
      documentation: [
        RD_E00, RD_E01, RD_E02, RD_E03, RD_E04, RD_E05, RD_E06,
        RD_M00, RD_M01, RD_M02, RD_M03, RD_M04, RD_M05, RD_M06, RD_M07, RD_M08,
        RD_PLAN_DB, RD_FF, RD_TANKS, RD_AC_UNIT, RD_SEPTIC_NOTE, RD_SEPTIC,
      ],
      delivered: [
        'Seven electrical sheets: cover, legend, lighting and power layouts for both floors, and the distribution board schematic',
        'Nine mechanical sheets: cover, legend, water, drainage and air-conditioning layouts for both floors, and septic tank, soakaway and manhole details',
        'Board schedules with load analysis for the ground and first floor of each duplex',
        'Reissued in 2026 under Aurel Engineering for this portfolio; the technical content is as originally drawn, with board A1’s current set to its calculated value (16.37 A)',
      ],
      film: { caption: 'A film of this project is in production.' },
      pendingVisuals: ['Architectural visualisation: the terrace', 'Architectural visualisation: a typical living room', 'Architectural visualisation: a typical bedroom'],
    },
  },
  {
    slug: 'residential-building-services',
    title: 'Electrical & Mechanical Services Design for a Residential Building',
    discipline: 'engineering',
    categories: ['Electrical design', 'Mechanical services'],
    type: 'Electrical & mechanical services · Duplex and 2-bedroom building',
    summary:
      'The services design for two buildings on one site, a duplex over three floors and a single-storey 2-bedroom building: lighting on inverter boards, power and air conditioning on the mains, solar fence lighting, water, fire extinguishers and drainage, drawn as one thirty-three-sheet set.',
    deliverables: ['Electrical services layouts', 'Mechanical services layouts', 'Distribution board schedules', 'External lighting', 'Septic tank and soakaway details'],
    image: {
      src: `${RB}/e2-03-1600.webp`,
      alt: 'Ground floor power layout of the duplex, with sockets, AC, water-heater and cooker outlets labelled by circuit.',
      width: 1600,
      height: 1133,
      fit: 'contain',
      bg: '#ffffff',
    },
    href: '/works/residential-building-services',
    study: {
      overview:
        'A complete services design for two buildings on one site: a duplex over a ground, first and pent floor, and a single-storey 2-bedroom building. Both are designed the same way, with heavy loads on boards fed from the mains and lighting on boards fed from an inverter. The drawings cover the electrical services (lighting, sockets, television and telephone points, air-conditioning, water-heater and cooker outlets, solar fence lighting, and how every circuit is fed and protected) and the mechanical services (cold and hot water, fire extinguisher points, air-conditioner positions, drainage, and the septic tank and soakaway).',
    },
    outcome:
      'Thirty-three drawing sheets that set out the electrical and mechanical services of two buildings together: what goes where, how it is fed, and what size each cable and pipe is. This page presents the design drawings. It does not describe construction or installation.',
    engineering: {
      services: ['Electrical design', 'Mechanical services', 'Lighting & power'],
      client: 'Private Client — Residential Development',
      designedBy: 'Pelumi Kehinde · Aurel Engineering',
      hero: RB_E2_03,
      labels: {
        overview: { title: 'What the drawings cover.' },
        approach: { label: 'Engineering assessment', title: 'How the buildings are served.' },
        drawings: { label: 'Technical documentation', title: 'Thirty-three sheets, two buildings.' },
        outcome: { title: 'A coordinated services set.' },
      },
      scope: [
        'Lighting points for both buildings and every floor of the duplex',
        'Socket, television and telephone/intercom points',
        'Air-conditioning, water-heater and cooker outlets',
        'Mains and inverter distribution boards, with schedules and load analysis',
        'Mains, pre-paid meter, generator and inverter changeovers',
        'Solar outdoor fence lighting',
        'Cold and hot water from a borehole and overhead storage',
        'Fire extinguisher points',
        'Split-unit and floor-standing air-conditioner positions',
        'Soil and waste drainage, septic tank and soakaway details',
        'Legends for both disciplines and both buildings',
      ],
      requirements: [
        'Light, power and air conditioning for two buildings: a duplex over three floors and a single-storey 2-bedroom building.',
        'Lighting on a backup supply, through inverter boards.',
        'Air conditioning, water heaters and a cooker, each on circuits of their own.',
        'A generator as an alternative to the mains, switched in a generator house.',
        'Solar lighting along the site fence.',
        'Water from a borehole, stored overhead for each building.',
        'Fire extinguishers on every floor.',
        'Drainage to manholes, a septic tank and a soakaway.',
      ],
      approach: [
        { title: 'Two buildings, one approach', text: 'Each building has boards on the mains for heavy loads and boards on the inverter for lighting and some sockets.' },
        { title: 'Split by supply', text: 'In the duplex, boards A and B on the mains carry the sockets, water heaters, cooker and air conditioning; A1, B1 and C on the inverter carry all the lighting.' },
        { title: 'Two changeovers', text: 'The mains and a generator meet at a 200A changeover in the generator house; a 100A changeover brings in the proposed inverter.' },
        { title: 'Water from the ground up', text: 'A borehole fills overhead tanks on 9 m steel stands, one set per building, which supply every fitting.' },
      ],
      designs: [
        {
          id: 'electrical',
          label: 'Electrical design',
          title: 'Mains for the heavy loads, inverter for the light.',
          intro:
            'The electrical drawings place every fitting and outlet in both buildings, label each with its circuit, and show how the boards are fed and protected. The end of each label names its board: L-1A1 is on inverter board A1, AC-1A on mains board A, L-1C on the pent floor’s board C.',
          colour: '#e22020',
          points: [
            { title: 'Lighting', text: 'Chandeliers, wall brackets, and ceiling-recessed and bulkhead LED fittings on 5A switches, with solar top-fence lights along the site boundary.' },
            { title: 'Power and communication', text: '13A switched sockets, some on the inverter, and television and telephone/intercom points.' },
            { title: 'Dedicated outlets', text: '20A double-pole switches for the air conditioners, water-heater switches and points, and cooker control units.' },
            { title: 'Supply and backup', text: 'The mains comes in through a 200A fuse and a pre-paid meter, with a changeover to a generator; a second changeover connects a proposed inverter for the inverter boards.' },
          ],
          sheets: [RB_E2_02, RB_E2_03, RB_FENCE, RB_E1_DB],
          legend: [
            'Chandelier fitting',
            'Wall bracket, 10W LED',
            'Ceiling-recessed fitting, 4W and 10W LED',
            'Bulkhead fitting, 10W LED',
            'Solar outdoor top-fence lighting fitting',
            '5A switches: 1-gang and 2-gang, 1-way and 2-way',
            '13A switched sockets, single and double (also on inverter)',
            '20A DP switch for split-unit AC',
            'Television socket',
            'Telephone/intercom socket',
            'Water-heater switch and point',
            'Cooker control unit',
            'TP&N distribution board with ELCB',
            'Changeover switch',
          ],
        },
        {
          id: 'mechanical',
          label: 'Mechanical design',
          title: 'Water, air conditioning and drainage, for both buildings.',
          intro:
            'The mechanical drawings cover the plumbing and air conditioning on every floor of both buildings: cold and hot water to every fitting, fire extinguisher points, air-conditioner positions, and soil and waste drainage, with septic tank and soakaway details. Pipe sizes and materials are marked on every run.',
          colour: '#1e50e6',
          points: [
            { title: 'Water supply', text: 'Both buildings are fed from a proposed borehole: the duplex through two 2,000-litre tanks and the 2-bedroom building through a 3,000-litre tank, each on a 9 m steel stand. uPVC cold-water and copper hot-water pipes run to the fittings.' },
            { title: 'Air conditioning', text: 'Positions for 1.5 hp split units and a 3.0 hp floor-standing unit, matched by dedicated 20A AC circuits on the electrical sheets.' },
            { title: 'Fire safety', text: 'Dry-powder (DCP) fire extinguisher points on every floor.' },
            { title: 'Drainage', text: 'Soil and waste pipes to 600 × 600 mm sandcrete manholes, with septic tank, soakaway and manhole details and a sizing table by number of users.' },
          ],
          sheets: [RB_M2_02, RB_M2_04, RB_TANKS, RB_TANK_1, RB_AC_UNITS, RB_SEPTIC],
          legend: [
            'Split-unit air conditioner',
            'WC with cistern',
            'Wash hand basin',
            '600 mm single-bowl sink',
            '600 × 600 mm shower tray',
            'Water heater',
            'Gate valve',
            'DCP fire extinguisher',
            'PVC cold-water tank',
            '600 × 600 mm sandcrete manhole',
            '50 mm PVC floor drain',
            'Septic tank and soakaway pit',
            '9″ expeller fan',
            'Hot-water, cold-water, soil and waste-water pipes',
          ],
        },
      ],
      board: {
        after: 'mechanical',
        label: 'Distribution & circuit systems',
        title: 'Two supplies, one floor.',
        intro:
          'The duplex’s ground floor has two boards side by side: board A on the mains and board A1 on the inverter. Sheet E2-04 draws them with board C from the pent floor. Each step keeps the real drawing and washes back everything outside one group of circuits; every circuit, rating, cable size and load here is read from the schedules. The schedules are drawn in pale grey, so these views are darkened to make them readable.',
        source: 'Sheet E2-04 · boards A, A1 and C',
        width: 2400,
        height: 2400,
        steps: [
          {
            id: 'complete',
            label: 'Complete boards',
            heading: 'Three boards, as drawn.',
            colour: '#3a3f4b',
            base: `${RB}/db-board`,
            width: 2400,
            height: 2469,
            alt: 'Sheet E2-04: board A (ground floor, mains) at the top, and boards A1 (ground floor, inverter) and C (pent floor, inverter) below, each with its supply, schedule and load analysis.',
            text: 'Board A at the top takes the mains; boards A1 and C below take the inverter. Boards B and B1, for the first floor, follow the same pattern on sheet E2-09.',
          },
          {
            id: 'lighting',
            label: 'Lighting circuits',
            heading: 'All the lighting is on the inverter.',
            colour: '#e22020',
            base: `${RB}/db-lighting`,
            width: 2400,
            height: 1236,
            alt: 'Boards A1 and C with their lighting columns L-1A1, L-2A1, L-3A1 and L-1C highlighted in red.',
            text: 'Every lighting circuit in the duplex is on an inverter board; none is on the mains boards.',
            callouts: [
              { x: 31.5, y: 40.8, text: 'Lighting circuits L-1A1, L-2A1 and L-3A1 on board A1' },
              { x: 31.5, y: 46.7, text: 'Each on a 10A MCB' },
              { x: 31.5, y: 82.0, text: 'Wired in 2 × 1.5 mm² single-core PVC copper cable' },
              { x: 80.4, y: 37.2, text: 'On the pent floor, L-1C on board C, also on a 10A MCB' },
            ],
            detail: RB_PLAN_L,
          },
          {
            id: 'socket',
            label: 'Socket circuits',
            heading: 'Socket rings on both supplies.',
            colour: '#1e50e6',
            base: `${RB}/db-socket`,
            width: 2400,
            height: 2469,
            alt: 'All three boards with the socket columns highlighted in blue: P-1A and P-2A on board A, P-1A1 and P-2A1 on board A1, and P-1C on board C.',
            text: 'The 13A socket rings are split between the two supplies: two on the mains board and two on the inverter board on the ground floor, and one on the pent floor’s inverter board.',
            callouts: [
              { x: 39.1, y: 20.5, text: 'P-1A and P-2A on board A: 13A ring mains on 30A MCBs' },
              { x: 39.1, y: 34.6, text: 'P-1A on the red phase, P-2A on the yellow' },
              { x: 39.1, y: 41.8, text: 'Wired in 3 × 2.5 mm² single-core PVC copper cable' },
              { x: 46.7, y: 70.3, text: 'P-1A1 and P-2A1 on inverter board A1, also on 30A MCBs' },
              { x: 83.4, y: 68.5, text: 'P-1C on board C' },
            ],
            detail: RB_PLAN_P,
          },
          {
            id: 'ac',
            label: 'AC circuits',
            heading: 'Five air-conditioning circuits.',
            colour: '#0e96aa',
            base: `${RB}/db-ac`,
            alt: 'Board A with its air-conditioning columns AC-1A to AC-5A highlighted in teal.',
            text: 'The air conditioning sits on the mains board, with a circuit for each AC outlet. The pent floor’s AC outlet is on AC-1C, a 20A circuit on board C.',
            callouts: [
              { x: 79.9, y: 37.7, text: 'Five AC circuits, AC-1A to AC-5A' },
              { x: 79.9, y: 42.1, text: 'Each on a 20A MCB' },
              { x: 79.9, y: 64.6, text: 'Spread across all three phases' },
              { x: 79.9, y: 78.1, text: '20A DP switch for each AC outlet, in 3 × 4.0 mm² single-core PVC copper cable' },
            ],
            detail: RB_AC_UNITS,
          },
          {
            id: 'other',
            label: 'Water heaters and cooker',
            heading: 'The other heavy loads.',
            colour: '#e08a00',
            base: `${RB}/db-other`,
            alt: 'Board A with its water-heater columns WH-1A to WH-3A and cooker column CCU-1A highlighted in orange.',
            text: 'Three water heaters and the cooker each have a circuit of their own on the mains board.',
            callouts: [
              { x: 52.9, y: 37.7, text: 'WH-1A, WH-2A and WH-3A, the water-heater outlets' },
              { x: 57.4, y: 37.7, text: 'CCU-1A, the cooker control unit' },
              { x: 57.4, y: 42.1, text: 'Each on a 30A MCB' },
              { x: 57.4, y: 78.1, text: 'CCU-1A in 3 × 6.0 mm² cable; the water heaters in 3 × 2.5 mm²' },
            ],
          },
          {
            id: 'inverter',
            label: 'Inverter boards',
            heading: 'The boards on the inverter.',
            colour: '#06B211',
            base: `${RB}/db-inverter`,
            width: 2400,
            height: 1236,
            alt: 'Boards A1 and C with their supply from the inverter highlighted in green and A1’s spare ways outlined in grey.',
            text: 'Boards A1 and C are single-phase boards fed from the inverter, each through its own ELCB, with ways left spare on A1.',
            callouts: [
              { x: 2.3, y: 13.6, text: 'From the inverter: 1c × 10 mm² PVC copper cable (2 nos)' },
              { x: 40.2, y: 23.2, text: 'A 60A SPN ELCB at each board' },
              { x: 21.3, y: 35.1, text: 'Board A1: an SP&N MCB distribution board' },
              { x: 76.6, y: 31.0, text: 'Board C (pent floor): a 4-way SP&N MCB board' },
              { x: 35.7, y: 40.8, text: 'Spare ways on A1' },
              { x: 16.3, y: 86.7, text: 'A1 maximum demand 2,064 W at 230 V: 11.22 A' },
            ],
          },
          {
            id: 'board',
            label: 'Mains board',
            heading: 'How board A is fed and organised.',
            colour: '#06B211',
            base: `${RB}/db-arrangement`,
            alt: 'Board A with its supply from the gear switch, the phase load rows and the maximum demand highlighted in green, and its spare way outlined in grey.',
            text: 'Board A is a three-phase board, with its circuits spread so that the phases carry nearly equal load.',
            callouts: [
              { x: 1.4, y: 9.9, text: 'From the gear switch: 1c × 10 mm² PVC copper cable (4 nos)' },
              { x: 72.0, y: 17.1, text: 'A 60A TPN ELCB' },
              { x: 32.1, y: 27.6, text: 'A TP&N MCCB distribution board' },
              { x: 1.0, y: 64.6, text: 'Phase loads: red 6,400 W, yellow 6,400 W, blue 6,000 W' },
              { x: 81.3, y: 37.7, text: 'One spare way' },
              { x: 16.9, y: 82.5, text: 'Maximum demand 18,800 W at 415 V' },
            ],
          },
          {
            id: 'supply',
            label: 'Supply chain',
            heading: 'From the mains to five boards.',
            colour: '#06B211',
            base: `${RB}/db-supply`,
            width: 2400,
            height: 2010,
            alt: 'The supply diagram on sheet E2-09: from the nearest mains through a 200A fuse, aluminium cable and pre-paid meter to a 200A changeover in the generator house, a 100A gear switch and ELCBs to boards DB-A and DB-B; and a 100A changeover from the proposed inverter, a 60A gear switch and ELCBs to boards DB-A1, DB-B1 and DB-C.',
            text: 'Sheet E2-09 shows how all five boards are supplied: two from the mains or the generator, three from the inverter.',
            callouts: [
              { x: 4.0, y: 93.2, text: 'Supply from the nearest mains' },
              { x: 37.8, y: 80.5, text: 'A 200A fuse and base' },
              { x: 38.1, y: 89.4, text: '25.0 mm aluminium cable' },
              { x: 4.4, y: 74.2, text: 'A pre-paid meter' },
              { x: 1.1, y: 46.0, text: 'A 200A TPN knife-switch change-over in the generator house, with the generator set' },
              { x: 11.3, y: 41.3, text: 'A 100A TPN gear switch' },
              { x: 16.3, y: 29.9, text: '60A TPN ELCBs' },
              { x: 40.9, y: 8.1, text: 'DB-A and DB-B, the mains boards' },
              { x: 68.5, y: 57.0, text: 'A 100A SPN knife-switch change-over to and from the proposed inverter source' },
              { x: 70.7, y: 47.8, text: 'A 60A SPN gear switch' },
              { x: 62.9, y: 9.9, text: 'DB-A1, DB-B1 and DB-C, the inverter boards' },
            ],
          },
          {
            id: 'connected',
            label: 'Everything together',
            heading: 'The ground floor, connected.',
            colour: '#3a3f4b',
            base: `${RB}/db-connected`,
            width: 2400,
            height: 2469,
            alt: 'All three boards with every group marked: lighting in red, sockets in blue, AC in teal, water heaters and cooker in orange, and the supplies in green.',
            text: 'Every group at once: lighting in red, sockets in blue, AC in teal, water heaters and cooker in orange, and the supplies in green. The first floor follows the same pattern: 16,800 W on mains board B, and 1,605 W (8.72 A) on inverter board B1.',
          },
        ],
      },
      comparison: {
        left: RB_E2_03,
        right: RB_M2_04,
        caption: 'The duplex’s ground floor, two services: the power layout with its AC outlets beside the mechanical layout with the units they feed.',
      },
      documentation: [
        RB_E1_00, RB_E1_01, RB_E1_02, RB_E1_03, RB_E1_04,
        RB_M1_00, RB_M1_01, RB_M1_02, RB_M1_03, RB_M1_04,
        RB_E2_00, RB_E2_01, RB_E2_02, RB_E2_03, RB_E2_04, RB_E2_05, RB_E2_06, RB_E2_07, RB_E2_08, RB_E2_09, RB_E2_10,
        RB_M2_00, RB_M2_01, RB_M2_02, RB_M2_03, RB_M2_04, RB_M2_05, RB_M2_06, RB_M2_07, RB_M2_08, RB_M2_09, RB_M2_10, RB_M2_11,
        RB_FENCE, RB_E1_DB, RB_TANKS, RB_TANK_1, RB_AC_UNITS, RB_SEPTIC,
      ],
      delivered: [
        '2-bedroom building: five electrical and five mechanical sheets',
        'Duplex: eleven electrical and twelve mechanical sheets, covering the ground, first and pent floors, the external lighting and the septic tank details',
        'Board schedules with load analysis for every board',
        'Reissued in 2026 under Aurel Engineering for this portfolio; the technical content is as originally drawn',
      ],
      film: { caption: 'A film of this project is in production.' },
      pendingVisuals: ['Architectural visualisation: the site', 'Architectural visualisation: the duplex', 'Architectural visualisation: the 2-bedroom building'],
    },
  },
]

export const projectsFor = (d: Discipline) => PROJECTS.filter((p) => p.discipline === d)
export const findProject = (slug: string) => PROJECTS.find((p) => p.slug === slug)

/** The project after this one in the same discipline (wrapping), for "next project" links. */
export function nextProject(p: Project) {
  const list = projectsFor(p.discipline)
  return list.length > 1 ? list[(list.indexOf(p) + 1) % list.length] : undefined
}
