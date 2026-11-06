import { useEffect, useRef, useState } from 'react'

/**
 * The bento's motion (see `.bento` in index.css), all through attributes so scrolling never re-renders React.
 * Put the returned ref on the element carrying the `bento` class.
 * - each `.bento-head` / `.bento-card` inside gets `data-in` the first time it is on screen, and its entrance plays once;
 * - the bento element has `data-live` only while on screen: the ambient loops run, and every drawing's SMIL clock is
 *   paused off screen;
 * - moving parts are only rendered at all without reduced motion (returned as `motion`, for `ArtMotion`).
 */
export function useBentoMotion<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null)
  const [motion, setMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setMotion(!mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const section = ref.current
    if (!section) return
    const enter = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          ;(e.target as HTMLElement).dataset.in = ''
          enter.unobserve(e.target)
        }
      },
      // Cards already scrolled past count as entered.
      { rootMargin: '100000px 0px -10% 0px', threshold: 0.15 },
    )
    section.querySelectorAll('.bento-head, .bento-card').forEach((el) => enter.observe(el))
    const svgs = () => section.querySelectorAll<SVGSVGElement>('.bento-art svg')
    const live = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) section.dataset.live = ''
      else delete section.dataset.live
      svgs().forEach((s) => (e.isIntersecting ? s.unpauseAnimations() : s.pauseAnimations()))
    })
    live.observe(section)
    return () => {
      enter.disconnect()
      live.disconnect()
    }
  }, [motion])

  return { ref, motion }
}
