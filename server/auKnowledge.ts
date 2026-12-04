import { emptyDoc, type CmsDoc } from '../src/cms/doc'
import { applyData, migrateDoc } from '../src/cms/registry'
import { ENGINEERING_SERVICES, STUDIO_SERVICES } from '../src/components/au/knowledge'
import { EMAIL } from '../src/content/contact'
import { portfolio, type PortfolioProject } from '../src/content/portfolio'
import { stageLabel } from '../src/content/projects'
import { START_QUESTIONS } from '../src/content/start'
import { WORKS } from '../src/content/works'

/*
  AU's knowledge of Aurel, written out as plain text from the site's own content: the published CMS document applied
  to the built-in collections exactly as the public site applies it (cms/boot.ts), so a project that is hidden,
  unpublished or edited in the admin is hidden, unpublished or edited for AU too.

  Runs only where Vite can load the site's modules: in the dev/preview server (vite.config.ts, rebuilt per request so
  a new publish shows at once) and in scripts/au-knowledge.mjs, which writes server/auKnowledge.generated.ts for the
  production function (api/au.ts can't import the content modules: they don't carry .js extensions).

  Deliberately left out:
    - Budget ranges from the Start a project form (content/start.ts): placeholder figures, not prices.
    - Testimonials: not verified as client statements for AU to quote; AU points to the homepage instead.
    - Image alt text, colours, file paths and layout settings: not facts about the work.
*/

/** Keys whose values are presentation, media or ids rather than facts about the work. */
const SKIP = new Set([
  'src', 'srcSet', 'poster', 'video', 'film', 'image', 'images', 'card', 'main', 'screens', 'side', 'pic', 'pics', 'gallery',
  'presentation', 'compare', 'figures', 'preview', 'hero', 'sheets', 'documentation', 'outcomeImage', 'theme', 'display',
  'bg', 'colour', 'color', 'accent', 'tint', 'tints', 'tone', 'fit', 'kind', 'layout', 'id', 'slug', 'name', 'widths',
  'w', 'h', 'width', 'height', 'alt', 'href', 'x', 'y', 'span', 'device', 'labels', 'meta', 'categories', 'filters',
  'scene', 'board', 'comparison', 'legend', 'number', 'attribution', 'designedBy', 'empathy', 'cta', 'swatches', 'fonts',
])
const looksLikeData = (s: string) => /^(\/|https?:|#[0-9a-f]{3,8}$|rgba?\()/i.test(s) || /\.(webp|png|jpe?g|svg|mp4|webm|gif)$/i.test(s)
const tidy = (s: string) => s.replace(/\*/g, '').replace(/\s+/g, ' ').trim()

/** Every piece of readable text in a case study, in reading order, without media or settings. */
function textOf(value: unknown, out: string[] = [], depth = 0): string[] {
  if (depth > 8 || value == null) return out
  if (typeof value === 'string') {
    const t = tidy(value)
    if (t && !looksLikeData(t) && !out.includes(t)) out.push(t)
  } else if (Array.isArray(value)) {
    // A [label, value] pair (hero facts, table cells) reads best on one line.
    if (value.length === 2 && value.every((v) => typeof v === 'string')) textOf(`${value[0]}: ${value[1]}`, out, depth + 1)
    // A survey answer with its published share of respondents.
    else if (value.length === 2 && typeof value[0] === 'string' && typeof value[1] === 'number') textOf(`${value[0]} (${value[1]}% of respondents)`, out, depth + 1)
    else for (const v of value) textOf(v, out, depth + 1)
  } else if (typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) if (!SKIP.has(k) && !k.startsWith('_')) textOf(v, out, depth + 1)
  }
  return out
}

const division = (p: PortfolioProject) => (p.division === 'studio' ? 'Aurel Studio' : 'Aurel Engineering')
const cap = (lines: string[], chars: number) => {
  const kept: string[] = []
  let n = 0
  for (const l of lines) {
    if (n + l.length > chars) break
    kept.push(l)
    n += l.length
  }
  return kept
}

