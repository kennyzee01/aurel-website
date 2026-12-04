import { useSyncExternalStore } from 'react'

/**
 * Aurel's interface sound. A handful of short sounds synthesised with the Web Audio API (no audio files, no library),
 * all from the same soft palette: sine and triangle tones with fast envelopes, through one low-pass and one quiet master.
 *
 * This is also the one sound preference for the whole site: the switch beside the theme control sets it, and the
 * homepage greeting (greeting.ts) follows it too. It is on for a first visit; a visitor's own choice is remembered in
 * this browser (`aurel-sound`: 'on' | 'off') and always wins over that default. The audio engine itself is only
 * created inside a click, so nothing here plays unprompted. One delegated click listener (see `installSound`) plays
 * the sound a control declares with `data-sound="nav|press|select|open"`; plain links and buttons get the quiet
 * default, and tabs and links into a project's page the selection sound. Scrolling, animation and automatic changes
 * never reach it. If audio is blocked or unsupported everything here quietly does nothing.
 */

export type SoundName = 'nav' | 'press' | 'select' | 'open' | 'theme-dark' | 'theme-light' | 'on'

const KEY = 'aurel-sound'
const MASTER = 0.2
const MIN_GAP_MS = 55 // rapid clicks never stack into a burst
const MAX_VOICES = 3

const listeners = new Set<() => void>()
let enabled = true
try {
  enabled = localStorage.getItem(KEY) !== 'off' // no saved choice yet: on
} catch {
  /* storage unavailable: the default, for this visit */
}

let ctx: AudioContext | null = null
let master: GainNode | null = null
let voices = 0
let lastAt = 0
let failed = false

const emit = () => listeners.forEach((l) => l())
const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => void listeners.delete(cb)
}

export const useSoundEnabled = () => useSyncExternalStore(subscribe, () => enabled, () => true)
/** The current preference, and changes to it, for code outside React (greeting.ts). */
export const isSoundEnabled = () => enabled
export const subscribeSound = subscribe

/** Creates the engine. Only called from a user gesture. */
function engine(): AudioContext | null {
  if (failed) return null
  if (ctx) return ctx
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) throw new Error('unsupported')
    ctx = new Ctor({ latencyHint: 'interactive' })
    const low = ctx.createBiquadFilter()
    low.type = 'lowpass'
    low.frequency.value = 5200
    master = ctx.createGain()
    master.gain.value = MASTER
    master.connect(low).connect(ctx.destination)
  } catch {
    failed = true
    ctx = null
  }
  return ctx
}

/** True while a page video is audibly playing: interface sounds stay out of its way. */
export const mediaPlaying = () => Array.from(document.querySelectorAll('video')).some((v) => !v.paused && !v.muted && v.volume > 0)

type Tone = { f: number; to?: number; at?: number; dur: number; gain: number; type?: OscillatorType; attack?: number }

