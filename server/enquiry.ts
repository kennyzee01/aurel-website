/*
  Project enquiries (/api/enquiry), from the "Start a project" page and AU. Web-standard Request → Response, so the
  same handler runs in the Vite dev/preview server (vite.config.ts), as a Vercel function (api/enquiry.ts), or on any
  host that speaks fetch.

  An enquiry is only reported as received when it has been delivered to Aurel through at least one channel:

    RESEND_API_KEY + ENQUIRY_TO    Email to the team via Resend (resend.com). ENQUIRY_FROM is the sender, e.g.
                                   "Aurel website <enquiries@yourdomain.com>" (a domain verified in Resend);
                                   defaults to Resend's test sender, which only delivers to your own Resend address.
    ENQUIRY_WEBHOOK_URL            JSON POSTed to any HTTPS endpoint that answers 2xx when it has stored or forwarded
                                   it: a CRM, Zapier/Make, or a form service such as Formspree.

  With neither set the endpoint answers 503 {error:'not_configured'}, and the page offers the visitor their email
  app instead. Nothing is stored here: the channels above are the record. All settings are server-only.

  Protection: field validation, a hidden field bots fill in, 5 enquiries per 10 minutes per address, and an id per
  enquiry so a double click or a retry is delivered once (per server instance).
*/

export type EnquiryEnv = { RESEND_API_KEY?: string; ENQUIRY_TO?: string; ENQUIRY_FROM?: string; ENQUIRY_WEBHOOK_URL?: string }

type Msg = { role: 'user' | 'assistant'; content: string }
type Enquiry = {
  id: string
  name: string
  email: string
  phone?: string
  company?: string
  contactMethod: string
  project: Record<string, string>
  conversation?: Msg[]
  page: string
}

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PROJECT_KEYS = ['approach', 'thinking', 'area', 'service', 'description', 'goals', 'timeline', 'budget', 'extra']
const LABELS: Record<string, string> = { approach: 'Approach', thinking: 'Thinking about', area: 'Area', service: 'Service', description: 'Project', goals: 'Wants to achieve', timeline: 'Timeline', budget: 'Budget', extra: 'Also' }

const hits = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > 5
}

/** Enquiries already delivered (id → reference) or being delivered right now (id → null). */
const seen = new Map<string, string | null>()

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim().slice(0, max) : '')

function validate(raw: unknown): { ok: true; e: Enquiry; bot: boolean } | { ok: false; message: string } {
  if (!raw || typeof raw !== 'object') return { ok: false, message: 'Invalid request.' }
  const r = raw as Record<string, unknown>
  const id = str(r.id, 80)
  const name = str(r.name, 120)
  const email = str(r.email, 200)
  const phone = str(r.phone, 40)
  const company = str(r.company, 160)
  const contactMethod = ['email', 'phone', 'whatsapp'].includes(String(r.contactMethod)) ? String(r.contactMethod) : 'email'
  if (!/^[\w-]{8,80}$/.test(id)) return { ok: false, message: 'Invalid request.' }
  if (name.length < 2) return { ok: false, message: 'Please add your name.' }
  if (!EMAIL_RE.test(email)) return { ok: false, message: 'Please add an email address we can reply to.' }
  if (contactMethod !== 'email' && phone.replace(/\D/g, '').length < 7) return { ok: false, message: 'Please add a phone number, or choose email.' }
  const p = (r.project && typeof r.project === 'object' ? r.project : {}) as Record<string, unknown>
  const project: Record<string, string> = {}
  for (const k of PROJECT_KEYS) {
    const v = str(p[k], k === 'description' || k === 'extra' ? 4000 : 1000)
    if (v) project[k] = v
  }
  if ((project.description ?? '').length < 10) return { ok: false, message: 'Please describe the project in a sentence or two.' }
  const conversation = Array.isArray(r.conversation)
    ? r.conversation
        .filter((m): m is Msg => !!m && typeof m === 'object' && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
        .slice(-40)
        .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }))
    : undefined
  const page = str(r.page, 200) || '/start'
  return { ok: true, bot: !!str(r.website, 200), e: { id, name, email, phone: phone || undefined, company: company || undefined, contactMethod, project, conversation: conversation?.length ? conversation : undefined, page } }
}

