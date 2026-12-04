import { handleEnquiry } from '../server/enquiry.js'

/*
  Project enquiries on Vercel (/api/enquiry). Set RESEND_API_KEY + ENQUIRY_TO (and ENQUIRY_FROM), and/or
  ENQUIRY_WEBHOOK_URL, in the project's Environment Variables (see .env.example). Other hosts: call
  handleEnquiry(request, env) from their function format; it takes and returns web-standard Request/Response.
*/

declare const process: { env: Record<string, string | undefined> }

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  return handleEnquiry(request, process.env, ip)
}
