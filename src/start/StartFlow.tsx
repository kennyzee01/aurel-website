import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AU_GOLD, AuFace } from '../components/au/AuFace'
import { AU_CONFIG } from '../components/au/config'
import { history, useConversation } from '../components/au/conversation'
import { START_INTRO, START_QUESTIONS } from '../content/start'
import {
  answers,
  back,
  budgetsFor,
  opts,
  contactMethods,
  division,
  goStep,
  next,
  servicesFor,
  setBrief,
  setMode,
  stepProblems,
  stepsFor,
  useStart,
  type Brief,
  type StepId,
} from './brief'
import { copyText, gmailUrl, outlookUrl, plainEmail, prepareEmail, type HandoffEnquiry, type PreparedEmail } from './handoff'
import { Arrow, FieldError, FromAu, Inline, Label, Row, Scale, cx, fieldCls, mono, toneOf } from './ui'

/*
  The conversation side of /start: one question (or one small group) at a time, in the order the visitor's answers make
  relevant (brief.ts › stepsFor). Every answer is kept when going back or switching to AU; the review lets any answer
  be changed before sending.

  Set as a document, not a stack of cards: a slim progress rule with the step and the enquiry's context above it, the
  question in large type, answers shaped to the question (ruled rows, a photographic split, an index of services,
  writing lines, short tags), and the controls at opposite ends of one rule: Back left, the next step right.
*/

const STEP_NAMES: Record<StepId, string> = {
  opening: 'Start',
  thinking: 'Your idea',
  area: 'Area',
  service: 'Service',
  describe: 'The project',
  timing: 'Timing',
  extra: 'Details',
  contact: 'Contact',
  review: 'Review',
}

/** Timeline answers that aren't a point on the scale; they sit beneath it as plain choices. */
const LOOSE = new Set(['flexible', 'timeline-unsure'])

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const whatsapp = !!AU_CONFIG.whatsapp
const pad = (n: number) => String(n).padStart(2, '0')