function asText(e: Enquiry, reference: string) {
  const method = e.contactMethod === 'whatsapp' ? 'WhatsApp' : e.contactMethod === 'phone' ? 'Phone call' : 'Email'
  return [
    `New project enquiry ${reference}`,
    '',
    `Name: ${e.name}`,
    `Email: ${e.email}`,
    e.phone && `Phone: ${e.phone}`,
    e.company && `Company: ${e.company}`,
    `Prefers: ${method}`,
    '',
    ...PROJECT_KEYS.filter((k) => e.project[k]).map((k) => `${LABELS[k]}: ${e.project[k]}`),
    ...(e.conversation ? ['', '— Conversation with AU (AI assistant) —', ...e.conversation.map((m) => `${m.role === 'user' ? 'Visitor' : 'AU'}: ${m.content}`)] : []),
    '',
    `Sent from ${e.page}`,
  ]
    .filter((l): l is string => typeof l === 'string')
    .join('\n')
}

async function deliver(e: Enquiry, reference: string, env: EnquiryEnv): Promise<{ delivered: boolean; tried: number }> {
  const text = asText(e, reference)
  const subject = `Project enquiry ${reference}: ${e.project.service || e.project.area || 'New project'} — ${e.name}`
  const jobs: Array<Promise<boolean>> = []
  if (env.RESEND_API_KEY && env.ENQUIRY_TO) {
    jobs.push(
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: env.ENQUIRY_FROM || 'Aurel website <onboarding@resend.dev>',
          to: env.ENQUIRY_TO.split(',').map((s) => s.trim()).filter(Boolean),
          reply_to: e.email,
          subject,
          text,
        }),
        signal: AbortSignal.timeout(15_000),
      }).then(
        async (r) => (r.ok ? true : (console.error('[enquiry] email answered', r.status, (await r.text()).slice(0, 300)), false)),
        (err) => (console.error('[enquiry] email failed', err), false),
      ),
    )
  }
  if (env.ENQUIRY_WEBHOOK_URL && /^https:\/\//i.test(env.ENQUIRY_WEBHOOK_URL)) {
    jobs.push(
      fetch(env.ENQUIRY_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ reference, subject, ...e, _replyto: e.email, _subject: subject, message: text }),
        signal: AbortSignal.timeout(15_000),
      }).then(
        async (r) => (r.ok ? true : (console.error('[enquiry] webhook answered', r.status, (await r.text()).slice(0, 300)), false)),
        (err) => (console.error('[enquiry] webhook failed', err), false),
      ),
    )
  }
  const results = await Promise.all(jobs)
  return { delivered: results.some(Boolean), tried: jobs.length }
}

export async function handleEnquiry(req: Request, env: EnquiryEnv, ip = 'local'): Promise<Response> {
  if (req.method !== 'POST') return json(405, { error: 'method' })
  const raw = await req.text().catch(() => '')
  if (raw.length > 200_000) return json(413, { error: 'too_large', message: 'That enquiry is too long to send. Please shorten it.' })
  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return json(400, { error: 'invalid', message: 'Invalid request.' })
  }
  const v = validate(body)
  if (!v.ok) return json(400, { error: 'invalid', message: v.message })
  const reference = `AUR-${v.e.id.replace(/[^a-z0-9]/gi, '').slice(-6).toUpperCase()}`

  // Already delivered: the same enquiry sent again (a retry or a double click).
  const prior = seen.get(v.e.id)
  if (prior) return json(200, { ok: true, reference: prior, duplicate: true })
  if (prior === null) return json(409, { error: 'in_progress', message: 'Your enquiry is already being sent.' })

  if (!(env.RESEND_API_KEY && env.ENQUIRY_TO) && !env.ENQUIRY_WEBHOOK_URL) return json(503, { error: 'not_configured' })
  // Bots that filled the hidden field are told nothing different, and nothing is sent.
  if (v.bot) return json(200, { ok: true, reference })
  if (limited(ip)) return json(429, { error: 'busy', message: 'Several enquiries came from here in a short time. Please wait a few minutes and try again.' })

  seen.set(v.e.id, null)
  const out = await deliver(v.e, reference, env)
  if (!out.delivered) {
    seen.delete(v.e.id)
    return json(502, { error: 'delivery_failed', message: 'Your enquiry couldn’t be delivered just now. Nothing was sent. Please try again in a moment.' })
  }
  seen.set(v.e.id, reference)
  if (seen.size > 2000) seen.clear()
  return json(200, { ok: true, reference })
}
