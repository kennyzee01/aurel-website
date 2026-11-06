import { useEffect, useRef, useState } from 'react'
import { AurelMark } from '../components/AurelMark'
import { Button } from '../components/Button'
import { SoundToggle } from '../components/SoundToggle'
import { ThemeToggle } from '../components/ThemeToggle'
import { sectionOf } from '../navigation'
import { usePath } from '../router'
import { SITE, visible } from '../content/site'

/**
 * Each item opens its own page, and is current on every page of its section: its sub-pages (e.g. /studio/savora) and
 * its division's case studies, wherever their URL lives (see navigation.ts). Items and the CTA are managed in the admin
 * (content/site.ts).
 */
const isCurrent = (path: string, href: string) => sectionOf(path) === href

/** The Aurel Technologies logo. `light` is the white version, for dark backgrounds (the footer). */
export function Logo({ light = false, href = '#top' }: { light?: boolean; href?: string }) {
  const text = light ? 'text-white' : 'text-logo-navy'
  return (
    <a href={href} aria-label="Aurel Technologies Limited — home" className="relative block h-[38.866px] w-[149.689px] shrink-0">
      {/* One mark in both: filled with the logo colour, which the theme turns light on dark. */}
      <AurelMark width={42.307} height={38.866} color={light ? '#fff' : 'var(--c-logo)'} className="absolute top-0 left-0" />
      <span className={`absolute top-[3.76px] left-[45.19px] font-display text-[16.946px] leading-[1.2] tracking-[-0.3389px] whitespace-nowrap ${text}`}>
        AUREL
      </span>
      <span className={`absolute top-[25.12px] left-[95.69px] -translate-x-1/2 font-jakarta text-[8.473px] leading-[1.2] whitespace-nowrap ${text}`}>
        TECHNOLOGIES LIMITED
      </span>
    </a>
  )
}

/** The navigation's entrance plays once per visit, on whichever page comes first; moving between pages doesn't replay it. */
let navEntered = false