export function StartFlow() {
  const s = useStart()
  const b = s.brief
  const steps = stepsFor(b)
  const at = Math.max(0, steps.indexOf(s.step))
  const step = steps[at] ?? 'opening'
  const [tried, setTried] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const panelTop = useRef<HTMLDivElement>(null)
  const shown = useRef(step)

  // A new step: errors reset, the question is announced, and if the question is out of view it comes back into view.
  // Compared with the step last shown, so arriving on the page (or an effect run twice) never jumps or steals focus.
  useEffect(() => {
    if (shown.current === step) return
    shown.current = step
    setTried(false)
    heading.current?.focus({ preventScroll: true })
    const top = panelTop.current?.getBoundingClientRect().top ?? 0
    if (top < 60 || top > window.innerHeight * 0.6) panelTop.current?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' })
  }, [step])

  const problems = stepProblems(step, b, whatsapp)
  const err = (k: keyof Brief) => (tried ? problems[k] : undefined)
  const proceed = () => {
    setTried(true)
    if (Object.keys(problems).length) return
    next()
  }
  /** Picking a single answer moves on after a moment, so the choice is seen to register. */
  const pickAndGo = (patch: Partial<Brief>) => {
    setBrief(patch)
    window.setTimeout(() => next(), reduced() ? 0 : 340)
  }

  return (
    <div ref={panelTop} className="scroll-mt-24">
      <Progress steps={steps} at={at} />

      <div key={step} className="start-step pt-10 sm:pt-12">
        {step === 'opening' && (
          <Question refEl={heading} title={START_QUESTIONS.opening.question} hint={START_QUESTIONS.opening.hint}>
            <div role="radiogroup" aria-label={START_QUESTIONS.opening.question} className="border-t border-fg/10">
              {opts(START_QUESTIONS.opening.options).map((o, i) => (
                <Row
                  key={o.id}
                  size="lg"
                  index={i + 1}
                  selected={b.path === o.id}
                  label={o.label}
                  text={o.text}
                  tag={o.id === 'talk' ? <AuTag /> : undefined}
                  onSelect={() => {
                    if (o.id === 'talk') {
                      setBrief({ path: 'talk' })
                      setMode('au')
                    } else pickAndGo({ path: o.id as Brief['path'] })
                  }}
                />
              ))}
            </div>
          </Question>
        )}

        {step === 'thinking' && (
          <Question refEl={heading} title={START_QUESTIONS.thinking.question} hint={START_QUESTIONS.thinking.hint} error={err('thinking')}>
            <div role="radiogroup" aria-label={START_QUESTIONS.thinking.question} className="border-t border-fg/10">
              {opts(START_QUESTIONS.thinking.options).map((o, i) => (
                <Row key={o.id} index={i + 1} selected={b.thinking === o.id} label={o.label} text={o.text} onSelect={() => pickAndGo({ thinking: o.id })} />
              ))}
            </div>
          </Question>
        )}

        {step === 'area' && <AreaStep refEl={heading} b={b} error={err('area')} onPick={(area) => (area === 'unsure' ? setBrief({ area }) : pickAndGo({ area }))} fromAu={s.fromAu.includes('area')} />}

        {step === 'service' && (
          <Question
            refEl={heading}
            title={division(b) === 'engineering' ? START_QUESTIONS.engineeringServices.question : START_QUESTIONS.studioServices.question}
            hint="Choose the closest. You can explain the rest in your own words next."
            error={err('service')}
            badge={s.fromAu.includes('service') ? <FromAu /> : undefined}
          >
            {/* An index of services, in two columns where there's room. */}
            <div role="radiogroup" aria-label="Service" className="grid border-t border-fg/10 sm:grid-cols-2 sm:gap-x-8">
              {servicesFor(division(b)).map((o) => (
                <Row key={o.id} selected={b.service === o.id} label={o.label} text={o.text} onSelect={() => pickAndGo({ service: o.id })} />
              ))}
            </div>
          </Question>
        )}

        {step === 'describe' && (
          <Question refEl={heading} title={b.path === 'idea' ? START_QUESTIONS.describe.ideaQuestion : START_QUESTIONS.describe.briefQuestion} hint="Plain words are best. There are no wrong answers here.">
            <div className="grid gap-10">
              <div>
                <Label htmlFor="st-description" aside={s.fromAu.includes('description') ? <FromAu /> : undefined}>
                  {START_QUESTIONS.describe.descriptionLabel}
                </Label>
                <textarea
                  id="st-description"
                  value={b.description}
                  onChange={(e) => setBrief({ description: e.target.value })}
                  rows={4}
                  maxLength={4000}
                  placeholder={(division(b) === 'engineering' && START_QUESTIONS.describe.engineeringDescriptionExample) || START_QUESTIONS.describe.descriptionExample}
                  aria-invalid={!!err('description')}
                  aria-describedby="st-description-err"
                  className={cx(fieldCls, 'resize-y')}
                />
                <FieldError id="st-description-err">{err('description')}</FieldError>
              </div>
              <div>
                <Label htmlFor="st-goals" optional aside={s.fromAu.includes('goals') ? <FromAu /> : undefined}>
                  {START_QUESTIONS.describe.goalsLabel}
                </Label>
                <textarea id="st-goals" value={b.goals} onChange={(e) => setBrief({ goals: e.target.value })} rows={2} maxLength={1000} placeholder={(division(b) === 'engineering' && START_QUESTIONS.describe.engineeringGoalsExample) || START_QUESTIONS.describe.goalsExample} className={cx(fieldCls, 'resize-y')} />
              </div>
            </div>
          </Question>
        )}

        {step === 'timing' && <TimingStep refEl={heading} b={b} fromAu={s.fromAu.includes('timeline')} />}

        {step === 'extra' && (
          <Question refEl={heading} title={START_QUESTIONS.extra.question} hint={START_QUESTIONS.extra.hint}>
            <Label htmlFor="st-extra" optional aside={s.fromAu.includes('extra') ? <FromAu /> : undefined}>
              Anything at all
            </Label>
            <textarea id="st-extra" value={b.extra} onChange={(e) => setBrief({ extra: e.target.value })} rows={4} maxLength={4000} placeholder={(division(b) === 'engineering' && START_QUESTIONS.extra.engineeringExample) || START_QUESTIONS.extra.example} className={cx(fieldCls, 'resize-y')} />
          </Question>
        )}

        {step === 'contact' && <ContactStep refEl={heading} b={b} err={err} onEnter={proceed} />}

        {step === 'review' && <Review refEl={heading} />}
      </div>

      {step !== 'review' && step !== 'opening' && (
        <Controls
          back={
            <button type="button" onClick={back} className={backCls}>
              <Arrow back /> {s.fromReview ? 'Review' : 'Back'}
            </button>
          }
          primary={
            <button type="button" onClick={proceed} data-sound="press" className={primaryCls}>
              {s.fromReview ? 'Back to review' : steps[at + 1] === 'review' ? 'Review my project' : 'Continue'} <Arrow />
            </button>
          }
        />
      )}

      {step !== 'review' && <AuInvite />}
    </div>
  )
}

