export type Testimonial = {
  name: string
  role: string
  quote: string
  /** Tint behind the avatar: a soft use of the brand colours. */
  tint: string
  /** Optional photo; without one the avatar is a numbered tile. */
  image?: string
}

/**
 * Placeholder testimonials: replace the names, roles and quotes with real ones (in the admin, Testimonials).
 */
export const TESTIMONIALS: Testimonial[] = [
  {
    name: 'Client name',
    role: 'Role, Company',
    quote: "A few words from the people we've built with, in their own voice.",
    tint: '#E3E3F6',
  },
  {
    name: 'Client name',
    role: 'Role, Company',
    quote: 'Placeholder testimonial. A short, specific line about the problem they brought us and how it was solved works best here.',
    tint: '#F1E4F5',
  },
  {
    name: 'Client name',
    role: 'Role, Company',
    quote: 'Placeholder testimonial. Mention the result in plain words: what was built, how it felt to work together, what it made possible.',
    tint: '#E1F3E3',
  },
  {
    name: 'Client name',
    role: 'Role, Company',
    quote: 'Placeholder testimonial. Keep it honest and brief; two or three sentences read better than a paragraph.',
    tint: '#ECECEC',
  },
]
