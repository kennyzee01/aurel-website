import { createContext, useContext, useState, type ReactNode } from 'react'
import { embedOf } from '../cms/media'
import { picSrc, type Pic } from '../content/studio/types'
import { Btn, Field, Icon, MediaField, TextInput, Thumb, Toggle, confirmAction, cx, inputCls, isMediaPath } from './ui'

/*
  A form for any piece of structured content, generated from the content itself, so every collection (projects, case
  studies, works, testimonials, settings…) can be edited in full and keeps working when the content gains new fields.

  It is written for someone managing a website, not a developer: fields get plain names, measurements and internal
  identifiers are hidden, images show as images, colours as swatches, buttons as "Button text" + "Goes to", and lists
  as rows with a thumbnail you can open, reorder, duplicate or remove.
*/

type Json = string | number | boolean | null | Json[] | { [k: string]: Json }
type Obj = { [k: string]: Json }

/** Context for a form: whether media may be a YouTube/Vimeo link, and the case study a Pic belongs to (for previews). */
type FormCtx = { allowEmbed?: boolean; slug?: string }
const Ctx = createContext<FormCtx>({})
export function FormContext({ value, children }: { value: FormCtx; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/* Names ------------------------------------------------------------------------------------------------------------ */

/** Fields that are internal (measurements, identifiers, file variants): kept, never shown. */
const TECH = new Set(['width', 'height', 'w', 'h', 'widths', 'srcSet', 'srcSmall', 'asset', 'stack', 'id', 'type', 'kind', 'focus', 'slug'])
const hidden = (k: string) => k.startsWith('_') || TECH.has(k)

const LABELS: Record<string, string> = {
  src: 'Media',
  alt: 'Image description',
  href: 'Goes to',
  label: 'Text',
  title: 'Title',
  heading: 'Heading',
  eyebrow: 'Small label above the heading',
  subline: 'Supporting line',
  body: 'Text',
  text: 'Text',
  intro: 'Introduction',
  lead: 'Lead',
  summary: 'Summary',
  description: 'Description',
  caption: 'Caption',
  quote: 'Quote',
  name: 'Name',
  role: 'Role and company',
  figure: 'Number',
  note: 'Small note',
  notes: 'Notes',
  tint: 'Background colour',
  bg: 'Background colour',
  background: 'Background',
  fit: 'How the image fits its frame',
  position: 'Focus point of the image',
  edge: 'Show a thin edge around the image',
  visible: 'Show on the website',
  phoneOnly: 'Show on phones only',
  flip: 'Put the media on the left',
  cta: 'Button',
  nav: 'Menu links',
  social: 'Social profiles',
  legal: 'Legal links',
  buttonLabel: 'Button text',
  buttonHref: 'Button goes to',
  brand: 'Brand name',
  logo: 'Logo',
  image: 'Image',
  images: 'Images',
  cover: 'Cover image',
  poster: 'Cover image (shown before the video plays)',
  video: 'Video',
  card: 'Card image (in project lists)',
  categories: 'Filter categories',
  category: 'Category',
  discipline: 'Division',
  division: 'Division',
  deliverables: 'What was delivered',
  problem: 'The problem',
  outcome: 'Outcome',
  study: 'Case study',
  meta: 'Search and sharing',
  theme: 'Colours',
  hero: 'Hero',
  facts: 'Key facts',
  items: 'Items',
  points: 'Points',
  steps: 'Steps',
  figures: 'Figures',
  screens: 'Screens',
  main: 'Main image',
  second: 'Second image (behind the main one)',
  attribution: 'Credit line',
  closing: 'Closing',
  projects: 'Projects shown',
  seo: 'Search engines',
  company: 'Company name',
  email: 'Contact email',
  accent: 'Accent colour',
  ink: 'Text colour',
  onAccent: 'Text on the accent colour',
  deep: 'Dark background colour',
  soft: 'Pale background colour',
  tone: 'Background tone',
  layout: 'Layout',
  duration: 'Length (shown on the play button)',
  q: 'Question',
  results: 'Results',
  insights: 'What we learned',
  asked: 'Interview questions',
  list: 'List',
  reflection: 'Reflection',
  colours: 'Colours',
  colourNote: 'Note on colours',
  applications: 'Applications',
  family: 'Typeface',
  marks: 'Annotations',
  side: 'Side images',
  compare: 'Before and after',
  before: 'Before',
  after: 'After',
  labels: 'Labels',
  personas: 'Personas',
  empathy: 'Empathy map',
  goals: 'Goals',
  pains: 'Frustrations',
  columns: 'Columns',
  rows: 'Rows',
  cells: 'Cells',
  still: 'Still image',
  lines: 'Lines',
  questions: 'Questions',
  documentation: 'Drawings and documents',
  designs: 'Design sections',
  requirements: 'Requirements',
  objectives: 'Objectives',
  scope: 'Scope',
  challenge: 'The challenge',
  approach: 'Approach',
  services: 'Services',
  location: 'Location',
  client: 'Client',
  designedBy: 'Designed by',
  delivered: 'What was delivered',
  unpublished: 'Documents not published',
  systems: 'Circuit types',
  legend: 'Legend',
  sheets: 'Drawings',
  board: 'Board breakdown',
  comparison: 'Side-by-side drawings',
  preview: 'Preview image',
  overview: 'Overview',
  brief: 'Brief',
  process: 'Process',
  circuits: 'Show the interactive circuit layers',
  colour: 'Colour',
  wireframe: 'Wireframe image',
  product: 'Finished image',
  question: 'Question',
  hint: 'Help text under the question',
  options: 'Answer choices',
  promises: 'Reassurances',
  showMetrics: 'Show metrics',
  replyNote: 'Reply time (e.g. “We usually reply within two working days.”) — leave empty to hide',
  bookingUrl: 'Book-a-call link — leave empty to hide',
  review: 'Review and send',
  send: 'Send button text',
  divisions: 'Divisions',
  studio: 'Aurel Studio',
  engineering: 'Aurel Engineering',
  general: 'When no division was chosen',
  neither: 'If neither fits',
  policyUrl: 'Privacy policy link (leave empty if there is none)',
  disclosure: 'AI disclosure',
  prompt: 'Invitation',
  action: 'Button text',
  timelines: 'Timeline choices',
  budgets: 'Budget ranges',
  budgetUnsure: '“Prefer to discuss” wording',
  methods: 'Contact options',
  descriptionExample: 'Example shown in the description box',
  goalsExample: 'Example shown in the goals box',
  engineeringDescriptionExample: 'Example in the description box (Engineering enquiries)',
  engineeringGoalsExample: 'Example in the goals box (Engineering enquiries)',
  example: 'Example shown in the box',
  engineeringExample: 'Example shown in the box (Engineering enquiries)',
  wireframeAlt: 'Wireframe image description',
  productAlt: 'Finished image description',
}

const human = (k: string) =>
  LABELS[k] ??
  k
    .replace(/^_/, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]/g, ' ')
    .toLowerCase()
    .replace(/^./, (c) => c.toUpperCase())

/** "Steps" → "step", for "Add step". */
export const singular = (name: string) => {
  const n = human(name).toLowerCase().replace(/ \d+$/, '')
  if (/ies$/.test(n)) return n.replace(/ies$/, 'y')
  if (/(ss|us)$/.test(n)) return n
  return n.replace(/s$/, '')
}

const LONG = /^(body|text|intro|lead|summary|description|quote|overview|brief|approach|challenge|problem|outcome|caption|note|copy|subline|closing)$/i

const ENUMS: Record<string, Array<[string, string]>> = {
  fit: [
    ['cover', 'Fill the frame (may crop)'],
    ['contain', 'Show the whole image'],
  ],
  discipline: [
    ['studio', 'Aurel Studio'],
    ['engineering', 'Aurel Engineering'],
  ],
  division: [
    ['studio', 'Aurel Studio'],
    ['engineering', 'Aurel Engineering'],
  ],
  tone: [
    ['white', 'White'],
    ['soft', 'Soft'],
    ['tint', 'Tinted'],
    ['deep', 'Dark'],
  ],
  background: [
    ['surface', 'White'],
    ['page', 'Page colour'],
    ['tint', 'Tinted'],
  ],
  layout: [
    ['phones', 'Phone screens'],
    ['editorial', 'Editorial'],
  ],
}

const isColour = (v: string) => /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v)
const isPic = (v: Json): boolean => !!v && typeof v === 'object' && !Array.isArray(v) && 'widths' in v && 'name' in v && 'alt' in v
const isLinkLike = (v: Json): boolean => !!v && typeof v === 'object' && !Array.isArray(v) && 'label' in v && 'href' in v