/* Pieces ----------------------------------------------------------------------------------------------------------- */

/** The question: clearly the focus of its column, a step below the page's headline. */
const questionCls = 'm-0 max-w-[22ch] text-[clamp(1.7rem,1.35rem+1.15vw,2.35rem)] leading-[1.1] font-semibold tracking-[-0.035em] text-balance text-text-main outline-none'

const backCls =
  '-ml-2 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[6px] px-2 text-[14.5px] font-medium text-text-sub-1 transition-colors hover:text-text-main focus-visible:outline-2 focus-visible:outline-indigo'
const primaryCls =
  'inline-flex min-h-12 cursor-pointer items-center gap-3 rounded-full bg-btn px-6 text-[15px] font-medium text-btn-fg transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo sm:px-7'

/** Back at the left end, the next step at the right: never side by side as if they were equal. */
function Controls({ back, primary }: { back: ReactNode; primary: ReactNode }) {
  return (
    <div className="mt-12 flex items-center justify-between gap-4 border-t border-fg/12 pt-6">
      {back}
      {primary}
    </div>
  )
}

/**
 * Where the visitor is, without a component in the way: the step and its name, what kind of enquiry this is becoming,
 * and a single slim rule that fills in the accent. Stays in view on phones and tablets while answering.
 */
function Progress({ steps, at }: { steps: StepId[]; at: number }) {
  const { brief: b } = useStart()
  const known = steps.length > 1
  const d = division(b)
  const done = known ? at / (steps.length - 1) : 0
  const context = d ? `${d === 'studio' ? 'Studio' : 'Engineering'} enquiry` : b.area === 'unsure' ? 'Area to decide together' : b.path === 'idea' ? 'Exploring an idea' : b.path === 'brief' ? 'Project brief' : undefined
  return (
    <div className="z-10 -mx-5 bg-page/95 px-5 pt-4 pb-0 backdrop-blur-md max-lg:sticky max-lg:top-[72px] sm:-mx-8 sm:px-8 md:-mx-12 md:px-12 lg:mx-0 lg:bg-transparent lg:px-0 lg:pt-0 lg:backdrop-blur-none">
      <div className="flex items-center justify-between gap-4">
        <p className={cx(mono, 'm-0 flex items-center gap-2.5 text-text-sub-1')} aria-live="polite">
          {known ? (
            <>
              <span className="text-text-main tabular-nums">{pad(at + 1)}</span>
              <span className="text-text-sub-2 tabular-nums">/ {pad(steps.length)}</span>
              <span aria-hidden className="h-px w-4 bg-fg/25" />
              <span>{STEP_NAMES[steps[at]]}</span>
            </>
          ) : (
            'Let’s begin'
          )}
        </p>
        {context && (
          <p key={context} className={cx(mono, 'start-step m-0 flex items-center gap-2 truncate text-text-sub-1')}>
            <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-[var(--acc)]" />
            <span className="truncate">{context}</span>
          </p>
        )}
      </div>
      <div aria-hidden className="relative mt-4 h-px bg-fg/12">
        <span className="start-progress absolute -top-[0.5px] left-0 h-[2px] bg-[var(--acc)]" style={{ width: `${Math.max(done * 100, known ? 2 : 0)}%` }} />
      </div>
    </div>
  )
}

function Question({ refEl, title, hint, error, badge, children }: { refEl: React.RefObject<HTMLHeadingElement | null>; title: string; hint?: string; error?: string; badge?: ReactNode; children: ReactNode }) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="contents">
        <h2 ref={refEl} tabIndex={-1} className={questionCls}>
          {title}
        </h2>
      </legend>
      {(hint || badge) && (
        <p className="mt-4 mb-0 flex max-w-[52ch] flex-wrap items-center gap-x-3 gap-y-2 text-[15.5px] leading-[1.55] text-text-sub-1">
          {hint}
          {badge}
        </p>
      )}
      <div className="mt-10">{children}</div>
      {error && (
        <p role="alert" className="mt-5 mb-0 text-[13.5px] text-[#C2410C] dark:text-[#ff9a6b]">
          {error}
        </p>
      )}
    </fieldset>
  )
}

/** "I'd rather talk" leads to AU: said plainly, in AU's gold. */
const AuTag = () => (
  <span className={cx(mono, 'inline-flex items-center gap-1.5 text-[10px] text-[#8B6A1F] dark:text-[#e9c27a]')}>
    <span aria-hidden className="size-1.5 rounded-full" style={{ background: AU_GOLD }} />
    With AU, our AI assistant
  </span>
)

