import { useEffect, useRef, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { AU_GOLD, AuFace } from './AuFace'
import { AU_CONFIG, mailto, whatsappLink } from './config'
import { reset, retry, say, useConversation, type Entry } from './conversation'
import type { AuAction } from './client'

/*
  The conversation itself (messages, AU's suggested next steps, notes when a reply can't arrive) and the box to write
  in. Shared by the AU panel on every page and the full conversation on /start, so both show the same conversation
  in the same way. AU keeps its own light palette in both themes.
*/

export const chip =
  'inline-flex min-h-9 cursor-pointer items-center rounded-full px-3.5 text-left text-[13px] leading-[1.25] font-medium text-[#000010] transition-colors hover:bg-[#F6EBD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000010] disabled:cursor-default disabled:opacity-50'
export const goldRing = { boxShadow: `inset 0 0 0 1px ${AU_GOLD}80` }

export const actionLabel = (a: AuAction) => (a === 'book' ? (AU_CONFIG.bookingUrl ? 'Book a discovery call' : 'Request a call') : a === 'enquiry' ? 'Turn this into an enquiry' : 'Talk to the team')

const Email = () => (
  <a href={mailto('A question for Aurel')} className="font-medium text-[#000010] underline decoration-black/25 underline-offset-2 hover:decoration-black">
    {AU_CONFIG.email}
  </a>
)

function Actions({ list, onAction }: { list: AuAction[]; onAction: (a: AuAction) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {list.map((a, i) => (
        <button
          key={a}
          type="button"
          onClick={() => onAction(a)}
          className={
            i === 0
              ? 'inline-flex min-h-9 cursor-pointer items-center rounded-full bg-[#000010] px-4 text-[13px] font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000010]'
              : chip
          }
          style={i === 0 ? undefined : goldRing}
        >
          {actionLabel(a)}
        </button>
      ))}
    </div>
  )
}

const NOTES: Record<Extract<Entry, { kind: 'note' }>['note'], { title: string; text: ReactNode; actions?: AuAction[]; retry?: boolean }> = {
  busy: { title: 'One moment', text: "That's a lot of messages in a short time. Give it a few seconds and try again.", retry: true },
  offline: {
    title: 'AU is offline right now',
    text: (
      <>
        I can't reply at the moment, but the team can. Send them your project, or write to <Email />.
      </>
    ),
    actions: ['enquiry', 'contact'],
  },
  failed: {
    title: 'Not delivered',
    text: (
      <>
        That didn't reach me. Try again, or write to <Email />.
      </>
    ),
    retry: true,
  },
}

/** The messages. `scroller` is the element that scrolls, kept at the newest message. */
export function AuMessages({ onAction, still }: { onAction: (a: AuAction) => void; still: boolean }) {
  const { entries, busy, writing } = useConversation()
  if (!entries.length && !busy) return null
  return (
    <ol className="mt-6 flex list-none flex-col gap-4 border-t border-black/[0.06] p-0 pt-6">
      {entries.map((m, i) => {
        if (m.kind === 'user')
          return (
            <li key={i} className="au-msg ml-10 self-end rounded-[18px] rounded-br-[6px] bg-[#000010] px-4 py-2.5 text-[14.5px] leading-[1.5] whitespace-pre-wrap text-white">
              <span className="sr-only">You: </span>
              {m.text}
            </li>
          )
        if (m.kind === 'au')
          return (
            <li key={i} className="au-msg flex gap-2.5">
              <AuFace size={22} className="mt-0.5 shrink-0" still />
              <div className="min-w-0 flex-1">
                <p className="m-0 text-[14.5px] leading-[1.6] whitespace-pre-wrap">
                  <span className="sr-only">AU: </span>
                  {m.text}
                </p>
                {m.actions && <Actions list={m.actions} onAction={onAction} />}
              </div>
            </li>
          )
        if (m.kind === 'note') {
          const n = NOTES[m.note]
          return (
            <li key={i} className="au-msg rounded-[14px] bg-[#F7F1E3] px-4 py-3">
              <p className="m-0 font-mono text-[10px] tracking-[0.16em] text-[#8B6A1F] uppercase">{n.title}</p>
              <p className="mt-1.5 mb-0 text-[13.5px] leading-[1.55] text-[#45454f]">{n.text}</p>
              {n.retry && (
                <button type="button" onClick={retry} disabled={busy} className={`${chip} mt-3`} style={goldRing}>
                  Try again
                </button>
              )}
              {n.actions && <Actions list={n.actions} onAction={onAction} />}
            </li>
          )
        }
        const wa = whatsappLink("Hi Aurel, I'd like to talk about a project.")
        return (
          <li key={i} className="au-msg flex gap-2.5">
            <AuFace size={22} className="mt-0.5 shrink-0" still />
            <div className="min-w-0 flex-1">
              <p className="m-0 text-[14.5px] leading-[1.6]">You can reach the team directly. They read every message themselves.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={mailto('A project for Aurel')} className={chip} style={goldRing}>
                  Email {AU_CONFIG.email}
                </a>
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className={chip} style={goldRing}>
                    WhatsApp
                  </a>
                )}
              </div>
            </div>
          </li>
        )
      })}
      {/* AU thinking, then its reply as it is written. Read out once complete (the finished message), not word by word. */}
      {busy && !writing && (
        <li className="flex items-center gap-2.5 text-[13px] text-[#6b6b76]" aria-label="AU is replying">
          <AuFace mood="think" size={22} still={still} />
          <span className="au-dots" aria-hidden>
            <span />
            <span />
            <span />
          </span>
        </li>
      )}
      {busy && writing && (
        <li className="flex gap-2.5" aria-hidden>
          <AuFace mood="think" size={22} className="mt-0.5 shrink-0" still={still} />
          <p className="m-0 min-w-0 flex-1 text-[14.5px] leading-[1.6] whitespace-pre-wrap">{writing}</p>
        </li>
      )}
      {!busy && entries.some((e) => e.kind === 'user') && (
        <li className="flex justify-center pt-1">
          <button type="button" onClick={reset} className="cursor-pointer rounded-full px-2.5 py-1 text-[12px] text-[#8a8a94] underline decoration-black/15 underline-offset-2 transition-colors hover:text-[#000010] hover:decoration-black/40 focus-visible:outline-2 focus-visible:outline-[#000010]">
            Start a new conversation
          </button>
        </li>
      )}
    </ol>
  )
}