/** Site header. On the homepage the logo returns to the top; elsewhere it leads home. "Let's solve it" opens Start a project (/start). */
export function Header() {
  const path = usePath()
  const home = path === '/'
  const [open, setOpen] = useState(false)
  // 'top' on load; 'float' once scrolled past; 'dock' after returning (so the fade-back only plays then).
  const [mode, setMode] = useState<'top' | 'float' | 'dock'>('top')
  const floating = mode === 'float'
  const headerRef = useRef<HTMLElement>(null)
  const close = () => setOpen(false)
  const [firstEntrance] = useState(() => !navEntered)
  useEffect(() => {
    navEntered = true
  }, [])

  // Float once the header's own slot has scrolled out of view; dock again once half of it is back.
  // The gap between the two thresholds stops it flickering at the boundary.
  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    let raf = 0
    const check = () => {
      raf = 0
      const h = header.offsetHeight
      const y = window.scrollY
      setMode((m) => (m === 'float' ? (y > h / 2 ? m : 'dock') : y > h ? 'float' : m))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // Close the mobile menu with Escape, or if the screen grows past the breakpoint.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    const mq = window.matchMedia('(min-width: 768px)')
    const onMq = () => mq.matches && close()
    window.addEventListener('keydown', onKey)
    mq.addEventListener('change', onMq)
    return () => {
      window.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onMq)
    }
  }, [open])

  return (
    // The header keeps its height while the bar floats, so the page never shifts.
    <header ref={headerRef} className="relative z-30 h-[72px] bg-page md:h-[90px]">
      <div
        className={
          floating
            ? 'nav-float-in fixed inset-x-3 top-3 z-50 mx-auto max-w-[1100px] rounded-full border border-fg/[0.06] bg-page/80 shadow-[0_1px_2px_rgba(0,0,16,0.04),0_12px_32px_-16px_rgba(0,0,16,0.2)] backdrop-blur-xl md:inset-x-6 md:top-4'
            : `relative ${mode === 'dock' ? 'nav-dock-in' : mode === 'top' && (home || firstEntrance) ? 'hero-nav-in' : ''}`
        }
      >
        <div
          className={
            floating
              ? // Mobile: the menu button sits 8px from the bar's top, bottom and right, so it follows the pill's curve.
                'flex h-[60px] items-center justify-between gap-4 pr-2 pl-6 md:h-16 md:pr-2.5 md:pl-7'
              : 'mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-6 md:h-[90px] md:px-10 md:pt-[28px] md:pb-[20px] xl:px-[100px]'
          }
        >
          <div className="flex items-center gap-6 lg:gap-9">
            <Logo href={home ? '#top' : '/'} />
            <nav aria-label="Main" className="hidden md:block">
              <ul className="flex items-center gap-1 text-[14px] leading-[1.4] text-text-sub-1">
                {visible(SITE.header.nav).map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      aria-current={isCurrent(path, item.href) ? 'page' : undefined}
                      className="inline-flex min-h-11 items-center rounded-full px-3 transition-colors duration-150 hover:text-text-main focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo aria-[current=page]:font-medium aria-[current=page]:text-text-main"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="flex items-center gap-2 md:gap-2.5">
            {/* Sound and theme, side by side. On the very narrowest phones the sound control moves into the menu. */}
            <SoundToggle className="max-[359px]:hidden" />
            <ThemeToggle />
            <Button href={SITE.header.cta.href} label={SITE.header.cta.label} flat labelClassName="text-[13px] font-semibold" arrow={false} borderClassName="border-fg/30" className="hidden px-[18px] py-3 md:flex" />

          {/*
            Mobile menu toggle: a soft navy rounded square holding two lines, the lower one shorter and set to the
            right. Open, the square fills with navy and the lines cross into a close mark.
          */}
          <button
            type="button"
            className={`group/menu flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[14px] transition-[background-color,scale] duration-300 ease-[cubic-bezier(0.2,0,0,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo active:scale-[0.94] md:hidden ${
              open ? 'bg-logo-navy' : 'bg-logo-navy/[0.06] hover:bg-logo-navy/[0.1]'
            }`}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            <span aria-hidden className="relative block h-[8px] w-[18px]">
              {(['top', 'bottom'] as const).map((line) => (
                <span
                  key={line}
                  className={`absolute h-[1.75px] rounded-full transition-[width,translate,rotate,right,background-color] duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${
                    line === 'top' ? 'top-0' : 'bottom-0'
                  } ${
                    open
                      ? `right-px w-4 bg-page ${line === 'top' ? 'translate-y-[3.125px] rotate-45' : '-translate-y-[3.125px] -rotate-45'}`
                      : `right-0 bg-logo-navy ${line === 'top' ? 'w-[18px]' : 'w-[11px] group-hover/menu:w-[18px]'}`
                  }`}
                />
              ))}
            </span>
          </button>
          </div>
        </div>

        <div
          id="mobile-menu"
          hidden={!open}
          className={`absolute inset-x-0 top-full bg-page px-4 pt-2 pb-6 shadow-[0_12px_24px_-12px_rgba(0,0,16,0.15)] sm:px-6 md:hidden ${
            floating ? 'mt-2 rounded-3xl border border-fg/[0.08]' : 'border-t border-fg/5'
          }`}
        >
          <nav aria-label="Mobile">
            <ul className="flex flex-col text-[20px] leading-[1.4] text-text-sub-1">
              {visible(SITE.header.nav).map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={close}
                    aria-current={isCurrent(path, item.href) ? 'page' : undefined}
                    className="flex min-h-12 items-center border-b border-fg/5 hover:text-text-main aria-[current=page]:text-text-main"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-5 flex items-center justify-between min-[360px]:hidden">
            <span className="text-[14px] text-text-sub-1">Interface sound</span>
            <SoundToggle />
          </div>
          <Button href={SITE.header.cta.href} label={SITE.header.cta.label} arrow={false} flat borderClassName="border-fg/30" onClick={close} className="mt-6 h-[56px] w-full" />
        </div>
      </div>
    </header>
  )
}