/** Where a link goes, in words. */
export function linkHint(href: string) {
  if (!href) return 'Not linked yet: shown as plain text.'
  if (href === '/start') return 'Opens Start a project, where visitors tell you about their project.'
  if (href.startsWith('#')) return href === '#contact' ? 'Scrolls to the contact form at the bottom of the page.' : `Scrolls to the “${href.slice(1)}” part of the page.`
  if (href.startsWith('mailto:')) return `Opens an email to ${href.slice(7)}.`
  if (href.startsWith('tel:')) return `Calls ${href.slice(4)}.`
  if (href.startsWith('/')) return `Opens ${href === '/' ? 'the homepage' : `the page at ${href}`} on this website.`
  try {
    return `Opens ${new URL(href).hostname.replace(/^www\./, '')} (another website).`
  } catch {
    return 'This doesn’t look like a link. Use /page, #section, https://… or mailto:…'
  }
}

/** A short line that identifies an item in a list. */
export function summary(v: Json): string {
  if (typeof v === 'string') return v
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  if (Array.isArray(v)) return v.length ? v.filter((x) => typeof x === 'string').join(' · ') || summary(v[0]) : 'Empty'
  if (v && typeof v === 'object') {
    for (const k of ['title', 'name', 'brand', 'label', 'heading', 'quote', 'q', 'text', 'caption', 'figure', 'alt']) if (typeof v[k] === 'string' && v[k]) return (v[k] as string).replace(/\*/g, '')
    const first = Object.entries(v).find(([k, x]) => !hidden(k) && typeof x === 'string' && x && !isMediaPath(x as string))
    return (first?.[1] as string) || 'Item'
  }
  return ''
}