/** Studio or Engineering: the one question shown with pictures, since the two practices look so different. */
function AreaStep({ refEl, b, error, onPick, fromAu }: { refEl: React.RefObject<HTMLHeadingElement | null>; b: Brief; error?: string; onPick: (a: Brief['area']) => void; fromAu: boolean }) {
  const q = START_QUESTIONS.area
  const options = opts(q.options)
  const img = (id: string) => (id === 'studio' ? START_INTRO.divisions.studio.image : id === 'engineering' ? START_INTRO.divisions.engineering.image : '')
  const chosen = b.area === 'studio' || b.area === 'engineering'
  return (
    <Question refEl={refEl} title={q.question} hint={q.hint} error={error} badge={fromAu ? <FromAu /> : undefined}>
      <div role="radiogroup" aria-label={q.question}>
        <div className="grid grid-cols-2 gap-4 sm:gap-6">
          {options
            .filter((o) => o.id !== 'unsure')
            .map((o) => {
              const on = b.area === o.id
              return (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => onPick(o.id as Brief['area'])}
                  data-sound="press"
                  style={{ ['--tone' as string]: toneOf(o.id as 'studio' | 'engineering') }}
                  className={cx(
                    'group min-w-0 cursor-pointer text-left transition-opacity duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo',
                    chosen && !on && 'opacity-50 hover:opacity-80',
                  )}
                >
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-[4px] bg-tint">
                    {img(o.id) && <img src={img(o.id)} alt="" loading="lazy" className="size-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.03]" />}
                  </span>
                  <span aria-hidden className="mt-4 block h-[2px] bg-[var(--tone)] transition-[width] duration-500 ease-[cubic-bezier(0.2,0,0,1)]" style={{ width: on ? '100%' : '2rem' }} />
                  <span className="mt-4 flex items-start justify-between gap-3">
                    <span className={cx(mono, 'pt-[3px] text-[11px] text-text-main')}>{o.label}</span>
                    <RadioMark on={on} />
                  </span>
                  {o.text && <span className="mt-2.5 block text-[14px] leading-[1.5] text-text-sub-1 max-sm:text-[13px]">{o.text}</span>}
                </button>
              )
            })}
        </div>
        {options
          .filter((o) => o.id === 'unsure')
          .map((o) => (
            <div key={o.id} className="mt-8 border-t border-fg/10">
              <Row selected={b.area === 'unsure'} label={o.label} text={o.text} onSelect={() => onPick('unsure')} />
            </div>
          ))}
      </div>
      {b.area === 'unsure' && (
        <div className="start-step mt-8 grid gap-5 border-l-2 border-fg/15 pl-5 sm:pl-6">
          <p className={cx(mono, 'm-0 text-text-sub-1')}>A quick guide</p>
          {(['studio', 'engineering'] as const).map((d) => (
            <p key={d} className="m-0 text-[15px] leading-[1.6] text-text-main">
              <span aria-hidden className="mr-2.5 inline-block h-3 w-[2px] translate-y-[1px]" style={{ background: toneOf(d) }} />
              {q.help[d]}{' '}
              <button type="button" onClick={() => onPick(d)} className="cursor-pointer font-medium whitespace-nowrap underline decoration-fg/30 underline-offset-4 hover:decoration-fg">
                Choose {d === 'studio' ? START_INTRO.divisions.studio.name : START_INTRO.divisions.engineering.name}
              </button>
            </p>
          ))}
          <p className="m-0 text-[14.5px] leading-[1.6] text-text-sub-1">{q.help.neither}</p>
        </div>
      )}
    </Question>
  )
}

const RadioMark = ({ on }: { on: boolean }) => (
  <span aria-hidden className={cx('grid size-[18px] shrink-0 place-items-center rounded-full border transition-[border-color] duration-200', on ? 'border-[var(--tone)]' : 'border-fg/25 group-hover:border-fg/50')}>
    <span className={cx('size-2 rounded-full bg-[var(--tone)] transition-[scale] duration-300', on ? 'scale-100' : 'scale-0')} />
  </span>
)

