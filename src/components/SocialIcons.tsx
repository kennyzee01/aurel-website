/** The site's social and contact glyphs, drawn in the current text colour. */

export function InstagramIcon({ className = 'size-[22px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`${className} shrink-0 fill-none stroke-current stroke-[1.7]`}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1" className="fill-current stroke-none" />
    </svg>
  )
}

export function XIcon({ className = 'size-[22px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`${className} shrink-0 fill-current`}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

export function LinkedInIcon({ className = 'size-[22px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`${className} shrink-0 fill-current`}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z" />
    </svg>
  )
}

export function MailIcon({ className = 'size-[22px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`${className} shrink-0 fill-none stroke-current stroke-[1.7]`}>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="m3.8 7 8.2 6 8.2-6" strokeLinejoin="round" />
    </svg>
  )
}

/** The glyph for a profile or contact link, recognised from its address (or label); undefined if none fits. */
export function iconFor(href: string, label = '', className?: string) {
  const h = `${href} ${label}`.toLowerCase()
  if (h.startsWith('mailto:') || /\bemail\b/.test(h)) return <MailIcon className={className} />
  if (/instagram\.com|\binstagram\b/.test(h)) return <InstagramIcon className={className} />
  if (/linkedin\.com|\blinkedin\b/.test(h)) return <LinkedInIcon className={className} />
  if (/\/\/(www\.)?(x|twitter)\.com|^x\b|\btwitter\b/.test(h) || label.trim().toLowerCase() === 'x') return <XIcon className={className} />
  return undefined
}