/** The first picture inside a value, for list thumbnails. */
export function firstMedia(v: Json, slug?: string): string {
  if (typeof v === 'string') return isMediaPath(v) ? v : ''
  if (Array.isArray(v)) {
    for (const x of v) {
      const m = firstMedia(x, slug)
      if (m) return m
    }
    return ''
  }
  if (v && typeof v === 'object') {
    if (isPic(v) && slug) return picSrc(slug, v as unknown as Pic)
    for (const k of ['src', 'image', 'cover', 'main', 'card', 'poster', 'images', 'screens']) {
      if (k in v) {
        const m = firstMedia(v[k], slug)
        if (m) return m
      }
    }
    for (const [k, x] of Object.entries(v)) {
      if (k.startsWith('_')) continue
      const m = firstMedia(x, slug)
      if (m) return m
    }
  }
  return ''
}

/* The form --------------------------------------------------------------------------------------------------------- */

export function JsonField({ name, value, onChange, depth = 0, label, restore }: { name: string; value: Json; onChange: (v: Json) => void; depth?: number; label?: string; restore?: string }) {
  const ctx = useContext(Ctx)
  const title = label ?? human(name)
  if (typeof value === 'string') {
    if (isMediaPath(value) || /^(src|image|poster|cover|thumbnail|photo|video|wireframe|product)$/i.test(name)) {
      const want = name === 'poster' || /image|photo|cover|thumbnail|wireframe|product/i.test(name) ? 'image' : undefined
      const allowEmbed = ctx.allowEmbed || !!embedOf(value)
      return <MediaField label={title === 'Media' ? undefined : title} value={value} onChange={onChange} restore={restore} allowEmbed={allowEmbed} want={want} />
    }
    if (ENUMS[name]) {
      const opts = ENUMS[name].some(([v]) => v === value) || !value ? ENUMS[name] : [...ENUMS[name], [value, value] as [string, string]]
      return (
        <Field label={title}>
          <select value={value} onChange={(e) => onChange(e.target.value)} className={cx(inputCls, 'max-w-[320px]')}>
            {!value && <option value="">Default</option>}
            {opts.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Field>
      )
    }
    if (isColour(value) || /^(tint|bg|colour|color|accent|ink|onAccent|deep|soft|hex)$/.test(name)) {
      return (
        <Field label={title}>
          <span className="flex max-w-[280px] items-center gap-2">
            <input type="color" value={isColour(value) && value.length === 7 ? value : '#ffffff'} onChange={(e) => onChange(e.target.value)} className="h-9 w-11 shrink-0 cursor-pointer rounded-[8px] border border-fg/15 bg-card p-1" aria-label={`${title}: pick a colour`} />
            <input value={value} onChange={(e) => onChange(e.target.value)} className={cx(inputCls, 'font-mono text-[13px]')} placeholder="#ffffff" />
          </span>
        </Field>
      )
    }
    if (name === 'href' || /Href$/.test(name)) {
      return (
        <Field label={title} hint={linkHint(value)}>
          <input value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} placeholder="/page, #section or https://…" />
        </Field>
      )
    }
    return (
      <Field label={title} hint={/\*[^*]+\*/.test(value) ? 'Words between *asterisks* are shown in the project’s accent colour.' : undefined}>
        <TextInput value={value} onChange={onChange} multiline={LONG.test(name) && value.length > 40 ? true : undefined} />
      </Field>
    )
  }
  if (typeof value === 'number')
    return (
      <Field label={title}>
        <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} className={cx(inputCls, 'max-w-[180px]')} />
      </Field>
    )
  if (typeof value === 'boolean') return <Toggle checked={value} onChange={onChange} label={title} />
  if (Array.isArray(value)) return <JsonList name={name} label={label} value={value} onChange={onChange} />
  if (value && typeof value === 'object') {
    if (isPic(value)) return <PicField label={title} value={value as Obj} onChange={onChange} />
    const entries = Object.entries(value).filter(([k]) => !hidden(k))
    const set = (k: string, nv: Json) => {
      const old = value[k]
      const next: Obj = { ...value, [k]: nv }
      // Remember a removed image or video with the content, so it can be restored later.
      if (typeof old === 'string' && old && nv === '' && (isMediaPath(old) || k === 'src')) next[`_removed_${k}`] = old
      onChange(next)
    }
    const fields = entries.map(([k, v]) => <JsonField key={k} name={k} value={v} depth={depth + 1} restore={typeof value[`_removed_${k}`] === 'string' ? (value[`_removed_${k}`] as string) : undefined} onChange={(nv) => set(k, nv)} />)
    const body = isLinkLike(value) ? (
      // A button or link: its words and where it goes, side by side.
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={'href' in value && name === 'cta' ? 'Button text' : 'Link text'}>
          <input value={String(value.label ?? '')} onChange={(e) => set('label', e.target.value)} className={inputCls} />
        </Field>
        <JsonField name="href" value={String(value.href ?? '')} onChange={(nv) => set('href', nv)} />
        {entries
          .filter(([k]) => k !== 'label' && k !== 'href')
          .map(([k, v]) => (
            <div key={k} className="sm:col-span-2">
              <JsonField name={k} value={v} depth={depth + 1} onChange={(nv) => set(k, nv)} />
            </div>
          ))}
      </div>
    ) : (
      <div className="space-y-4">{fields}</div>
    )
    if (depth === 0) return body
    return (
      <fieldset className="m-0 min-w-0 rounded-[14px] border border-fg/10 p-4">
        <legend className="px-1 text-[12.5px] font-semibold text-text-main">{title}</legend>
        {body}
      </fieldset>
    )
  }
  return null
}

