/*
  Aurel's services as AU describes them. Shared by AU's server (server/au.ts: the service names AU may suggest) and AU's
  knowledge (server/auKnowledge.ts, which adds the published portfolio, Works and contact details from the site's own
  content). Taken from the site, so AU never offers a service the site doesn't show. When these pages change, change
  this with them:

    Studio services       StudioPage.tsx, "What we do" (SERVICES)
    Engineering services  EngineeringPage.tsx, capabilities, and the About page (load calculation)

  No imports: AU's server function imports this file and runs as a native ES module on Vercel.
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

/** The service AU may name as the best match for a visitor (server/au.ts). */
export const SERVICE_CHOICES = [
  ...STUDIO_SERVICES.map((s) => `Aurel Studio · ${s.name}`),
  ...ENGINEERING_SERVICES.map((s) => `Aurel Engineering · ${s.name}`),
  'Not sure yet',
]
