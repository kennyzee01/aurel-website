import { handleAU } from '../server/au'

/*
  AU's endpoint on Vercel (/api/au). Set ANTHROPIC_API_KEY (and optionally AU_MODEL) in the project's Environment
  Variables. Other hosts: call handleAU(request, env) from their function format; it takes and returns web-standard
  Request/Response.
*/

declare const process: { env: Record<string, string | undefined> }

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  return handleAU(request, process.env, ip)
}
