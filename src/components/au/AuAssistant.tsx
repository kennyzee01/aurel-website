import { useCallback, useEffect, useRef, useState } from 'react'
import { navigate, usePath } from '../../router'
import { continueToForm, getStart, setBrief, setMode } from '../../start/brief'
import { AU_GOLD, AU_INK, AuFace, type AuMood } from './AuFace'
import { AuComposer, AuMessages, chip, goldRing, useStickToBottom } from './AuThread'
import type { AuAction } from './client'
import { AU_CONFIG } from './config'
import { reset, say, showContact, useConversation } from './conversation'

/*
  AU, Aurel's client assistant: a launcher at the bottom right of every page and a panel that opens from it.
  Mounted once beside the app (main.tsx), so it never duplicates.

  The conversation itself lives in conversation.ts and is shared with the full conversation on /start: it carries the
  project the visitor has described there, and survives page changes. On /start the launcher opens AU inside the page
  instead of this panel. "Turn this into an enquiry" (and "Request a call" without a booking page) continues on /start,
  with what AU has learned already filled in; nothing is ever reported as sent from here.
  Minimise (or Escape) keeps the conversation; Close ends it.
*/

type View = 'chat' | 'booking'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const phone = () => window.matchMedia('(max-width: 639px)').matches

/** Optional ways to begin. Visitors can always just type. */
const STARTERS = ['I have a product idea.', 'I need a website.', 'I need a brand identity.', 'I need engineering services.', 'I want to improve an existing product.', 'I have a project to discuss.']

/** Continue on /start: the project form, filled in from the conversation. A call request prefers a phone call. */
export function enquiryFromAu(call = false) {
  if (call && getStart().brief.contactMethod === 'email') setBrief({ contactMethod: 'phone' })
  continueToForm(!!AU_CONFIG.whatsapp)
  navigate('/start')
}

