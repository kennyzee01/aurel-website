import { useSyncExternalStore } from 'react'
import { START_QUESTIONS, type Division, type StartChoice } from '../content/start'

/*
  The visitor's project, as one shared record. The guided questions on /start, the direct brief and AU all read and
  write it, so switching between them never loses anything, and AU starts from what the visitor has already said.
  Kept in sessionStorage: a reload or a visit to another page in the same tab keeps it; closing the tab clears it.
*/

export type Path = 'idea' | 'brief' | 'talk'
export type Brief = {
  path?: Path
  thinking?: string
  /** 'unsure' when the visitor asked for help deciding. */
  area?: Division | 'unsure'
  service?: string
  description: string
  goals: string
  timeline?: string
  budget?: string
  extra: string
  name: string
  email: string
  phone: string
  company: string
  contactMethod: string
}
export type StepId = 'opening' | 'thinking' | 'area' | 'service' | 'describe' | 'timing' | 'extra' | 'contact' | 'review'
export type Sent = { reference: string; name: string; method: string; at: string }

type State = {
  brief: Brief
  step: StepId
  mode: 'form' | 'au'
  /** Fields AU filled in from the conversation, so the form can say so. */
  fromAu: Array<keyof Brief>
  /** Editing an answer from the review: Continue returns there. */
  fromReview: boolean
  sent: Sent | null
  /** One id per enquiry, so a double click or a retry can never send it twice. */
  enquiryId: string
}