function TimingStep({ refEl, b, fromAu }: { refEl: React.RefObject<HTMLHeadingElement | null>; b: Brief; fromAu: boolean }) {
  const t = START_QUESTIONS.timing
  const budgets = budgetsFor(division(b))
  const timelines = opts(t.timelines)
  const setTimeline = (id: string) => setBrief({ timeline: b.timeline === id ? undefined : id })
  const setBudget = (id: string) => setBrief({ budget: b.budget === id ? undefined : id })
  return (
    <Question refEl={refEl} title={t.question} hint={t.hint}>
      <div className="grid gap-12">
        <div>
          <Label optional aside={fromAu ? <FromAu /> : undefined}>
            {t.timelineLabel}
          </Label>
          <div className="mt-5">
            <Scale label={t.timelineLabel} items={timelines.filter((o) => !LOOSE.has(o.id))} value={b.timeline} onSelect={(id) => setTimeline(id)} />
            {timelines.some((o) => LOOSE.has(o.id)) && (
              <div role="radiogroup" aria-label={`${t.timelineLabel}: other answers`} className="mt-2 flex flex-wrap gap-x-7">
                {timelines
                  .filter((o) => LOOSE.has(o.id))
                  .map((o) => (
                    <Inline key={o.id} selected={b.timeline === o.id} onSelect={() => setTimeline(o.id)}>
                      {o.label}
                    </Inline>
                  ))}
              </div>
            )}
          </div>
        </div>
        {budgets.length > 0 && (
          <div>
            <Label optional>{t.budgetLabel}</Label>
            <div className="mt-5">
              <Scale label={t.budgetLabel} items={budgets} value={b.budget} onSelect={(id) => setBudget(id)} />
              <div className="mt-2 flex">
                <Inline selected={b.budget === 'discuss'} onSelect={() => setBudget('discuss')}>
                  {t.budgetUnsure}
                </Inline>
              </div>
            </div>
          </div>
        )}
        <p className="-mt-6 mb-0 text-[12.5px] text-text-sub-2">Select a choice again to clear it.</p>
      </div>
    </Question>
  )
}

function ContactStep({ refEl, b, err, onEnter }: { refEl: React.RefObject<HTMLHeadingElement | null>; b: Brief; err: (k: keyof Brief) => string | undefined; onEnter: () => void }) {
  const q = START_QUESTIONS.contact
  const methods = contactMethods(whatsapp)
  const method = methods.some((m) => m.id === b.contactMethod) ? b.contactMethod : 'email'
  const needsPhone = method === 'phone' || method === 'whatsapp'
  const enter = (e: React.KeyboardEvent) => e.key === 'Enter' && (e.preventDefault(), onEnter())
  return (
    <Question refEl={refEl} title={q.question} hint={q.hint}>
      <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
        <div>
          <Label htmlFor="st-name">Full name</Label>
          <input id="st-name" value={b.name} onChange={(e) => setBrief({ name: e.target.value })} onKeyDown={enter} autoComplete="name" maxLength={120} placeholder="Your name" aria-invalid={!!err('name')} aria-describedby="st-name-err" className={fieldCls} />
          <FieldError id="st-name-err">{err('name')}</FieldError>
        </div>
        <div>
          <Label htmlFor="st-email">Email</Label>
          <input id="st-email" type="email" inputMode="email" value={b.email} onChange={(e) => setBrief({ email: e.target.value })} onKeyDown={enter} autoComplete="email" maxLength={200} placeholder="name@company.com" aria-invalid={!!err('email')} aria-describedby="st-email-err" className={fieldCls} />
          <FieldError id="st-email-err">{err('email')}</FieldError>
        </div>
        <div>
          <Label htmlFor="st-phone" optional={!needsPhone}>
            Phone number
          </Label>
          <input id="st-phone" type="tel" inputMode="tel" value={b.phone} onChange={(e) => setBrief({ phone: e.target.value })} onKeyDown={enter} autoComplete="tel" maxLength={40} placeholder="Including country code" aria-invalid={!!err('phone')} aria-describedby="st-phone-err" className={fieldCls} />
          <FieldError id="st-phone-err">{err('phone')}</FieldError>
        </div>
        <div>
          <Label htmlFor="st-company" optional>
            Company or organisation
          </Label>
          <input id="st-company" value={b.company} onChange={(e) => setBrief({ company: e.target.value })} onKeyDown={enter} autoComplete="organization" maxLength={160} placeholder="If there is one" className={fieldCls} />
        </div>
        <div className="sm:col-span-2">
          <Label>How would you like us to reply?</Label>
          <div role="radiogroup" aria-label="How would you like us to reply?" className="mt-2 flex flex-wrap gap-x-8">
            {methods.map((m) => (
              <Inline key={m.id} selected={method === m.id} onSelect={() => setBrief({ contactMethod: m.id })}>
                {m.label}
              </Inline>
            ))}
          </div>
        </div>
      </div>
      <Privacy className="mt-10" />
    </Question>
  )
}