export function AuAssistant() {
  const path = usePath()
  const onStart = path === '/start'
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<View>('chat')
  const [hover, setHover] = useState(false)
  const [draft, setDraft] = useState('')
  const [pulse, setPulse] = useState<'greet' | 'ack' | null>(null)
  const { entries, busy } = useConversation()
  const list = useRef<HTMLDivElement>(null)
  const launcher = useRef<HTMLButtonElement>(null)
  const still = reduced()
  useStickToBottom(list, still)

  const mood: AuMood = pulse ?? (busy ? 'think' : draft.trim() ? 'listen' : 'idle')
  const flash = useCallback((m: 'greet' | 'ack', ms: number) => {
    setPulse(m)
    window.setTimeout(() => setPulse((p) => (p === m ? null : p)), ms)
  }, [])

  const show = () => {
    // On /start, AU opens inside the page, beside the project.
    if (onStart) {
      setMode('au')
      document.getElementById('start-panel')?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
      return
    }
    setOpen(true)
    setHover(false)
    flash('greet', 1400)
  }
  const minimise = useCallback(() => {
    setOpen(false)
    launcher.current?.focus({ preventScroll: true })
  }, [])
  const close = () => {
    reset()
    setDraft('')
    setView('chat')
    minimise()
  }

  // Arriving on /start with the panel open: the conversation moves into the page.
  useEffect(() => {
    if (onStart && open) {
      setOpen(false)
      setMode('au')
    }
  }, [onStart, open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (view !== 'chat') setView('chat')
      else minimise()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, view, minimise])

  useEffect(() => {
    if (!open || !phone()) return
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = prev
    }
  }, [open])

  const act = (a: AuAction) => {
    if (a === 'book') {
      if (AU_CONFIG.bookingUrl) setView('booking')
      else {
        setOpen(false)
        enquiryFromAu(true)
      }
    } else if (a === 'enquiry') {
      setOpen(false)
      enquiryFromAu()
    } else showContact()
  }

  const iconBtn =
    'flex size-9 cursor-pointer items-center justify-center rounded-full text-[#5b5b66] transition-colors hover:bg-black/[0.05] hover:text-[#000010] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#000010]'
  const started = entries.some((e) => e.kind === 'user')

  return (
    <div className="au-root" data-still={still || undefined}>
      {open && (
        <section
          id="au-panel"
          role="dialog"
          aria-label="Chat with AU, the Aurel assistant"
          className="au-panel fixed z-[90] flex flex-col overflow-hidden bg-[#FFFDF8] text-[#000010] max-sm:inset-x-2 max-sm:top-[max(4.5rem,8svh)] max-sm:bottom-2 max-sm:rounded-[22px] sm:right-5 sm:bottom-[5.25rem] sm:h-[min(620px,calc(100svh-11rem))] sm:w-[380px] sm:rounded-[24px]"
          style={{ boxShadow: '0 0 0 1px rgba(0,0,16,0.08), 0 24px 48px -32px rgba(0,0,16,0.28)' }}
        >
          <header className="flex items-center gap-3 px-4 pt-3.5 pb-2">
            {view === 'chat' ? (
              <AuFace mood={mood} size={28} still={still} />
            ) : (
              <button type="button" onClick={() => setView('chat')} aria-label="Back to the conversation" className={`${iconBtn} -ml-1.5`}>
                <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
                  <path d="m14 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )}
            <p className="m-0 flex min-w-0 flex-1 items-baseline gap-2">
              <span className="font-mono text-[13px] font-medium tracking-[0.12em]">AU</span>
              <span className="truncate text-[12.5px] text-[#6b6b76]">{view === 'chat' ? 'AI assistant' : 'Book a discovery call'}</span>
            </p>
            <button type="button" onClick={minimise} aria-label="Minimise chat" className={iconBtn}>
              <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
                <path d="M6 12h12" strokeLinecap="round" />
              </svg>
            </button>
            <button type="button" onClick={close} aria-label="Close chat and clear the conversation" className={iconBtn}>
              <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
                <path d="M7 7l10 10M17 7 7 17" strokeLinecap="round" />
              </svg>
            </button>
          </header>

          {view === 'booking' && AU_CONFIG.bookingUrl && (
            <div className="flex min-h-0 flex-1 flex-col px-3 pb-3">
              <iframe src={AU_CONFIG.bookingUrl} title="Book a discovery call with Aurel" className="min-h-0 w-full flex-1 rounded-[16px] bg-white" style={{ boxShadow: 'inset 0 0 0 1px rgba(0,0,16,0.08)' }} />
              <a href={AU_CONFIG.bookingUrl} target="_blank" rel="noopener noreferrer" className="mt-2.5 self-center text-[12.5px] text-[#6b6b76] underline decoration-black/20 underline-offset-2 hover:text-[#000010]">
                Open the booking page in a new tab
              </a>
            </div>
          )}

          {view === 'chat' && (
            <>
              <div ref={list} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4" aria-live="polite">
                <div className="pt-6 pb-2">
                  <AuFace mood={started ? 'idle' : mood} size={64} still={still} title="AU, the Aurel assistant" />
                  <h2 className="mt-5 mb-0 font-mono text-[17px] leading-[1.3] font-medium tracking-[0.01em]">Hi, I'm AU.</h2>
                  <p className="mt-2.5 mb-0 text-[14.5px] leading-[1.6] text-[#45454f]">
                    Have something you're looking to build, improve or bring to life? Tell me a little about it, and I'll help you work out how Aurel can make it happen.
                  </p>
                  <p className="mt-2 mb-0 text-[12px] leading-[1.5] text-[#8a8a94]">I'm an AI assistant, not a person. The team reads every enquiry themselves.</p>
                  {!started && (
                    <div className="mt-5">
                      <p id="au-starts" className="m-0 font-mono text-[10.5px] tracking-[0.16em] text-[#8a8a94] uppercase">
                        Or start with
                      </p>
                      <ul aria-labelledby="au-starts" className="mt-2.5 flex list-none flex-wrap gap-2 p-0">
                        {STARTERS.map((s) => (
                          <li key={s}>
                            <button type="button" onClick={() => say(s) && flash('ack', 650)} disabled={busy} className={chip} style={goldRing}>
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

              <div className="px-3 pt-1 pb-3">
                {/* Always within reach, never in the way. */}
                <div className="mb-2 flex items-center justify-center gap-1 text-[12.5px]">
                  {(['book', 'enquiry'] as const).map((a, i) => (
                    <span key={a} className="flex items-center gap-1">
                      {i > 0 && <span aria-hidden className="size-1 rounded-full" style={{ background: AU_GOLD }} />}
                      <button type="button" onClick={() => act(a)} className="cursor-pointer rounded-full px-2.5 py-1.5 font-medium text-[#45454f] transition-colors hover:bg-[#F6EBD3] hover:text-[#000010] focus-visible:outline-2 focus-visible:outline-[#000010]">
                        {a === 'book' ? (AU_CONFIG.bookingUrl ? 'Book a call' : 'Request a call') : 'Start a project'}
                      </button>
                    </span>
                  ))}
                </div>
                <AuComposer draft={draft} setDraft={setDraft} placeholder={started ? 'Reply to AU…' : 'Tell AU about your project…'} autoFocus onSent={() => flash('ack', 650)} />
              </div>
            </>
          )}
        </section>
      )}

      {/* On /start AU is part of the page itself, so the launcher steps aside rather than cover the form. */}
      <div className={`fixed right-4 bottom-4 z-[90] flex flex-col items-end sm:right-5 sm:bottom-5 ${open ? 'max-sm:hidden' : ''} ${onStart ? 'hidden' : ''}`}>
        {hover && !open && (
          <p role="status" className="au-hello pointer-events-none mb-2.5 rounded-[14px] rounded-br-[5px] bg-[#000010] px-3.5 py-2 text-[13px] leading-none whitespace-nowrap text-white">
            Hi, I'm AU. Need a hand?
          </p>
        )}
        <button
          ref={launcher}
          type="button"
          onClick={() => (open ? minimise() : show())}
          onMouseEnter={() => {
            setHover(true)
            if (!open) flash('greet', 1200)
          }}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          aria-expanded={onStart ? undefined : open}
          aria-controls={onStart ? 'start-panel' : 'au-panel'}
          aria-label={open ? 'Minimise AU' : 'Ask AU, the Aurel assistant'}
          data-sound="open"
          className="group flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[#FFFDF8] pr-4 pl-2 text-[14px] font-medium text-[#000010] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000010]"
          style={{ boxShadow: `0 0 0 1px rgba(0,0,16,0.1), 0 8px 20px -14px ${AU_INK}55` }}
        >
          <AuFace mood={open ? 'idle' : hover ? (pulse ?? 'idle') : 'idle'} size={32} still={still} />
          <span>{open ? 'Hide' : 'Ask AU'}</span>
        </button>
      </div>
    </div>
  )
}
