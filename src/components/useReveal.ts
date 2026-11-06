import { useEffect, useRef } from 'react'

/**
 * Marks an element `data-shown` the first time it scrolls into view, which plays its `.cs-reveal`
 * transition (see index.css). The attribute is set directly, so revealing never re-renders.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      el.dataset.shown = ''
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.shown = ''
          io.disconnect()
        }
      },
      // The root reaches far above the screen, so anything scrolled past (fast scroll, anchor jump) counts as seen too.
      { rootMargin: '100000px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}