/** Keeps a scrolling element at the newest message. */
export function useStickToBottom(ref: React.RefObject<HTMLElement | null>, still: boolean) {
  const { entries, busy, writing } = useConversation()
  useEffect(() => {
    const el = ref.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: still ? 'auto' : 'smooth' })
  }, [entries, busy, still, ref])
  // While a reply streams in, follow it without animating every few words.
  useEffect(() => {
    const el = ref.current
    if (el && writing) el.scrollTop = el.scrollHeight
  }, [writing, ref])
}

/** The box to write in. Enter sends; Shift+Enter starts a new line. */
export function AuComposer({ draft, setDraft, placeholder, autoFocus, onSent }: { draft: string; setDraft: (v: string) => void; placeholder: string; autoFocus?: boolean; onSent?: () => void }) {
  const { busy } = useConversation()
  const input = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const el = input.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`
  }, [draft])
  useEffect(() => {
    if (autoFocus) window.setTimeout(() => input.current?.focus({ preventScroll: true }), 60)
  }, [autoFocus])
  const send = () => {
    if (say(draft)) {
      setDraft('')
      onSent?.()
    }
  }
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    send()
  }
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      send()
    }
  }
  return (
    <form onSubmit={onSubmit} className="flex items-end gap-2 rounded-[20px] bg-white px-2 py-2" style={{ boxShadow: 'inset 0 0 0 1px rgba(0,0,16,0.1)' }}>
      <label htmlFor="au-input" className="sr-only">
        Message AU
      </label>
      <textarea
        id="au-input"
        ref={input}
        rows={1}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        maxLength={1200}
        placeholder={placeholder}
        className="min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-[15px] leading-[1.35] text-[#000010] outline-none placeholder:text-[#9a9aa3]"
      />
      <button
        type="submit"
        aria-label="Send message"
        disabled={!draft.trim() || busy}
        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#000010] text-white transition-opacity disabled:cursor-default disabled:opacity-25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000010]"
      >
        <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
          <path d="M12 19V5M6 11l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </form>
  )
}
