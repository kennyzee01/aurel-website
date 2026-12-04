import { isSoundEnabled, mediaPlaying, subscribeSound } from './audio'
import { SOUND } from './content/sound'

/**
 * The homepage greeting: a spoken "Hi", once per page load, as the hero appears after the opening sequence.
 *
 * The Hero arms it when it mounts (`armGreeting`). It waits for the preloader to release the hero
 * (`html[data-intro]` gone or "go"), for the hero to be on screen, and for the first words of the entrance to land,
 * then plays the recording set in the admin (content/sound.ts) at its volume. It never delays the animation; it only
 * follows it.
 *
 * Once that moment has come it is spent for this page load, whatever happened: played, skipped (sound off, greeting
 * disabled, no file, a video already speaking) or failed to load. So scrolling away and back, a theme change, a
 * re-render, or switching sound off and on again never brings it back. Only a load that lands on the homepage greets;
 * arriving on another page and navigating home doesn't, and neither do the admin's preview frames.
 *
 * Browsers often refuse sound before the visitor has interacted with the page. Then it waits, without retrying on a
 * timer or showing anything, for the visitor's first press, tap or key on the homepage, and plays then if sound is
 * still on. Switching sound off silences it at once and cancels a greeting still waiting. Leaving the homepage
 * cancels it too.
 */

type State = 'idle' | 'waiting' | 'pending' | 'done'

const AFTER_RELEASE_MS = 900 // the pill and the headline's first words are in by then
const INTERACTIONS = ['pointerdown', 'pointerup', 'keydown', 'touchend'] as const
const MAX_TRIES = 4 // a few presses at most, if a browser wants a stronger gesture than the first

// Whether this page load began on the homepage (read when the site's modules load, before any navigation).
const landedHome = typeof window !== 'undefined' && (window.location.pathname.replace(/\/+$/, '') || '/') === '/' && window.top === window

let state: State = 'idle'
let audio: HTMLAudioElement | null = null
let tries = 0
let busy = false // a play() still deciding: further presses wait for its answer
let teardown: (() => void) | null = null

function finish() {
  state = 'done'
  teardown?.()
  teardown = null
}

function stopAudio() {
  if (!audio) return
  try {
    audio.pause()
  } catch {
    /* nothing to stop */
  }
}

/** The greeting if it can be heard now: on in the admin, a file set, sound on, and no video already speaking. */
function allowed() {
  const g = SOUND.greeting
  return !!(g?.enabled && g.src && isSoundEnabled() && !mediaPlaying())
}

function attempt(fromInteraction: boolean) {
  if (busy) return
  if (!audio || !allowed()) return finish()
  tries++
  busy = true
  audio.currentTime = 0
  audio.play().then(
    () => {
      busy = false
      finish()
    },
    (err: unknown) => {
      busy = false
      const blocked = (err as DOMException | null)?.name === 'NotAllowedError'
      // Blocked before any interaction: wait for one. Blocked again, or any other failure: let it go.
      if (blocked && tries < MAX_TRIES && state !== 'done') {
        if (!fromInteraction) state = 'pending'
      } else finish()
    },
  )
}

/** Arms the greeting for the hero `el`. Returns the cleanup for the Hero's effect. Safe to call on every mount. */
export function armGreeting(el: HTMLElement | null): () => void {
  if (!landedHome || !el || state !== 'idle' || typeof window === 'undefined') return () => undefined
  const g = SOUND.greeting
  if (!g?.enabled || !g.src) {
    state = 'done'
    return () => undefined
  }
  state = 'waiting'
  const html = document.documentElement
  const timers: number[] = []

  // Load it now, so it is ready by the time the hero is.
  audio = new Audio()
  audio.preload = 'auto'
  audio.volume = Math.min(1, Math.max(0, Number(g.volume) || 0))
  audio.addEventListener('error', () => finish(), { once: true }) // missing or unplayable file: the site carries on
  audio.src = g.src

  let released = !html.hasAttribute('data-intro') || html.getAttribute('data-intro') === 'go'
  let visible = false
  let scheduled = false
  const ready = () => {
    if (scheduled || !released || !visible || state !== 'waiting') return
    scheduled = true
    timers.push(window.setTimeout(() => state === 'waiting' && attempt(false), AFTER_RELEASE_MS))
  }

  const intro = new MutationObserver(() => {
    const v = html.getAttribute('data-intro')
    if (!v || v === 'go') {
      released = true
      intro.disconnect()
      ready()
    }
  })
  if (!released) intro.observe(html, { attributes: true, attributeFilter: ['data-intro'] })

  const seen = new IntersectionObserver(
    ([e]) => {
      visible = !!e?.isIntersecting
      ready()
    },
    { threshold: 0.35 },
  )
  seen.observe(el)

  // A blocked greeting plays on the visitor's first interaction, unless that interaction is the sound switch itself.
  const onInteract = (e: Event) => {
    if (state !== 'pending') return
    if ((e.target as Element | null)?.closest?.('[data-greeting-skip]')) return
    attempt(true)
  }
  INTERACTIONS.forEach((t) => window.addEventListener(t, onInteract, { capture: true, passive: true }))

  const unsubscribe = subscribeSound(() => {
    if (!isSoundEnabled()) {
      stopAudio()
      finish()
    }
  })
  const onHide = () => stopAudio()
  window.addEventListener('pagehide', onHide)

  teardown = () => {
    timers.forEach(window.clearTimeout)
    intro.disconnect()
    seen.disconnect()
    INTERACTIONS.forEach((t) => window.removeEventListener(t, onInteract, { capture: true }))
    unsubscribe()
    window.removeEventListener('pagehide', onHide)
  }

  return () => {
    if (state === 'waiting' && !scheduled) {
      // Unmounted before its moment (React's development double mount, or an early navigation): stand down; a
      // remount of the hero in this same load arms it again.
      teardown?.()
      teardown = null
      state = 'idle'
      audio = null
      return
    }
    // Leaving the homepage once its moment has come: a waiting greeting is cancelled; one already playing finishes.
    if (state !== 'done') finish()
  }
}
