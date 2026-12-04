import { handleAU } from '../server/au.js'
import { AU_KNOWLEDGE } from '../server/auKnowledge.generated.js'

/*
  AU's endpoint on Vercel (/api/au). Set ANTHROPIC_API_KEY (and optionally AU_MODEL, AU_EFFORT) in the project's
  Environment Variables. AU's knowledge of Aurel is generated from the site's content and published CMS document
  when the site is built (scripts/au-knowledge.mjs). Other hosts: call handleAU(request, env, ip, knowledge) from their
  function format; it takes and returns web-standard Request/Response, and streams when asked to. vercel.json gives
  this function up to a minute, for long streamed replies.
*/

declare const process: { env: Record<string, string | undefined> }

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  return handleAU(request, process.env, ip, AU_KNOWLEDGE)
}
