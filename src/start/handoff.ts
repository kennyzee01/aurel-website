import type { AuMessage } from '../components/au/client'
import { AU_CONFIG } from '../components/au/config'

/*
  Temporary enquiry delivery: until the enquiry backend (server/enquiry.ts) has a delivery channel, Send writes the
  enquiry out as an addressed email and hands it to the visitor's own email app. Nothing leaves the browser until they
  press send there (or choose Gmail / Outlook on the web themselves).

  To go back to server delivery, have Review's send() in StartFlow.tsx call submitEnquiry (components/au/client.ts)
  again; the form itself doesn't change.
*/

/** What the visitor supplied, in words. Empty values are left out of the email. */
export type HandoffEnquiry = {
  name: string
  email: string
  phone?: string
  company?: string
  replyBy?: string
  approach?: string
  thinking?: string
  area?: string
  service?: string
  description?: string
  goals?: string
  timeline?: string
  budget?: string
  extra?: string
  conversation?: AuMessage[]
}

export type PreparedEmail = {
  to: string
  subject: string
  /** The whole enquiry, for copying. */
  body: string
  /** The body for Gmail / Outlook on the web, which take longer links than email apps. */
  webBody: string
  /** The email app link; its body is shortened if the full enquiry is too long for one. */
  mailto: string
  /** True when the mailto body had to be shortened. */
  shortened: boolean
}

/** Email apps (notably Outlook on Windows) drop links much past ~2,000 characters. */
const MAILTO_LIMIT = 1900
/** Gmail and Outlook on the web take far longer addresses, but not unlimited ones. */
const WEB_LIMIT = 7000

const OTHER = /^something else$/i

/** "Project Enquiry — Brand Identity", from the most specific thing the visitor chose. */
export function enquirySubject(e: HandoffEnquiry) {
  const topic = (e.service && !OTHER.test(e.service) && e.service) || (e.area && !/not sure/i.test(e.area) && `${e.area} project`) || 'New Project'
  return `Project Enquiry — ${topic}`
}

const clip = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, '')}… [shortened]`)

function writeBody(e: HandoffEnquiry, cap = Infinity, withChat = true) {
  const line = (label: string, v?: string) => (v?.trim() ? `${label}: ${clip(v.trim(), cap)}` : null)
  const section = (title: string, lines: Array<string | null>) => {
    const kept = lines.filter((l): l is string => !!l)
    return kept.length ? [title, ...kept, ''] : []
  }
  const chat = withChat && e.conversation?.length ? e.conversation.map((m) => `${m.role === 'user' ? e.name || 'Visitor' : 'AU'}: ${clip(m.content.trim(), cap)}`) : []
  return [
    'NEW PROJECT ENQUIRY',
    '',
    ...section('PROJECT DETAILS', [
      line('Area', e.area),
      line('Service Required', e.service),
      line('Project Description', e.description),
      line('Goals', e.goals),
      line('Budget', e.budget),
      line('Expected Timeline', e.timeline),
    ]),
    ...section('CONTACT INFORMATION', [line('Name', e.name), line('Email', e.email), line('Company', e.company), line('Phone', e.phone), line('Preferred Reply', e.replyBy)]),
    ...section('ADDITIONAL INFORMATION', [line('Starting Point', e.approach), line('Thinking About', e.thinking), line('Anything Else', e.extra)]),
    ...(chat.length ? ['CONVERSATION WITH AU', ...chat, ''] : []),
    'Submitted through: Aurel Technologies Website',
  ].join('\n')
}

// RFC 6068: line breaks in a mailto body are CRLF.
const enc = (s: string) => encodeURIComponent(s.replace(/\r?\n/g, '\r\n'))
const mailtoOf = (to: string, subject: string, body: string) => `mailto:${to}?subject=${enc(subject)}&body=${enc(body)}`

// Too long for a link: leave out the AU conversation first, then shorten the longest answers step by step.
// Names, contact details and choices are never shortened.
const FITS: Array<[number, boolean]> = [[Infinity, true], [Infinity, false], [900, false], [600, false], [400, false], [250, false], [150, false], [80, false], [40, false]]
function fit(e: HandoffEnquiry, url: (body: string) => string, limit: number) {
  for (const [cap, chat] of FITS) {
    const body = writeBody(e, cap, chat)
    if (url(body).length <= limit) return body
  }
  return writeBody(e, 40, false)
}

export function prepareEmail(e: HandoffEnquiry): PreparedEmail {
  const to = AU_CONFIG.email
  const subject = enquirySubject(e)
  const body = writeBody(e)
  const mailBody = fit(e, (x) => mailtoOf(to, subject, x), MAILTO_LIMIT)
  // Gmail and Outlook on the web share a limit, so one body serves both; Outlook's address is the longer.
  const webBody = fit(e, (x) => outlookOf(to, subject, x), WEB_LIMIT)
  return { to, subject, body, webBody, mailto: mailtoOf(to, subject, mailBody), shortened: mailBody !== body }
}

const outlookOf = (to: string, subject: string, body: string) => `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(to)}&subject=${enc(subject)}&body=${enc(body)}`

export const gmailUrl = (p: PreparedEmail) => `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(p.to)}&su=${enc(p.subject)}&body=${enc(p.webBody)}`
export const outlookUrl = (p: PreparedEmail) => outlookOf(p.to, p.subject, p.webBody)

/** The enquiry as plain text, ready to paste into any email. */
export const plainEmail = (p: PreparedEmail) => `To: ${p.to}\nSubject: ${p.subject}\n\n${p.body}`

/** Copies text, with a fallback for browsers without the async clipboard (e.g. a plain-http preview). */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const t = document.createElement('textarea')
    t.value = text
    t.setAttribute('readonly', '')
    t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
    document.body.appendChild(t)
    t.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {
      ok = false
    }
    t.remove()
    return ok
  }
}
