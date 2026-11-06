import { useRef, useState } from 'react'
import { AuFace, type AuMood } from '../components/au/AuFace'
import { AuComposer, AuMessages, chip, goldRing, useStickToBottom } from '../components/au/AuThread'
import type { AuAction } from '../components/au/client'
import { AU_CONFIG } from '../components/au/config'
import { say, showContact, useConversation } from '../components/au/conversation'
import { START_QUESTIONS } from '../content/start'
import { answers, continueToForm, division, setBrief, setMode, useStart } from './brief'
import { Arrow, cx } from './ui'

/*
  AU, inside the page: the same conversation as the AU panel on every other page (components/au/conversation.ts),
  given room. AU is told what the visitor has already answered, and shows it here so they can see what it knows.
  "Turn this into an enquiry" returns to the form with what AU understood filled in where the visitor left gaps.
*/

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function StartAu() {
  const { entries, busy } = useConversation()
  const st = useStart()
  const [draft, setDraft] = useState('')
  const scroller = useRef<HTMLDivElement>(null)
  const still = reduced()
  useStickToBottom(scroller, still)
  const known = Object.entries(answers(st.brief)).filter(([k, v]) => !!v && k !== 'approach') as Array<[string, string]>
  const talked = entries.some((e) => e.kind === 'user')
  const mood: AuMood = busy ? 'think' : draft.trim() ? 'listen' : 'idle'
  const whatsapp = !!AU_CONFIG.whatsapp
  const toForm = () => continueToForm(whatsapp)

  const starters =
    division(st.brief) === 'engineering'
      ? ['Help me scope my project.', 'What do you need to know about the building?', 'What happens after I send an enquiry?']
      : division(st.brief) === 'studio'
        ? ['Help me work out where to begin.', 'What would a first version include?', 'What happens after I send an enquiry?']
        : ['I have an idea, but I’m not sure where to start.', 'Which part of Aurel fits my project?', 'How do you work out what a project costs?', 'What happens after I send an enquiry?']

  const act = (a: AuAction) => {
    if (a === 'enquiry') toForm()
    else if (a === 'book') {
      if (AU_CONFIG.bookingUrl) window.open(AU_CONFIG.bookingUrl, '_blank', 'noopener')
      else {
        if (st.brief.contactMethod === 'email') setBrief({ contactMethod: 'phone' })
        toForm()
      }
    } else showContact()
  }

  return (
    <div className="start-step flex flex-col overflow-hidden rounded-[10px] bg-[#FFFDF8] text-[#000010] shadow-[0_0_0_1px_rgba(0,0,16,0.08),0_24px_48px_-32px_rgba(0,0,16,0.3)]">
      <div className="flex items-center gap-3 border-b border-black/[0.06] px-5 py-4 sm:px-8">
        <button
          type="button"
          onClick={() => setMode('form')}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-2 text-[13.5px] font-medium text-[#45454f] hover:text-[#000010] focus-visible:outline-2 focus-visible:outline-[#000010]"
        >
          <Arrow back /> {st.brief.path && st.brief.path !== 'talk' ? 'Back to the form' : 'Use the form instead'}
        </button>
        <span className="flex-1" />
        <span className="font-mono text-[11px] tracking-[0.16em] text-[#8a8a94] uppercase">AU · AI assistant</span>
      </div>

      <div ref={scroller} className="max-h-[min(640px,calc(100svh-15rem))] min-h-[360px] overflow-y-auto overscroll-contain px-5 pb-5 sm:px-8" aria-live="polite">
        <div className="pt-7">
          <div className="flex items-start gap-4">
            <AuFace mood={mood} size={56} still={still} title="AU, the Aurel assistant" />
            <div className="min-w-0">
              <h2 className="m-0 font-mono text-[20px] leading-[1.3] font-medium tracking-[-0.01em] sm:text-[22px]">{talked ? 'Let’s keep going.' : 'Let’s talk it through.'}</h2>
              <p className="mt-2 mb-0 text-[14.5px] leading-[1.6] text-[#45454f]">Tell me what you have in mind, in your own words. I’ll ask what matters, explain how Aurel could help, and when you’re ready, turn it into an enquiry for the team.</p>
            </div>
          </div>
          <p className="mt-4 mb-0 rounded-[12px] bg-[#F7F1E3] px-3.5 py-2.5 text-[12.5px] leading-[1.5] text-[#6b5a35]">{START_QUESTIONS.au.disclosure}</p>

          {known.length > 0 && (
            <div className="mt-5">
              <p className="m-0 font-mono text-[10.5px] tracking-[0.16em] text-[#8a8a94] uppercase">What AU already knows</p>
              <ul className="mt-2.5 flex list-none flex-wrap gap-2 p-0">
                {known.map(([k, v]) => (
                  <li key={k} className="max-w-full truncate rounded-full bg-white px-3 py-1.5 text-[12.5px] text-[#45454f]" style={{ boxShadow: 'inset 0 0 0 1px rgba(0,0,16,0.08)' }} title={v}>
                    {v.length > 60 ? `${v.slice(0, 57)}…` : v}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {!talked && (
            <div className="mt-5">
              <p id="st-au-starts" className="m-0 font-mono text-[10.5px] tracking-[0.16em] text-[#8a8a94] uppercase">
                Or start with
              </p>
              <ul aria-labelledby="st-au-starts" className="mt-2.5 flex list-none flex-wrap gap-2 p-0">
                {starters.map((s) => (
                  <li key={s}>
                    <button type="button" onClick={() => say(s)} disabled={busy} className={chip} style={goldRing}>
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <AuMessages onAction={act} still={still} />
      </div>

      <div className="border-t border-black/[0.06] px-4 pt-3 pb-4 sm:px-7">
        <AuComposer draft={draft} setDraft={setDraft} placeholder={talked ? 'Reply to AU…' : 'Tell AU about your project…'} autoFocus />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="m-0 text-[12px] text-[#8a8a94]">Enter to send · Shift + Enter for a new line</p>
          <button
            type="button"
            onClick={toForm}
            disabled={!talked && !known.length}
            className={cx(
              'inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-[13.5px] font-medium transition-opacity disabled:cursor-default disabled:opacity-40',
              talked ? 'bg-[#000010] text-white hover:opacity-90' : 'text-[#000010]',
            )}
            style={talked ? undefined : goldRing}
          >
            Turn this into an enquiry <Arrow />
          </button>
        </div>
      </div>
    </div>
  )
}
