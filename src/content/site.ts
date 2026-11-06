import { EMAIL } from './contact'

/**
 * Site-wide content: the company's details, the header and footer, and the default page metadata. Managed in the
 * admin (Navigation & Footer, Site settings, SEO); these values are what the site shows until something is published.
 */
export type Link = { label: string; href: string; visible?: boolean }

export const SITE = {
  company: 'Aurel Technologies Limited',
  email: EMAIL,
  seo: {
    title: 'Aurel Technologies',
    description: 'Aurel Technologies — we solve problems through better thinking.',
  },
  header: {
    nav: [
      { label: 'Studio', href: '/studio', visible: true },
      { label: 'Engineering', href: '/engineering', visible: true },
      { label: 'About', href: '/about', visible: true },
      { label: 'Works', href: '/works', visible: true },
    ] as Link[],
    cta: { label: "Let's solve it", href: '/start' },
  },
  footer: {
    heading: 'What are you building?',
    subline: "Tell us what's on your mind. We'll take it from there.",
    nav: [
      { label: 'Aurel Studio', href: '/studio', visible: true },
      { label: 'Aurel Engineering', href: '/engineering', visible: true },
      { label: 'About', href: '/about', visible: true },
      { label: 'Works', href: '/works', visible: true },
      { label: 'Contact Us', href: '/start', visible: true },
    ] as Link[],
    /** A social link with an empty href shows as plain text until the profile exists. */
    social: [
      { label: 'Instagram', href: '' },
      { label: 'X', href: '' },
      { label: 'LinkedIn', href: '' },
      { label: 'Email', href: `mailto:${EMAIL}` },
    ] as Link[],
    /** No legal pages exist yet, so these point at placeholder anchors. */
    legal: [
      { label: 'Privacy Policy', href: '#privacy' },
      { label: 'Terms of Service', href: '#terms' },
    ] as Link[],
  },
}

export const visible = (links: Link[]) => links.filter((l) => l.visible !== false)