const KEY = 'aurel-start'
const newId = () => (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`)
const emptyBrief = (): Brief => ({ description: '', goals: '', extra: '', name: '', email: '', phone: '', company: '', contactMethod: 'email' })
const initial = (): State => ({ brief: emptyBrief(), step: 'opening', mode: 'form', fromAu: [], fromReview: false, sent: null, enquiryId: newId() })

function load(): State {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as State
      return { ...initial(), ...s, brief: { ...emptyBrief(), ...s.brief } }
    }
  } catch {
    /* storage unavailable or damaged: start fresh */
  }
  return initial()
}

let state: State = typeof window === 'undefined' ? initial() : load()
const listeners = new Set<() => void>()
function set(patch: Partial<State>) {
  state = { ...state, ...patch }
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* kept in memory only */
  }
  listeners.forEach((l) => l())
}

export const useStart = () =>
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => void listeners.delete(cb)
    },
    () => state,
  )
export const getStart = () => state

/* Choices and labels ----------------------------------------------------------------------------------------------- */

/** Choices added in the admin may have no id yet: their label stands in for it. Empty choices are skipped. */
export const opts = (list: StartChoice[] | undefined): StartChoice[] =>
  (list ?? []).filter((o) => o && o.label?.trim()).map((o) => ({ ...o, id: o.id || o.label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') }))
export const choice = (list: StartChoice[] | undefined, id?: string) => (id ? opts(list).find((o) => o.id === id) : undefined)
export const division = (b: Brief): Division | undefined => (b.area === 'studio' || b.area === 'engineering' ? b.area : undefined)
export const servicesFor = (d?: Division) => opts(d === 'studio' ? START_QUESTIONS.studioServices.options : d === 'engineering' ? START_QUESTIONS.engineeringServices.options : [])
export const budgetsFor = (d?: Division) => opts(d ? START_QUESTIONS.timing.budgets[d] : START_QUESTIONS.timing.budgets.general)
export const contactMethods = (whatsapp: boolean) => opts(START_QUESTIONS.contact.methods).filter((m) => m.id !== 'whatsapp' || whatsapp)

/** The visitor's answers in words, as the team and AU read them. */
export function answers(b: Brief) {
  const d = division(b)
  return {
    approach: choice(START_QUESTIONS.opening.options, b.path)?.label,
    thinking: choice(START_QUESTIONS.thinking.options, b.thinking)?.label,
    area: b.area === 'unsure' ? 'Not sure yet' : choice(START_QUESTIONS.area.options, b.area)?.label,
    service: choice(servicesFor(d), b.service)?.label,
    description: b.description.trim() || undefined,
    goals: b.goals.trim() || undefined,
    timeline: choice(START_QUESTIONS.timing.timelines, b.timeline)?.label,
    budget: b.budget === 'discuss' ? START_QUESTIONS.timing.budgetUnsure : choice(budgetsFor(d), b.budget)?.label,
    extra: b.extra.trim() || undefined,
  }
}

/* The steps -------------------------------------------------------------------------------------------------------- */

/** The questions for this visitor, in order: only those their earlier answers make relevant. */
export function stepsFor(b: Brief): StepId[] {
  const service: StepId[] = division(b) ? ['service'] : []
  if (b.path === 'idea') return ['opening', 'thinking', 'area', ...service, 'describe', 'timing', 'contact', 'review']
  if (b.path === 'brief') return ['opening', 'area', ...service, 'describe', 'timing', 'extra', 'contact', 'review']
  return ['opening']
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
/** What's missing before a step can be left, in words; '' when it's complete. */
export function stepProblems(step: StepId, b: Brief, whatsapp: boolean): Partial<Record<keyof Brief, string>> {
  const p: Partial<Record<keyof Brief, string>> = {}
  if (step === 'opening' && !b.path) p.path = 'Choose the option closest to you.'
  if (step === 'thinking' && !b.thinking) p.thinking = 'Choose a starting point. “Not entirely sure yet” is fine.'
  if (step === 'area' && !b.area) p.area = 'Choose an area, or “I’m not sure”.'
  if (step === 'service' && division(b) && !choice(servicesFor(division(b)), b.service)) p.service = 'Choose the closest one, or “Something else”.'
  if (step === 'describe' && b.description.trim().length < 10) p.description = 'A sentence or two, in your own words.'
  if (step === 'contact') {
    if (b.name.trim().length < 2) p.name = 'Please add your name.'
    if (!EMAIL_RE.test(b.email.trim())) p.email = 'Please add an email address we can reply to.'
    const method = contactMethods(whatsapp).some((m) => m.id === b.contactMethod) ? b.contactMethod : 'email'
    if ((method === 'phone' || method === 'whatsapp') && b.phone.replace(/\D/g, '').length < 7) p.phone = `Add a number for ${method === 'whatsapp' ? 'WhatsApp' : 'the call'}, or choose email.`
  }
  return p
}

/* Changing things -------------------------------------------------------------------------------------------------- */

export function setBrief(patch: Partial<Brief>) {
  const brief = { ...state.brief, ...patch }
  // A different area makes the earlier service choice meaningless.
  if (patch.area && patch.area !== state.brief.area && !choice(servicesFor(division(brief)), brief.service)) brief.service = undefined
  if (patch.area && patch.area !== state.brief.area && brief.budget && brief.budget !== 'discuss') brief.budget = undefined
  set({ brief, fromAu: state.fromAu.filter((k) => !(k in patch)) })
}
export const goStep = (step: StepId, fromReview = false) => set({ step, mode: 'form', fromReview })
export const setMode = (mode: 'form' | 'au') => set({ mode })

export function next() {
  const steps = stepsFor(state.brief)
  if (state.fromReview) return set({ step: 'review', fromReview: false })
  const i = steps.indexOf(state.step)
  set({ step: steps[Math.min(i + 1, steps.length - 1)] ?? 'opening' })
}
export function back() {
  const steps = stepsFor(state.brief)
  if (state.fromReview) return set({ step: 'review', fromReview: false })
  const i = steps.indexOf(state.step)
  set({ step: steps[Math.max(i - 1, 0)] ?? 'opening' })
}

/** From AU back to the form: to the first question that still needs an answer, or the review if none does. */
export function continueToForm(whatsapp: boolean) {
  const brief = { ...state.brief, path: state.brief.path === 'idea' ? ('idea' as const) : ('brief' as const) }
  const steps = stepsFor(brief).filter((s) => s !== 'opening')
  const open = steps.find((s) => s !== 'review' && Object.keys(stepProblems(s, brief, whatsapp)).length)
  set({ brief, mode: 'form', step: open ?? 'review', fromReview: false })
}

/** What AU heard, filled into the answers the visitor hasn't given yet. Their own answers always win. */
export function applyFromAu(x: { area?: string; service?: string; summary?: string; goals?: string; timeline?: string; details?: string }) {
  const b = { ...state.brief }
  const filled: Array<keyof Brief> = []
  if (!b.area && (x.area === 'studio' || x.area === 'engineering')) {
    b.area = x.area
    filled.push('area')
  }
  if (!b.service && x.service && choice(servicesFor(division(b)), x.service)) {
    b.service = x.service
    filled.push('service')
  }
  if (!b.description.trim() && x.summary) {
    b.description = x.summary
    filled.push('description')
  }
  if (!b.goals.trim() && x.goals) {
    b.goals = x.goals
    filled.push('goals')
  }
  if (!b.timeline && x.timeline && choice(START_QUESTIONS.timing.timelines, x.timeline)) {
    b.timeline = x.timeline
    filled.push('timeline')
  }
  if (!b.extra.trim() && x.details) {
    b.extra = x.details
    filled.push('extra')
  }
  if (filled.length) set({ brief: b, fromAu: [...new Set([...state.fromAu, ...filled])] })
}

export const markSent = (sent: Sent) => set({ sent, step: 'review', fromReview: false })
/** A fresh start after an enquiry was sent: the answers go, the contact details stay. */
export function startAnother() {
  const { name, email, phone, company, contactMethod } = state.brief
  set({ ...initial(), brief: { ...emptyBrief(), name, email, phone, company, contactMethod } })
}
