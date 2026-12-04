import { AU_CONFIG } from './config'

/*
  How the site talks to its servers. AU (server/au.ts, /api/au): the browser sends the visitor's conversation and the
  project they have described on /start; AU's instructions, Aurel's facts and the API key all stay on the server.
  Enquiries (server/enquiry.ts, /api/enquiry): delivered by the server, and reported as sent only when it confirms.
*/

export type AuMessage = { role: 'user' | 'assistant'; content: string }
export type AuAction = 'book' | 'enquiry' | 'contact'
/**
 * What AU understood of the visitor's project, as ids from content/start.ts and short summaries in their words.
 * `details`: audience, stage, constraints and the like, for the form's "Anything else" answer.
 */
export type AuBrief = { area?: string; service?: string; summary?: string; goals?: string; timeline?: string; details?: string }
export type AuReply = { reply: string; actions: AuAction[]; service: string; brief?: AuBrief }

/** Why a reply didn't arrive, so the panel can say something useful. */
export class AuError extends Error {
  kind: 'offline' | 'busy' | 'failed'
  constructor(kind: 'offline' | 'busy' | 'failed', message: string) {
    super(message)
    this.kind = kind
  }
}

const toReply = (data: Partial<AuReply>): AuReply => {
  if (typeof data.reply !== 'string' || !data.reply.trim()) throw new AuError('failed', 'Empty reply.')
  return {
    reply: data.reply.trim(),
    actions: Array.isArray(data.actions) ? data.actions : [],
    service: typeof data.service === 'string' ? data.service : '',
    brief: data.brief && typeof data.brief === 'object' ? data.brief : undefined,
  }
}

/**
 * Asks AU for its reply. `onText` receives the reply as it is written (the whole text so far, each time); the promise
 * resolves with the finished reply and its next steps. Endpoints that don't stream answer with JSON instead.
 */
export async function askAU(messages: AuMessage[], context: Record<string, string>, onText: (text: string) => void, signal?: AbortSignal): Promise<AuReply> {
  let res: Response
  try {
    res = await fetch(AU_CONFIG.chatEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream, application/json' },
      body: JSON.stringify({ messages, context }),
      signal,
    })
  } catch (err) {
    if (signal?.aborted) throw err
    throw new AuError('failed', 'The network request failed.')
  }
  if (res.status === 503) {
    const body = (await res.json().catch(() => ({}))) as { error?: string }
    throw body.error === 'not_configured' ? new AuError('offline', 'AU is not configured on the server.') : new AuError('busy', 'AU is busy.')
  }
  if (res.status === 429) throw new AuError('busy', 'Too many messages.')
  if (!res.ok) throw new AuError('failed', `AU's server answered ${res.status}.`)
  if (!(res.headers.get('content-type') ?? '').includes('text/event-stream') || !res.body) return toReply((await res.json()) as Partial<AuReply>)

  // Server-sent events: `delta` {text}, `reset`, then `done` {reply…} or `error` {error}.
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ''
  let text = ''
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += value
      let end: number
      while ((end = buffer.indexOf('\n\n')) >= 0) {
        const frame = buffer.slice(0, end)
        buffer = buffer.slice(end + 2)
        const event = /^event: (.*)$/m.exec(frame)?.[1]
        const data = JSON.parse(/^data: (.*)$/m.exec(frame)?.[1] ?? '{}') as { text?: string; error?: string } & Partial<AuReply>
        if (event === 'delta' && data.text) onText((text += data.text))
        else if (event === 'reset') onText((text = ''))
        else if (event === 'done') return toReply(data)
        else if (event === 'error') throw new AuError(data.error === 'busy' ? 'busy' : 'failed', `AU couldn't answer (${data.error}).`)
      }
    }
  } catch (err) {
    if (signal?.aborted || err instanceof AuError) throw err
    throw new AuError('failed', 'The reply was cut off.')
  }
  throw new AuError('failed', 'The reply was cut off.')
}

/* Enquiries -------------------------------------------------------------------------------------------------------- */

export type Enquiry = {
  /** Generated once per enquiry: sending it twice is recognised and ignored by the server. */
  id: string
  name: string
  email: string
  phone?: string
  company?: string
  contactMethod: string
  /** The project, in words: approach, area, service, description, goals, timeline, budget, extra. */
  project: Record<string, string>
  conversation?: AuMessage[]
  page: string
  /** Left empty by people; bots fill it in. */
  website?: string
}

export type SubmitResult = { ok: true; reference: string } | { ok: false; reason: 'not_configured' | 'invalid' | 'busy' | 'failed'; message?: string }

/** Sends the enquiry. Resolves ok only when the server confirms it was delivered to Aurel. */
export async function submitEnquiry(e: Enquiry, signal?: AbortSignal): Promise<SubmitResult> {
  let res: Response
  try {
    res = await fetch(AU_CONFIG.enquiryEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(e), signal })
  } catch {
    return { ok: false, reason: 'failed', message: 'We couldn’t reach our server. Check your connection and try again.' }
  }
  const body = (await res.json().catch(() => ({}))) as { reference?: string; error?: string; message?: string }
  if (res.ok && body.reference) return { ok: true, reference: body.reference }
  if (res.status === 503 && body.error === 'not_configured') return { ok: false, reason: 'not_configured' }
  if (res.status === 400) return { ok: false, reason: 'invalid', message: body.message }
  if (res.status === 429 || res.status === 409) return { ok: false, reason: 'busy', message: body.message }
  return { ok: false, reason: 'failed', message: body.message }
}

/** The enquiry written out as plain text, for sending by email instead (kept short enough for an email link). */
export const enquiryText = (e: Enquiry) =>
  [
    `Name: ${e.name}`,
    `Email: ${e.email}`,
    e.phone && `Phone: ${e.phone}`,
    e.company && `Company: ${e.company}`,
    `Preferred contact: ${e.contactMethod}`,
    '',
    ...Object.entries(e.project).map(([k, v]) => `${k.charAt(0).toUpperCase() + k.slice(1)}: ${v}`),
  ]
    .filter((l): l is string => typeof l === 'string')
    .join('\n')
    .slice(0, 1800)