export function Privacy({ className = '' }: { className?: string }) {
  const p = START_QUESTIONS.privacy
  return (
    <p className={cx('m-0 max-w-[60ch] text-[12.5px] leading-[1.6] text-text-sub-2', className)}>
      <span className={cx(mono, 'mr-2 text-[10px] text-text-sub-1')}>Privacy</span>
      {p.text}{' '}
      {p.policyUrl && (
        <a href={p.policyUrl} className="text-text-sub-1 underline decoration-fg/30 underline-offset-2 hover:text-text-main">
          Privacy policy
        </a>
      )}
    </p>
  )
}

/* Review and send -------------------------------------------------------------------------------------------------- */

/** 'opening': the reassurance shows for a moment, then the email app opens. 'opened': it has been asked to open. */
type Status = { s: 'idle' } | { s: 'opening'; email: PreparedEmail } | { s: 'opened'; email: PreparedEmail; copiedFull: boolean }
type Line = { step: StepId; label: string; value?: string; optional?: boolean; key?: keyof Brief }

function Review({ refEl }: { refEl: React.RefObject<HTMLHeadingElement | null> }) {
  const st = useStart()
  const b = st.brief
  const { entries } = useConversation()
  const chat = history(entries)
  const [includeChat, setIncludeChat] = useState(true)
  const [status, setStatus] = useState<Status>({ s: 'idle' })
  const [copied, setCopied] = useState(false)
  const a = answers(b)
  const steps = stepsFor(b)
  const method = contactMethods(whatsapp).find((m) => m.id === b.contactMethod)?.label ?? 'Email'
  const missing = steps.filter((x) => x !== 'review' && Object.keys(stepProblems(x, b, whatsapp)).length)
  const r = START_QUESTIONS.review ?? { question: 'Here’s your project.', hint: 'Change anything before you send it.', send: 'Send project enquiry', note: '' }

  const project: Line[] = [
    { step: 'opening', label: 'Approach', value: a.approach },
    ...(steps.includes('thinking') ? [{ step: 'thinking' as const, label: 'Thinking about', value: a.thinking }] : []),
    { step: 'area', label: 'Area', value: a.area, key: 'area' },
    ...(steps.includes('service') ? [{ step: 'service' as const, label: 'Service', value: a.service, key: 'service' as const }] : []),
    { step: 'describe', label: b.path === 'idea' ? 'The idea' : 'The project', value: a.description, key: 'description' },
    { step: 'describe', label: 'Wants to achieve', value: a.goals, optional: true, key: 'goals' },
    { step: 'timing', label: 'Timeline', value: a.timeline, optional: true, key: 'timeline' },
    { step: 'timing', label: 'Budget', value: a.budget, optional: true },
    // Shown whenever it says something (AU may have filled it on a path without that question), since it is sent.
    ...(steps.includes('extra') || a.extra ? [{ step: 'extra' as const, label: 'Also', value: a.extra, optional: true, key: 'extra' as const }] : []),
  ]
  const you: Line[] = [
    { step: 'contact', label: 'Name', value: b.name.trim() },
    { step: 'contact', label: 'Email', value: b.email.trim() },
    { step: 'contact', label: 'Phone', value: b.phone.trim() || undefined, optional: true },
    { step: 'contact', label: 'Company', value: b.company.trim() || undefined, optional: true },
    { step: 'contact', label: 'Reply by', value: method },
  ]

  const enquiry = (): HandoffEnquiry => ({
    ...a,
    name: b.name.trim(),
    email: b.email.trim(),
    phone: b.phone.trim() || undefined,
    company: b.company.trim() || undefined,
    replyBy: method,
    conversation: includeChat && chat.length ? chat : undefined,
  })

  // Sending, for now, is a handoff to the visitor's own email app (handoff.ts): nothing is sent from this page.
  const send = async () => {
    if (status.s === 'opening' || missing.length) return
    const email = prepareEmail(enquiry())
    // A long enquiry is shortened in the email link, so the whole of it goes on the clipboard as well.
    const copiedFull = email.shortened ? await copyText(plainEmail(email)) : false
    setCopied(false)
    setStatus({ s: 'opening', email })
    window.setTimeout(() => {
      window.location.href = email.mailto
      setStatus({ s: 'opened', email, copiedFull })
    }, 700)
  }
  const copy = async (email: PreparedEmail) => setCopied(await copyText(plainEmail(email)))
  const userMessages = chat.filter((m) => m.role === 'user').length

  return (
    <div>
      <h2 ref={refEl} tabIndex={-1} className={questionCls}>
        {r.question}
      </h2>
      <p className="mt-4 mb-0 max-w-[52ch] text-[15.5px] leading-[1.55] text-text-sub-1">{r.hint}</p>

      <Ledger n={1} title="The project" lines={project} fromAu={st.fromAu} />
      <Ledger n={2} title="You" lines={you} fromAu={st.fromAu} />

      {chat.length > 0 && (
        <label className="mt-8 flex cursor-pointer items-start gap-3.5 text-[14px] leading-[1.55] text-text-sub-1">
          <input type="checkbox" checked={includeChat} onChange={(e) => setIncludeChat(e.target.checked)} className="mt-[3px] size-4 shrink-0 accent-[var(--c-navy)]" />
          <span>
            Include my conversation with AU ({userMessages} message{userMessages === 1 ? '' : 's'}), so the team has the full picture.
          </span>
        </label>
      )}

      {status.s !== 'idle' && <Handoff status={status} copied={copied} onCopy={() => void copy(status.email)} />}

      {/* The conclusion: a heavier rule, a plain note, and the one action that sends. */}
      <div className="mt-12 border-t-2 border-fg pt-6">
        {missing.length > 0 ? (
          <p role="alert" className="m-0 text-[13.5px] leading-[1.55] text-[#C2410C] dark:text-[#ff9a6b]">
            A few answers are still needed before this can be sent. Use “Edit” beside them.
          </p>
        ) : (
          r.note && <p className="m-0 text-[13.5px] leading-[1.55] text-text-sub-2">{r.note}</p>
        )}
        <div className="mt-6 flex items-center justify-between gap-4">
          <button type="button" onClick={back} className={backCls}>
            <Arrow back /> Back
          </button>
          <button
            type="button"
            onClick={() => void send()}
            disabled={status.s === 'opening' || missing.length > 0}
            aria-busy={status.s === 'opening'}
            data-sound="press"
            className="group inline-flex min-h-14 cursor-pointer items-center justify-center gap-3 rounded-full bg-btn px-6 text-[15.5px] font-semibold tracking-[-0.01em] text-btn-fg shadow-[inset_0_-3px_0_var(--acc)] transition-[transform,opacity] duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:translate-y-0 sm:min-h-[60px] sm:px-8 sm:text-[16.5px]"
          >
            {status.s === 'opening' ? (
              <>
                <span aria-hidden className="start-spinner size-4 rounded-full border-2 border-current border-r-transparent" /> Opening your email…
              </>
            ) : (
              <>
                {r.send} <span aria-hidden className="transition-transform duration-200 group-enabled:group-hover:translate-x-1">→</span>
              </>
            )}
          </button>
        </div>
        <div className="mt-10 border-t border-fg/12 pt-5">
          <button type="button" onClick={() => setMode('au')} className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-[14px] font-medium text-text-sub-1 hover:text-text-main">
            <AuFace size={24} still /> Rather talk it over first? Continue with AU
          </button>
        </div>
      </div>
    </div>
  )
}