/** A case-study image (an exported picture set). Replacing points it at a library file or link; removing hides it. */
function PicField({ label, value, onChange }: { label: string; value: Obj; onChange: (v: Json) => void }) {
  const { slug = '' } = useContext(Ctx)
  const pic = value as unknown as Pic
  const src = picSrc(slug, pic)
  const removed = (value._removed as Obj | undefined) ?? undefined
  const builtIn = pic.name ? `/assets/studio/${slug}/${pic.name}-${pic.widths?.[pic.widths.length - 1]}.webp` : ''
  return (
    <div className="space-y-3">
      <MediaField
        label={label}
        value={src}
        want="image"
        restore={removed?.src ? String(removed.src) : undefined}
        original={builtIn || (removed?.name ? `/assets/studio/${slug}/${removed.name}-${pic.widths?.[pic.widths.length - 1]}.webp` : undefined)}
        onChange={(nv) => {
          if (!nv) return onChange({ ...value, _removed: { name: pic.name, src: pic.src ?? '' }, name: '', src: '' })
          // The original export: go back to its responsive set.
          const orig = removed?.name ? String(removed.name) : pic.name
          if (orig && nv === `/assets/studio/${slug}/${orig}-${pic.widths?.[pic.widths.length - 1]}.webp`) {
            const next: Obj = { ...value, name: orig }
            delete next.src
            delete next._removed
            return onChange(next)
          }
          onChange({ ...value, src: nv })
        }}
      />
      {src && (
        <Field label="Image description" hint="Describes the image for people using screen readers, and appears if it can’t load.">
          <TextInput value={String(value.alt ?? '')} onChange={(nv) => onChange({ ...value, alt: nv })} />
        </Field>
      )}
    </div>
  )
}

