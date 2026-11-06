import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

/**
 * A very small client-side router, so moving between pages keeps fonts and assets loaded and can play a
 * short cross-fade (View Transitions, where the browser supports them). Every route still works when
 * opened directly or refreshed: the server just needs to serve index.html for unknown paths (Vite does).
 *
 * Ordinary <a href="/studio"> links are intercepted, so components need no special Link component.
 * Links to the same page (e.g. "#contact") and external links keep their native behaviour.
 */

export const normalise = (p: string) => p.replace(/\/+$/, '') || '/'

let path = normalise(window.location.pathname)
const listeners = new Set<() => void>()

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => void listeners.delete(cb)
}

/** The current path, without a trailing slash ("/" for home). */
export function usePath() {
  return useSyncExternalStore(subscribe, () => path)
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function go(url: URL, mode: 'push' | 'pop') {
  const swap = () => {
    if (mode === 'push') {
      // Remember where we were, so Back returns to the same spot.
      window.history.replaceState({ ...(window.history.state ?? {}), y: window.scrollY }, '')
      window.history.pushState({ y: 0 }, '', url.pathname + url.search + url.hash)
    }
    flushSync(() => {
      path = normalise(url.pathname)
      listeners.forEach((l) => l())
    })
    const id = decodeURIComponent(url.hash.slice(1))
    if (mode === 'pop') window.scrollTo({ top: window.history.state?.y ?? 0, behavior: 'instant' })
    else if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }
  if (!reducedMotion() && 'startViewTransition' in document) {
    const t = document.startViewTransition(swap)
    transition = t
    // A quick second navigation skips the running cross-fade; the page still changes, so that isn't an error.
    t.ready.catch(() => undefined)
    void t.finished.finally(() => {
      if (transition === t) transition = null
    })
  } else swap()
}

/** The page cross-fade in progress, if any. */
let transition: ViewTransition | null = null

/**
 * While the cross-fade runs, the browser draws it over the page and sends every click to <html>, so a click on
 * "Let's solve it" (or anything else) just after a page change was lost. Such a click ends the fade early and is
 * passed on to whatever is under the pointer on the new page.
 */
function replayClickThroughTransition(e: MouseEvent) {
  if (!transition || e.target !== document.documentElement) return false
  const t = transition
  t.skipTransition()
  const replay = () => {
    const el = document.elementFromPoint(e.clientX, e.clientY)
    if (el && el !== document.documentElement && el instanceof HTMLElement) el.click()
  }
  // The new page is in place once the update has run; replay then, never on the old snapshot.
  void t.updateCallbackDone.then(() => requestAnimationFrame(replay), () => undefined)
  return true
}

/** Navigate to another page in the site. */
export function navigate(href: string) {
  const url = new URL(href, window.location.href)
  if (url.origin !== window.location.origin) return void window.location.assign(href)
  go(url, 'push')
}

let installed = false

/** Intercepts same-site links to other pages, and the browser's Back / Forward. Safe to call more than once. */
export function installRouter() {
  if (installed) return
  installed = true
  window.history.scrollRestoration = 'manual'

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (replayClickThroughTransition(e)) return
    const a = (e.target as Element | null)?.closest?.('a[href]')
    if (!(a instanceof HTMLAnchorElement)) return
    if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return
    const url = new URL(a.href, window.location.href)
    if (url.origin !== window.location.origin) return
    if (normalise(url.pathname) === path) {
      // Same page. "#section" links scroll natively. A plain link to this page (e.g. "Let's solve it" while on /start)
      // would make the browser reload the whole site, so it returns to the top instead.
      if (url.hash || url.search !== window.location.search) return
      e.preventDefault()
      window.scrollTo({ top: 0, behavior: reducedMotion() ? 'instant' : 'smooth' })
      return
    }
    e.preventDefault()
    go(url, 'push')
  })

  window.addEventListener('popstate', () => {
    const url = new URL(window.location.href)
    if (normalise(url.pathname) === path) return // only the hash changed
    go(url, 'pop')
  })
}
