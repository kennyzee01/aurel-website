import { useSyncExternalStore } from 'react'
import { answers, applyFromAu, getStart } from '../../start/brief'
import { AuError, askAU, type AuAction, type AuMessage } from './client'

/*
  The conversation with AU, shared by every place AU appears (the panel on every page, and the full conversation on
  /start). One conversation per tab: kept in sessionStorage so it survives page changes and reloads, and cleared only
  when the visitor closes it.

  Every request carries the project the visitor has described on /start, so AU never asks for it again; and what AU
  learns comes back as suggestions for the empty answers of that project (start/brief.ts).
*/

export type Entry =
  | { kind: 'user'; text: string }
  | { kind: 'au'; text: string; actions?: AuAction[] }
  | { kind: 'note'; note: 'busy' | 'offline' | 'failed' }
  | { kind: 'contact' }

/** `writing`: AU's reply as it streams in, shown until it is complete ('' while AU is thinking). */
type State = { entries: Entry[]; busy: boolean; writing: string; service: string }

const KEY = 'aurel-au'
function load(): State {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as { entries?: Entry[]; service?: string }
      // Only the conversation itself is kept; notes about failed requests are not worth restoring.
      return { entries: (s.entries ?? []).filter((e) => e.kind === 'user' || e.kind === 'au'), busy: false, writing: '', service: s.service ?? '' }
    }
  } catch {
    /* storage unavailable */
  }
  return { entries: [], busy: false, writing: '', service: '' }
}

let state: State = typeof window === 'undefined' ? { entries: [], busy: false, writing: '', service: '' } : load()
const listeners = new Set<() => void>()
let abort: AbortController | null = null

function set(patch: Partial<State>) {
  state = { ...state, ...patch }
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ entries: state.entries.filter((e) => e.kind === 'user' || e.kind === 'au'), service: state.service }))
  } catch {
    /* kept in memory only */
  }
  listeners.forEach((l) => l())
}

export const useConversation = () =>
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => void listeners.delete(cb)
    },
    () => state,
  )
export const getConversation = () => state

/** The conversation as the model sees it: the visitor's words and AU's replies, nothing else. */
export const history = (list: Entry[] = state.entries): AuMessage[] =>
  list.flatMap((m): AuMessage[] => (m.kind === 'user' ? [{ role: 'user', content: m.text }] : m.kind === 'au' ? [{ role: 'assistant', content: m.text }] : []))

/** The project so far, in words, for AU. */
function context() {
  const a = answers(getStart().brief)
  return Object.fromEntries(Object.entries(a).filter(([, v]) => !!v)) as Record<string, string>
}

async function converse(list: Entry[]) {
  set({ busy: true, writing: '' })
  const ctrl = new AbortController()
  abort = ctrl
  try {
    const out = await askAU(history(list), context(), (writing) => abort === ctrl && set({ writing }), ctrl.signal)
    if (out.brief) applyFromAu(out.brief)
    set({ entries: [...state.entries, { kind: 'au', text: out.reply, actions: out.actions.length ? out.actions : undefined }], writing: '', service: out.service || state.service })
  } catch (err) {
    if (ctrl.signal.aborted) return
    // A reply cut off part-way is withdrawn rather than left half-written.
    const kind = err instanceof AuError ? err.kind : 'failed'
    set({ entries: [...state.entries, { kind: 'note', note: kind === 'busy' ? 'busy' : kind === 'offline' ? 'offline' : 'failed' }], writing: '' })
    console.warn('[AU]', err)
  } finally {
    if (abort === ctrl) {
      abort = null
      set({ busy: false })
    }
  }
}

const withoutRetries = () => state.entries.filter((e) => !(e.kind === 'note' && e.note !== 'offline'))

export function say(text: string) {
  const t = text.trim()
  if (!t || state.busy) return false
  const list: Entry[] = [...withoutRetries(), { kind: 'user', text: t }]
  set({ entries: list })
  void converse(list)
  return true
}

/** Try the last message again after a failure. */
export function retry() {
  if (state.busy) return
  const list = withoutRetries()
  set({ entries: list })
  void converse(list)
}

export const showContact = () => set({ entries: [...state.entries, { kind: 'contact' }] })

/** Ends the conversation and forgets it. */
export function reset() {
  abort?.abort()
  abort = null
  set({ entries: [], busy: false, writing: '', service: '' })
}
