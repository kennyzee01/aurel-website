export type Testimonial = {
  name: string
  role: string
  company?: string
  quote: string
  /** Tint behind the portrait: a soft use of the brand colours, and the tile shown when there is no portrait. */
  tint: string
  /** Portrait, square; without one the avatar is a numbered tile. */
  image?: string
  /**
   * A sample written for layout, not a real client's words. Marked "Sample" on the site and in the admin until it is
   * replaced by a verified testimonial and this is switched off.
   */
  sample?: boolean
}

/*
  Client testimonials, in carousel order. Portraits are the photographs supplied for the testimonials, cropped square
  in public/assets/testimonials/.
*/
export const TESTIMONIALS: Testimonial[] = [
  {
    name: 'Femi Abubakar',
    role: 'Founder',
    company: 'GKS',
    quote:
      "I came in with an idea, but I wasn't entirely sure how everything would come together. Aurel helped me see the bigger picture, structure the vision and turn what I had in mind into something tangible. They didn't just focus on how it would look; they understood what we were actually trying to achieve.",
    tint: '#E3E3F6',
    image: '/assets/testimonials/client-1.webp',
  },
  {
    name: 'Clinton Richard',
    role: 'Co-founder',
    company: 'NOMA',
    quote:
      'What stood out to me was the attention to detail. Every part of the experience felt intentional, from the overall direction down to the smallest interactions. Aurel understood the kind of experience we wanted to create and translated that into a product that felt right.',
    tint: '#F1E4F5',
    image: '/assets/testimonials/client-2.webp',
  },
  {
    name: 'Bright Caleb',
    role: 'Engineer',
    company: 'Bright Farms',
    quote:
      'Working with Aurel made the entire process much clearer. They were willing to explore ideas, challenge certain decisions and find better ways to approach the project. It felt like working with people who genuinely cared about getting the product right, not just completing an assignment.',
    tint: '#E1F3E3',
    image: '/assets/testimonials/client-3.webp',
  },
  {
    name: 'Godson James',
    role: 'Co-founder',
    company: 'Aura',
    quote:
      'What I appreciated most was how Aurel approached the problems behind the product. Instead of jumping straight into design, they took time to understand what needed to work and why. That thinking made a real difference in how we approached the final experience.',
    tint: '#ECECEC',
    image: '/assets/testimonials/client-4.webp',
  },
]