function JsonList({ name, label, value, onChange }: { name: string; label?: string; value: Json[]; onChange: (v: Json) => void }) {
  const { slug } = useContext(Ctx)
  const [open, setOpen] = useState<number | null>(null)
  const scalar = value.every((v) => typeof v !== 'object' || v === null)
  const pairs = !scalar && value.length > 0 && value.every((v) => Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === 'string'))
  const one = singular(name)
  const move = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= value.length) return
    const next = [...value]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
    if (open === i) setOpen(j)
  }
  const add = () => {
    const sample = value[value.length - 1]
    onChange([...value, sample === undefined ? '' : blankLike(sample)])
    setOpen(value.length)
  }
  const remove = async (i: number) => {
    const item = value[i]
    if (typeof item === 'object' && item !== null && !(await confirmAction({ title: `Remove this ${one}?`, body: `“${summary(item).slice(0, 80)}” is removed from the list. You can discard your changes before publishing if you change your mind.`, action: 'Remove', danger: true }))) return
    onChange(value.filter((_, k) => k !== i))
    if (open === i) setOpen(null)
  }
  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-[12.5px] font-semibold text-text-main">
          {label ?? human(name)} <span className="font-normal text-text-sub-2">· {value.length}</span>
        </span>
        <Btn size="sm" onClick={add}>
          <Icon name="plus" className="size-3.5" />
          Add {one}
        </Btn>
      </div>
      {!value.length && <p className="m-0 rounded-[12px] border border-dashed border-fg/15 px-4 py-4 text-center text-[12.5px] text-text-sub-2">Nothing here yet. Use “Add {one}” to add the first one.</p>}
      <ol className="m-0 list-none space-y-2 p-0">
        {value.map((item, i) => {
          const thumb = scalar || pairs ? '' : firstMedia(item, slug)
          return (
            <li key={i} className="rounded-[12px] border border-fg/10 bg-card">
              <div className="flex items-center gap-1 px-2 py-1.5">
                {scalar ? (
                  <div className="min-w-0 flex-1">
                    {typeof item === 'string' && isMediaPath(item) ? (
                      <MediaField value={item} onChange={(nv) => onChange(nv ? value.map((x, k) => (k === i ? nv : x)) : value.filter((_, k) => k !== i))} />
                    ) : (
                      <TextInput value={String(item ?? '')} onChange={(nv) => onChange(value.map((x, k) => (k === i ? (typeof item === 'number' ? Number(nv) : nv) : x)))} />
                    )}
                  </div>
                ) : pairs ? (
                  <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[1fr_2fr]">
                    {(item as string[]).map((x, j) => (
                      <input key={j} value={x} aria-label={j === 0 ? 'Label' : 'Value'} placeholder={j === 0 ? 'Label' : 'Value'} onChange={(e) => onChange(value.map((y, k) => (k === i ? (item as string[]).map((z, m) => (m === j ? e.target.value : z)) : y)))} className={inputCls} />
                    ))}
                  </div>
                ) : (
                  <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-[8px] px-1 py-1 text-left text-[13px] text-text-main hover:bg-fg/[0.03]">
                    <span className="w-6 shrink-0 text-center font-mono text-[11px] text-text-sub-2">{i + 1}</span>
                    {thumb && <Thumb src={thumb} fit="cover" className="h-10 w-14 shrink-0 rounded-[6px]" />}
                    <span className="min-w-0 flex-1 truncate">{summary(item)}</span>
                    <span className="shrink-0 text-[12px] text-text-sub-2">{open === i ? 'Close' : 'Edit'}</span>
                  </button>
                )}
                <Btn size="sm" tone="ghost" aria-label="Move up" title="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                  <Icon name="up" className="size-3.5" />
                </Btn>
                <Btn size="sm" tone="ghost" aria-label="Move down" title="Move down" onClick={() => move(i, 1)} disabled={i === value.length - 1}>
                  <Icon name="down" className="size-3.5" />
                </Btn>
                <Btn size="sm" tone="ghost" aria-label="Duplicate" title="Duplicate" onClick={() => onChange([...value.slice(0, i + 1), structuredClone(item), ...value.slice(i + 1)])}>
                  <Icon name="copy" className="size-3.5" />
                </Btn>
                <Btn size="sm" tone="ghost" aria-label="Remove" title={`Remove this ${one}`} onClick={() => void remove(i)}>
                  <Icon name="trash" className="size-3.5" />
                </Btn>
              </div>
              {!scalar && !pairs && open === i && (
                <div className="border-t border-fg/10 p-4">
                  <JsonField name={name} value={item} depth={0} onChange={(nv) => onChange(value.map((x, k) => (k === i ? nv : x)))} />
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** A blank item shaped like an existing one, for "Add". */
function blankLike(v: Json): Json {
  if (typeof v === 'string') return ''
  if (typeof v === 'number') return 0
  if (typeof v === 'boolean') return false
  if (Array.isArray(v)) return []
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([k]) => !k.startsWith('_')).map(([k, x]) => [k, k === 'visible' ? true : blankLike(x)]))
  return ''
}

export { human as fieldName }
export type { Json }
