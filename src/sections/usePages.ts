import { useRef, useState } from 'react'

/** Items per showcase page (homepage showcases and the Engineering page). */
export const PAGE_SIZE = 4

/**
 * Splits a list into pages of PAGE_SIZE. `goTo` changes page and, if the top of the list (the element given
 * `panelRef`) has scrolled out of view, brings it back so the new page starts in view.
 */
export function usePages<T>(items: T[]) {
  const [page, setPage] = useState(1)
  const panelRef = useRef<HTMLDivElement>(null)
  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE))
  const shown = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const goTo = (n: number) => {
    setPage(n)
    const top = panelRef.current?.getBoundingClientRect().top ?? 0
    if (top < 80) window.scrollBy({ top: top - 120, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  return { page, setPage, pages, shown, goTo, panelRef }
}

