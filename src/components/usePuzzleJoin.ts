import { useEffect, type RefObject } from 'react'

/** Where the puzzle join sits in the (rotated) artwork, as a fraction of its height. */
const JOIN_Y = 0.437
/** Scroll distance, in viewport heights, over which the pieces close the gap. */
const TRAVEL = 0.35
/** Extra scroll distance, in viewport heights, the joined puzzle holds still. */
const HOLD = 0.35

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const smoothstep = (t: number) => t * t * (3 - 2 * t)

/**
 * Scroll-driven join for the hero puzzle. `wrapRef` wraps the hero section,
 * which is `position: sticky`. The hook writes these custom properties on the wrapper:
 * - `--pz`: 0 → 1 progress; the art's two halves slide by it until the knob seats.
 * - `--pin-top`: negative sticky offset, so the hero scrolls normally until the
 *   join is near mid-screen, then holds.
 * - `--pin-space`: height of the spacer after the hero, the scroll the hold uses.
 * - `--art-extra`: extra art-box height on screens a little taller than the hero.
 * Below `lg` and with reduced motion, nothing is set: the art stays static, with no pin.
 */
export function usePuzzleJoin(wrapRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const wrap = wrapRef.current
    const hero = wrap?.firstElementChild as HTMLElement | null
    const art = wrap?.querySelector<HTMLElement>('[data-hero-art]')
    if (!wrap || !hero || !art) return

    const wide = window.matchMedia('(min-width: 1024px)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let enabled = false
    let extra = 0 // px of arm currently uncropped below the art box
    let start = 0 // document scroll position where the join completes
    let target = 0
    let current = 0
    let raf = 0

    const frame = () => {
      raf = 0
      current += (target - current) * 0.2
      if (Math.abs(target - current) < 0.001) current = target
      wrap.style.setProperty('--pz', current.toFixed(4))
      if (current !== target) raf = requestAnimationFrame(frame)
    }

    const onScroll = () => {
      if (!enabled) return
      target = smoothstep(clamp(window.scrollY / start, 0, 1))
      if (!raf) raf = requestAnimationFrame(frame)
    }

    const measure = () => {
      enabled = wide.matches && !reducedMotion.matches
      if (!enabled) {
        for (const p of ['--pz', '--pin-top', '--pin-space', '--art-extra']) wrap.style.removeProperty(p)
        target = current = extra = 0
        return
      }
      const vh = window.innerHeight
      const baseH = hero.offsetHeight - extra
      const a = art.getBoundingClientRect()
      const joinY = a.top - hero.getBoundingClientRect().top + a.height * JOIN_Y
      const wrapTop = wrap.getBoundingClientRect().top + window.scrollY
      // The hold needs the hero to fill the screen, or an empty band would show beneath it. When the
      // screen is a little taller, the art box uncrops more of the arms (up to the image's own edge).
      const room = a.height - (art.parentElement!.offsetHeight - extra)
      extra = clamp(Math.ceil(vh - baseH), 0, room)
      const heroH = baseH + extra
      const canPin = heroH >= vh
      if (!canPin) extra = 0
      const pinStart = canPin ? clamp(joinY - vh * 0.55, 0, heroH - vh) : 0
      const travel = vh * TRAVEL
      start = Math.max(1, wrapTop + pinStart + travel)
      wrap.style.setProperty('--art-extra', `${extra}px`)
      wrap.style.setProperty('--pin-top', `${-pinStart}px`)
      wrap.style.setProperty('--pin-space', canPin ? `${travel + vh * HOLD}px` : '0px')
      onScroll()
    }

    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(hero)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', onScroll, { passive: true })
    wide.addEventListener('change', measure)
    reducedMotion.addEventListener('change', measure)
    return () => {
      cancelAnimationFrame(raf)
      resize.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', onScroll)
      wide.removeEventListener('change', measure)
      reducedMotion.removeEventListener('change', measure)
    }
  }, [wrapRef])
}