/** What happens after Send: the email is ready in the visitor's own app, with ways in for anyone without one. */
function Handoff({ status, copied, onCopy }: { status: Exclude<Status, { s: 'idle' }>; copied: boolean; onCopy: () => void }) {
  const email = status.email
  const link = 'font-medium text-text-main underline decoration-fg/25 underline-offset-4 hover:decoration-fg'
  const pill = 'inline-flex min-h-11 cursor-pointer items-center rounded-full border border-fg/20 px-5 text-[14px] font-medium text-text-main hover:border-fg/40'
  return (
    <Note>
      <p className="m-0 font-medium text-text-main">Your email is ready. All that’s left is to press Send.</p>
      <p className="mt-1.5 mb-0">
        {status.s === 'opening' ? 'Opening it in your email app' : 'It’s open in your email app'}, addressed to {email.to} with your project written out. Nothing is sent until you send it there.
      </p>
      {status.s === 'opened' && email.shortened && (
        <p className="mt-1.5 mb-0">
          {status.copiedFull
            ? 'Your project is long, so the email holds a shortened version. The full text is copied: paste it in as the message if you’d like us to have every word.'
            : 'Your project is long, so the email holds a shortened version. Use “Copy enquiry” below for the full text.'}
        </p>
      )}
      {status.s === 'opened' && (
        <>
          <p className="mt-4 mb-0">
            Didn’t open, or no email app set up?{' '}
            <a href={email.mailto} className={link}>
              Try again
            </a>
            , or send it from your browser:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={gmailUrl(email)} target="_blank" rel="noopener noreferrer" className={pill}>
              Open in Gmail
            </a>
            <a href={outlookUrl(email)} target="_blank" rel="noopener noreferrer" className={pill}>
              Open in Outlook
            </a>
            <button type="button" onClick={onCopy} className={pill}>
              {copied ? 'Copied' : 'Copy enquiry'}
            </button>
          </div>
          <p aria-live="polite" className="mt-2 mb-0 text-[13px] text-text-sub-2">
            {copied ? `Copied, with the address and subject. Paste it into any email to ${email.to}.` : ''}
          </p>
        </>
      )}
    </Note>
  )
}

