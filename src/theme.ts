import { useSyncExternalStore } from 'react'

/**
 * The colour theme. The inline script in index.html applies the saved choice (or light) before first paint; this
 * module owns it afterwards. The theme is one attribute, `html[data-theme]`, that the tokens in index.css respond
 * to, so every page picks it up and nothing needs to re-render for it. Light is the default: the site does not
 * follow the system preference unless the visitor has chosen a theme.
 */

export type Theme = 'light' | 'dark'

const KEY = 'aurel-theme'
const listeners = new Set<() => void>()
const root = () => document.documentElement

let theme: Theme = root().getAttribute('data-theme') === 'dark' ? 'dark' : 'light'

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => void listeners.delete(cb)
}

export const getTheme = () => theme

/** The current theme, for the few components that draw differently in each (most just use the tokens). */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => 'light')
}

let shiftTimer = 0

/**
 * Switches theme. For a moment the colour properties transition (see `.theme-shift` in index.css), so surfaces,
 * text and borders ease between the two instead of snapping. Reduced motion switches at once.
 */
export function setTheme(next: Theme) {
  if (next === theme) return
  theme = next
  const el = root()
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.classList.add('theme-shift')
    window.clearTimeout(shiftTimer)
    shiftTimer = window.setTimeout(() => el.classList.remove('theme-shift'), 520)
  }
  el.setAttribute('data-theme', next)
  el.style.colorScheme = next
  try {
    localStorage.setItem(KEY, next)
  } catch {
    /* storage unavailable: the choice lasts for this visit */
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#000010' : '#f6f6ff')
  listeners.forEach((l) => l())
}

export const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark')
