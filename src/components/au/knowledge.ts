import { EMAIL } from '../../content/contact'
import { PROJECTS } from '../../content/projects'

/*
  What AU knows about Aurel. Shared by the chat panel (enquiry form choices) and AU's server (server/au.ts), which
  gives these facts to the model as its only source about Aurel. Everything is taken from the site, so AU never
  offers a service, project, price or client the site doesn't show. When the site changes, change this with it:

    Positioning           AboutPage.tsx, the hero and "Two disciplines, one philosophy"
    Studio services       StudioPage.tsx, "What we do" (SERVICES)
    Engineering services  EngineeringPage.tsx, capabilities, and the About page (load calculation)
    Projects              content/projects.ts (read directly below)
    Approach              the process steps on StudioPage.tsx and EngineeringPage.tsx
    Contact               content/contact.ts
*/

export const STUDIO_SERVICES = [
  { name: 'Product Design', text: 'Apps and interfaces shaped around the decisions people actually have to make, from the first flow to high-fidelity screens and prototypes.' },
  { name: 'Website Design', text: 'Websites that explain an offer clearly and give visitors an obvious next step.' },
  { name: 'Digital Product Development', text: 'Designs carried through into working websites and apps, built with the same care as the screens they started from.' },
  { name: 'Brand Identity', text: 'A recognisable voice for a product or business, carried consistently from the logo to the interface.' },
  { name: 'Motion & Video', text: 'Interface motion and product films that show how something works, and make it feel alive.' },
] as const

export const ENGINEERING_SERVICES = [
  { name: 'Electrical design', text: 'Planning how power reaches every part of a building: which circuits are needed, where each one starts, and the route it takes.' },
  { name: 'Building electrical layouts', text: 'Room-by-room placement of lights, switches and outlets, arranged around how each space will actually be used.' },
  { name: 'Lighting and power distribution', text: 'Lighting, socket and dedicated circuits organised from the distribution board, each kept distinct and easy to trace.' },
  { name: 'Load calculation', text: 'Working out the electrical load a building will carry, so circuits and supply are sized for it.' },
  { name: 'Technical drawings and documentation', text: 'Clear, consistent drawings with a defined legend, so everyone who builds from them reads them the same way.' },
  { name: 'Mechanical design', text: 'Water supply, fire fighting, drainage and air conditioning: storage tanks, pipe runs, sanitary fittings and AC positions, coordinated with the electrical design.' },
  { name: 'Solar systems', text: 'Backup power built around a hybrid inverter, battery storage and solar panels, keeping lighting and selected sockets running when the mains supply is off.' },
  { name: 'System integration', text: 'Mains, generator and inverter supplies brought together through changeovers, and outlets matched to the equipment they serve.' },
  { name: 'On-site execution', text: 'Bringing engineering plans to life through coordinated installation, practical implementation, and attention to every detail.' },
] as const

/** The choices in the enquiry form's "Service" field; AU's server may suggest one of these. */
export const SERVICE_CHOICES = [
  ...STUDIO_SERVICES.map((s) => `Aurel Studio · ${s.name}`),
  ...ENGINEERING_SERVICES.map((s) => `Aurel Engineering · ${s.name}`),
  'Not sure yet',
]

export const TIMELINES = ['As soon as possible', 'Within 3 months', '3 to 6 months', 'Flexible'] as const

/** Aurel, as facts the model may rely on. Nothing outside this is known to be true. */
export const AU_FACTS = `ABOUT AUREL
Aurel Technologies brings design, engineering and thoughtful problem-solving together through two practices: Aurel Studio and Aurel Engineering. Its belief: better questions lead to better outcomes. It doesn't build for the sake of building; it works to understand deeply, think critically and create things that matter. Studio and Engineering look at problems from different sides but share the same habits: understand first, decide deliberately, and get the details right.

AUREL STUDIO: the products, interfaces, identities and experiences people interact with.
${STUDIO_SERVICES.map((s) => `- ${s.name}: ${s.text}`).join('\n')}
Studio process: understand the problem (who it is for, what they are trying to do, what is in their way); find the right direction (explore more than one answer, sketch quickly); design and refine (real screens, flows and systems, tested against the problem); deliver with purpose (organised files, documented decisions and a clear handover).

AUREL ENGINEERING: the systems, technical planning and electrical designs that help buildings work as intended.
${ENGINEERING_SERVICES.map((s) => `- ${s.name}: ${s.text}`).join('\n')}
Engineering process: understand the requirements (what the building is for, how each space is used); plan the system (circuits, loads, where everything begins); develop the design (precise drawings, every fitting placed); review and refine the deliverable; on-site execution.

PUBLISHED WORK (the only projects AU may mention)
${PROJECTS.map((p) => `- ${p.title} (${p.discipline === 'studio' ? 'Aurel Studio' : 'Aurel Engineering'}; ${p.type})${p.summary ? `: ${p.summary}` : ''} Page: ${p.href}`).join('\n')}
The Works page (/works) also shows smaller pieces: app screens, website and brand work, and engineering drawings.

NOT PUBLISHED ANYWHERE: prices or rates, fixed timelines, client names or testimonials beyond the site, team size, locations, and any service not listed above (for example software maintenance contracts, marketing campaigns or hosting).

CONTACT
Email: ${EMAIL}. Visitors can start a project on the "Start a project" page (/start): guided questions or a direct brief, which they can send to the team. You can turn this conversation into that enquiry with the "enquiry" button.`