/** One part of the review: a numbered head, then each answer on its own rule with an Edit beside it. */
function Ledger({ n, title, lines, fromAu }: { n: number; title: string; lines: Line[]; fromAu: Array<keyof Brief> }) {
  return (
    <section className="mt-12">
      <h3 className={cx(mono, 'm-0 flex items-center gap-3 text-text-main')}>
        <span className="text-text-sub-2 tabular-nums">{pad(n)}</span>
        {title}
      </h3>
      <dl className="m-0 mt-4 border-t border-fg/15">
        {lines
          .filter((l) => l.value || !l.optional)
          .map((l, i) => (
            <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1.5 border-b border-fg/10 py-4 sm:grid-cols-[9.5rem_minmax(0,1fr)_auto]">
              <dt className="pt-[3px] text-[13px] text-text-sub-2">{l.label}</dt>
              <dd className={cx('m-0 min-w-0 text-[15.5px] leading-[1.55] break-words whitespace-pre-line max-sm:col-span-2 max-sm:row-start-2', l.value ? 'text-text-main' : 'text-[#C2410C] dark:text-[#ff9a6b]')}>
                {l.value ?? 'Still needed'}
                {l.value && l.key && fromAu.includes(l.key) && (
                  <span className="mt-1.5 block">
                    <FromAu />
                  </span>
                )}
              </dd>
              <dd className="m-0 self-start max-sm:col-start-2 max-sm:row-start-1">
                <button type="button" onClick={() => goStep(l.step, true)} className="-my-1 inline-flex min-h-8 cursor-pointer items-center rounded-[4px] px-1 text-[13px] font-medium text-text-sub-1 underline decoration-fg/25 underline-offset-4 hover:text-text-main hover:decoration-fg" aria-label={`Edit ${l.label.toLowerCase()}`}>
                  Edit
                </button>
              </dd>
            </div>
          ))}
      </dl>
    </section>
  )
}

/** A message set against a rule at its left, not in a box. */
function Note({ children, tone }: { children: ReactNode; tone?: 'warn' }) {
  return (
    <div role={tone === 'warn' ? 'alert' : 'status'} className={cx('mt-8 border-l-2 py-1 pl-5 text-[14px] leading-[1.6] text-text-sub-1', tone === 'warn' ? 'border-[#C2410C]' : 'border-fg/30')}>
      {children}
    </div>
  )
}

/** The other way in: AU, said plainly and set apart by its own gold mark, at the foot of every step. */
function AuInvite() {
  const { entries } = useConversation()
  const talked = entries.some((e) => e.kind === 'user')
  return (
    <div className="mt-16 sm:mt-20">
      <span aria-hidden className="block h-[2px] w-8" style={{ background: AU_GOLD }} />
      <button type="button" onClick={() => setMode('au')} className="group mt-5 flex w-full cursor-pointer items-start gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo sm:gap-5">
        <AuFace size={40} still className="shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-[17px] leading-[1.4] font-medium tracking-[-0.015em] text-text-main">
            {talked ? (
              'Your conversation with AU is saved.'
            ) : (
              <>
                {START_QUESTIONS.au.prompt}{' '}
                <span className="underline decoration-[#D9A23C]/50 decoration-2 underline-offset-[5px] transition-[text-decoration-color] group-hover:decoration-[#D9A23C]">{START_QUESTIONS.au.action}.</span>
              </>
            )}
          </span>
          <span className="mt-1.5 block text-[14px] leading-[1.55] text-text-sub-1">
            {talked ? (
              <span className="underline decoration-[#D9A23C]/50 decoration-2 underline-offset-[5px] group-hover:decoration-[#D9A23C]">Continue with AU</span>
            ) : (
              'AU is Aurel’s AI assistant. It sees what you’ve answered here, and can turn your conversation into this same enquiry.'
            )}
          </span>
        </span>
        <span className="pt-1 text-text-sub-2 transition-transform group-hover:translate-x-1">
          <Arrow />
        </span>
      </button>
    </div>
  )
}
