import { Button } from '../components/Button'
import { iconFor } from '../components/SocialIcons'
import { FooterPhysics } from '../components/FooterPhysics'
import { usePath } from '../router'
import { Logo } from './Header'
import { SITE, visible } from '../content/site'

import { EMAIL } from '../content/contact'

export { EMAIL }

const link = 'inline-flex min-h-11 items-center text-[18px] leading-[1.2] text-arl-bg transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:text-[20px]'

type FooterProps = {
  /** The closing call to action. Each page sets its own; the homepage keeps the original wording. */
  heading?: string
  subline?: string
  /** Kept for pages that still pass it; enquiries now start on /start. */
  subject?: string
  /** The closing call to action. Off on /start, which is itself where it leads. */
  cta?: boolean
}

/** Closing section and footer. `#contact` lands on the call to action, which leads to /start. */
export function Footer({ heading = SITE.footer.heading, subline = SITE.footer.subline, cta = true }: FooterProps) {
  const year = new Date().getFullYear()
  const home = usePath() === '/'
  return (
    <footer id="contact" className="bg-ink text-white">
      {cta && (
        <div className="mx-auto flex max-w-[1440px] flex-col items-center px-6 pt-28 pb-24 text-center md:px-10 md:pt-40 md:pb-32">
          <h2 className="text-[clamp(2.25rem,3.6vw+1rem,4.25rem)] leading-[1.1] font-normal tracking-[-0.02em] text-balance">{heading}</h2>
          <p className="mt-6 max-w-[520px] text-balance text-[clamp(1rem,0.5vw+0.9rem,1.25rem)] leading-[1.5] text-text-sub-2">{subline}</p>
          <Button href="/start" label="Let's solve it" className="mt-10 h-[56px] w-[min(296px,100%)] sm:h-[62px]" />
        </div>
      )}

      <div className={cta ? 'border-t border-white/15' : ''}>
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="grid items-center gap-12 py-14 text-center md:grid-cols-3 md:gap-6 md:py-16 md:text-left">
            <nav aria-label="Footer" className="flex flex-col items-center md:items-start">
              {visible(SITE.footer.nav).map((n) => (
                <a key={n.label} href={n.href} className={link}>
                  {n.label}
                </a>
              ))}
            </nav>

            <div className="flex flex-col items-center gap-5">
              <div className="origin-center scale-[1.35]">
                <Logo light href={home ? '#top' : '/'} />
              </div>
              <p className="mt-2 text-[14px] leading-[1.4] text-text-sub-2 md:text-[15px]">
                © {year} {SITE.company}
              </p>
            </div>

            <nav aria-label="Social" className="flex flex-col items-center md:items-end">
              {SITE.footer.social.map((s) => {
                const icon = iconFor(s.href, s.label, 'size-[18px] md:size-5')
                const external = /^https?:\/\//i.test(s.href)
                return s.href ? (
                  <a key={s.label} href={s.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={`${link} gap-3`}>
                    {icon}
                    {s.label}
                    {external && <span className="sr-only"> (opens in a new tab)</span>}
                  </a>
                ) : (
                  <span key={s.label} className={`${link} cursor-default gap-3 text-white/40 hover:text-white/40`}>
                    {icon}
                    {s.label}
                  </span>
                )
              })}
            </nav>
          </div>

          <div className="grid items-center gap-2 border-t border-white/15 py-6 text-center text-[14px] leading-[1.4] md:grid-cols-3 md:gap-6 md:text-[15px]">
            <a href={`mailto:${SITE.email}`} className="inline-flex min-h-11 items-center justify-center text-arl-bg underline decoration-white/30 underline-offset-4 transition-colors hover:text-white md:justify-self-start">
              {SITE.email}
            </a>
            <a href="#top" className="inline-flex min-h-11 items-center justify-center font-mono text-[12px] tracking-[0.2em] text-text-sub-2 uppercase transition-colors hover:text-white">
              Back to top
            </a>
            <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-6 md:justify-self-end">
              {SITE.footer.legal.map((l) => (
                <a key={l.label} href={l.href} className="inline-flex min-h-11 items-center text-text-sub-2 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white">
                  {l.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* The footer's playful floor: it continues the footer's own background all the way to the bottom of the page. */}
      <FooterPhysics />
    </footer>
  )
}