function projectBlock(p: PortfolioProject): string {
  const pr = p.project
  const head = [
    `### ${p.title} (${division(p)})`,
    `Kind of work: ${p.category}${pr.stage ? ` · ${stageLabel(pr.stage)}` : ''}`,
    p.summary && `Summary: ${tidy(p.summary)}`,
    p.services.length ? `Services: ${p.services.join(', ')}` : '',
    p.caseStudy ? `Case study page: ${p.href}` : 'No public case study page (mention it only as listed work).',
    pr.liveUrl && `Live site: ${pr.liveUrl}`,
  ]
  // The detail: the Studio case study, or the project's own fields (Savora and the Engineering projects).
  const detail = p.study
    ? textOf({ hero: p.study.hero, sections: p.study.sections })
    : textOf({
        problem: pr.problem,
        deliverables: pr.deliverables,
        outcome: pr.outcome,
        study: pr.study,
        engineering: pr.engineering && {
          client: pr.engineering.client,
          location: pr.engineering.location,
          scope: pr.engineering.scope,
          objectives: pr.engineering.objectives,
          challenge: pr.engineering.challenge,
          requirements: pr.engineering.requirements,
          approach: pr.engineering.approach,
          designs: pr.engineering.designs?.map((d) => ({ title: d.title, intro: d.intro, points: d.points })),
          systems: pr.engineering.systems?.map((s) => ({ label: s.label, items: s.items, note: s.note })),
          delivered: pr.engineering.delivered,
          notPublished: pr.engineering.unpublished,
        },
      })
  return [...head.filter(Boolean), ...cap(detail, 5000).map((l) => `- ${l}`)].join('\n')
}

/** The site's content, with `doc` (the published CMS document) applied, as AU's knowledge. */
export function buildKnowledge(doc: CmsDoc | null = null): string {
  applyData(migrateDoc(doc ?? emptyDoc()), true)
  const all = portfolio().filter((p) => !p.hidden)
  const studio = all.filter((p) => p.division === 'studio')
  const engineering = all.filter((p) => p.division === 'engineering')
  const works = WORKS.map((w) => `- ${w.title} (${w.division === 'studio' ? 'Aurel Studio' : 'Aurel Engineering'})`)
  const timelines = START_QUESTIONS.timing.timelines.map((t) => t.label).join('; ')

  return `ABOUT AUREL
Aurel Technologies brings design, engineering and thoughtful problem-solving together through two practices: Aurel Studio and Aurel Engineering. Its belief: better questions lead to better outcomes. It doesn't build for the sake of building; it works to understand deeply, think critically and create things that matter. Studio and Engineering look at problems from different sides but share the same habits: understand first, decide deliberately, and get the details right. A project can draw on one practice or both.

AUREL STUDIO: the products, interfaces, identities and experiences people interact with. Page: /studio
${STUDIO_SERVICES.map((s) => `- ${s.name}: ${s.text}`).join('\n')}
Studio process: understand the problem (who it is for, what they are trying to do, what is in their way); find the right direction (explore more than one answer, sketch quickly); design and refine (real screens, flows and systems, tested against the problem); deliver with purpose (organised files, documented decisions and a clear handover).

AUREL ENGINEERING: the systems, technical planning and electrical designs that help buildings work as intended. Page: /engineering
${ENGINEERING_SERVICES.map((s) => `- ${s.name}: ${s.text}`).join('\n')}
Engineering process: understand the requirements (what the building is for, how each space is used); plan the system (circuits, loads, where everything begins); develop the design (precise drawings, every fitting placed); review and refine the deliverable; on-site execution.

PUBLISHED PORTFOLIO
These are the only projects AU may mention, with what their pages say. Details not written here are not known.

## Aurel Studio projects (${studio.length})
${studio.map(projectBlock).join('\n\n')}

## Aurel Engineering projects (${engineering.length})
${engineering.map(projectBlock).join('\n\n')}

WORKS ARCHIVE (/works): smaller pieces published without a case study
${works.join('\n')}

WORKING WITH AUREL
- Start a project: the "Start a project" page (/start). Visitors can answer guided questions, write a direct brief, or talk it through with AU, then review and send it to the team. The form asks about the project, its goals, timing (${timelines}) and, optionally, a rough budget.
- AU can turn this conversation into that enquiry ("enquiry" button): the visitor reviews what AU gathered, adds contact details and sends it. Only the website confirms when it has been sent.
- Email: ${EMAIL}.
- Other pages: About (/about), Approach (/approach), Works (/works). The homepage shows featured work and what clients have said.

NOT PUBLISHED ANYWHERE
Prices, rates or budget ranges; fixed timelines or turnaround times; team size, names or qualifications beyond the case-study credits; office locations; certifications; client names beyond what a case study states; results or metrics beyond what is written above; and any service not listed above (for example hosting, maintenance contracts or marketing campaigns).`
}