function play(tones: Tone[], noise?: { at?: number; dur: number; gain: number; hp: number }) {
  const c = ctx
  if (!c || !master || voices >= MAX_VOICES) return
  const t0 = c.currentTime + 0.005
  voices++
  let ends = 0
  const done = () => {
    if (++ends === tones.length + (noise ? 1 : 0)) voices = Math.max(0, voices - 1)
  }
  for (const t of tones) {
    const o = c.createOscillator()
    const g = c.createGain()
    const start = t0 + (t.at ?? 0)
    const attack = t.attack ?? 0.003
    o.type = t.type ?? 'sine'
    o.frequency.setValueAtTime(t.f, start)
    if (t.to) o.frequency.exponentialRampToValueAtTime(t.to, start + t.dur)
    g.gain.setValueAtTime(0.0001, start)
    g.gain.exponentialRampToValueAtTime(t.gain, start + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, start + t.dur)
    o.connect(g).connect(master)
    o.onended = () => {
      g.disconnect()
      done()
    }
    o.start(start)
    o.stop(start + t.dur + 0.02)
  }
  if (noise) {
    const len = Math.max(1, Math.floor(c.sampleRate * noise.dur))
    const buf = c.createBuffer(1, len, c.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2
    const s = c.createBufferSource()
    const hp = c.createBiquadFilter()
    const g = c.createGain()
    hp.type = 'highpass'
    hp.frequency.value = noise.hp
    g.gain.value = noise.gain
    s.buffer = buf
    s.connect(hp).connect(g).connect(master)
    s.onended = () => {
      g.disconnect()
      done()
    }
    s.start(t0 + (noise.at ?? 0))
  }
}

const SOUNDS: Record<SoundName, () => void> = {
  // A dry, tactile tick: a hair of high noise and a short, soft body.
  nav: () => play([{ f: 640, to: 420, dur: 0.05, gain: 0.5, type: 'triangle' }], { dur: 0.012, gain: 0.35, hp: 3000 }),
  // Fuller: the same click with a low, rounded thump under it.
  press: () =>
    play(
      [
        { f: 210, to: 120, dur: 0.11, gain: 0.8 },
        { f: 720, to: 480, dur: 0.06, gain: 0.4, type: 'triangle' },
      ],
      { dur: 0.012, gain: 0.3, hp: 2600 },
    ),
  // Two soft, rising notes, like a card settling into place.
  select: () =>
    play([
      { f: 523, dur: 0.16, gain: 0.45, type: 'triangle' },
      { f: 784, at: 0.05, dur: 0.22, gain: 0.35 },
    ]),
  // An open fifth swelling in and out, airy rather than bright.
  open: () =>
    play([
      { f: 392, dur: 0.34, gain: 0.35, attack: 0.05 },
      { f: 588, at: 0.02, dur: 0.38, gain: 0.25, attack: 0.07 },
    ]),
  // The theme change: a short glide, down into the dark and up into the light.
  'theme-dark': () => play([{ f: 520, to: 260, dur: 0.22, gain: 0.5, attack: 0.02 }, { f: 780, to: 390, at: 0.02, dur: 0.2, gain: 0.18, attack: 0.02 }]),
  'theme-light': () => play([{ f: 300, to: 600, dur: 0.22, gain: 0.5, attack: 0.02 }, { f: 450, to: 900, at: 0.02, dur: 0.2, gain: 0.18, attack: 0.02 }]),
  // Sound switched on: a small, warm confirmation.
  on: () =>
    play([
      { f: 440, dur: 0.14, gain: 0.4, type: 'triangle' },
      { f: 660, at: 0.07, dur: 0.2, gain: 0.35 },
    ]),
}

/** Plays a named sound if sound is on, the engine is ready, and the moment is right. Never throws. */
export function playSound(name: SoundName) {
  if (!enabled || failed || typeof document === 'undefined') return
  try {
    const c = engine()
    if (!c) return
    if (c.state === 'suspended') void c.resume().catch(() => undefined)
    const now = performance.now()
    if (now - lastAt < MIN_GAP_MS || mediaPlaying()) return
    lastAt = now
    SOUNDS[name]()
  } catch {
    /* audio unavailable: carry on silently */
  }
}

/** Switches sound on or off. Turning on (always from a click) creates the engine and plays the confirmation. */
export function setSoundEnabled(on: boolean) {
  if (on === enabled) return
  enabled = on
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* storage unavailable: the choice lasts for this visit */
  }
  if (on) {
    lastAt = 0
    playSound('on')
  } else if (ctx) {
    // Silence at once, including anything still ringing, and release the device.
    const old = ctx
    ctx = null
    master = null
    voices = 0
    void old.close().catch(() => undefined)
  }
  emit()
}

export const toggleSound = () => setSoundEnabled(!enabled)

/**
 * One delegated listener for the whole site. A control opts into a sound with `data-sound`, or `data-sound="off"` to
 * stay silent (controls that play their own, like the theme and sound toggles). Anything else that is a link or button
 * gets the quiet navigation tick. Keyboard activation arrives as a click too.
 */
let installed = false
export function installSound() {
  if (installed || typeof document === 'undefined') return
  installed = true
  document.addEventListener(
    'click',
    (e) => {
      if (!enabled || !e.isTrusted) return
      const el = (e.target as Element | null)?.closest?.('[data-sound], a[href], button, [role="tab"]')
      if (!el || (el as HTMLButtonElement).disabled) return
      const name = el.getAttribute('data-sound')
      if (name === 'off') return
      // Choosing a project (a case-study link, a tab, a list item) is a selection; everything else is a quiet tick.
      const href = el.getAttribute('href') ?? ''
      const picks = el.getAttribute('role') === 'tab' || /^\/(works|studio|engineering)\/[^/]/.test(href)
      playSound((name as SoundName | null) ?? (picks ? 'select' : 'nav'))
    },
    { capture: true, passive: true },
  )
  // Never leave anything ringing across a page hide.
  window.addEventListener('pagehide', () => {
    if (ctx) void ctx.suspend().catch(() => undefined)
  })
}
