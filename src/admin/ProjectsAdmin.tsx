import { useEffect, useRef, useState, type ReactNode } from 'react'
import { MediaView } from '../components/ProjectMedia'
import { embedOf, isExternal, isVideoSrc } from '../cms/media'
import { FILM_PLAYBACK, GALLERY_PLAYBACK, playback, type GalleryItem, type Playback } from '../content/media'
import type { PortfolioFilter } from '../content/filters'
import { DISCIPLINES, PROJECT_STAGES, stageLabel, type Discipline, type EngineeringService } from '../content/projects'
import { FiltersManager } from './FiltersAdmin'
import { picSrc, type Pic, type Presentation } from '../content/studio/types'
import { api } from './api'
import { ScreenHeader, projectParts } from './AdminApp'
import { FormContext, JsonField, fieldName, type Json } from './Form'
import {
  deleteProject,
  findRecord,
  getIn,
  moveFeatured,
  moveInOrder,
  newProject,
  records,
  setCaseStudy,
  setFeatured,
  setField,
  setHidden,
  setIn,
  updateItem,
  type Item,
  type Path,
  type Rec,
} from './portfolioData'
import { Link, go, setQuery, useQuery } from './router'
import { collection, publish, saveDraft, useAdmin } from './store'
import {
  ACCEPT,
  ACCEPT_IMAGE,
  AddMediaDialog,
  Badge,
  Btn,
  Card,
  Empty,
  Field,
  Icon,
  KIND_LABEL,
  MediaField,
  TextInput,
  Thumb,
  Toggle,
  checkMediaLink,
  confirmAction,
  cx,
  fmtSize,
  inputCls,
  mediaKindOf,
  mediaName,
  toast,
  uploadProblem,
  useStorageInfo,
} from './ui'

/*
  Projects in the admin: every project is one record (content/portfolio.ts, admin/portfolioData.ts), listed together
  whichever template its case study uses, and edited in one place with five parts:

    Overview · Cover & Film · Case Study · Media Gallery · Visibility & Publishing

  Each part says where its changes show: Featured Work (the homepage player), the project's listings (cards on the
  division pages and the homepage), or its case-study page.
*/

const str = (v: unknown) => (typeof v === 'string' ? v : '')
const divisionName = (d: Discipline) => DISCIPLINES[d].name
const isGif = (src: string) => /\.gif(\?|#|$)/i.test(src)
const kindLabel = (src: string) => (isGif(src) ? 'GIF' : KIND_LABEL[mediaKindOf(src)])

/** The picture that stands for a project in lists: its film's poster, else its cover, else its presentation. */
const thumbOf = (r: Rec) => r.film?.poster || r.project.image.src || str((r.item.presentation as Item | undefined)?.src)

/** Measures an image, so a new cover keeps the right proportions. */
function probeSize(src: string): Promise<{ w: number; h: number } | null> {
  return new Promise((resolve) => {
    if (!src || isVideoSrc(src) || embedOf(src)) return resolve(null)
    const img = new Image()
    const t = window.setTimeout(() => resolve(null), 8000)
    img.onload = () => {
      window.clearTimeout(t)
      resolve(img.naturalWidth ? { w: img.naturalWidth, h: img.naturalHeight } : null)
    }
    img.onerror = () => {
      window.clearTimeout(t)
      resolve(null)
    }
    img.src = src
  })
}

/** "Changes here show in …": which public places a part of the editor affects. */
function Affects({ places }: { places: Array<'featured' | 'listings' | 'case' | 'all'> }) {
  const label = { featured: 'Featured Work', listings: 'Project listings', case: 'Case-study page', all: 'Everywhere the project appears' }
  return (
    <p className="m-0 flex flex-wrap items-center gap-1.5 text-[11.5px] text-text-sub-2">
      <span>Shows in</span>
      {places.map((p) => (
        <span key={p} className={cx('rounded-full px-2 py-0.5 font-medium', p === 'featured' ? 'bg-[#CFA3DA]/25 text-text-main' : p === 'case' ? 'bg-indigo/10 text-indigo' : 'shade-6 text-text-sub-1')}>
          {label[p]}
        </span>
      ))}
    </p>
  )
}

function Group({ title, about, affects, children, action, more }: { title: string; about?: ReactNode; affects?: Array<'featured' | 'listings' | 'case' | 'all'>; children: ReactNode; action?: ReactNode; more?: ReactNode }) {
  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="m-0 text-[15px] font-semibold">{title}</h2>
          {about && <p className="m-0 mt-1 max-w-[62ch] text-[12.5px] leading-[1.5] text-text-sub-1">{about}</p>}
          {affects && <div className="mt-2">{<Affects places={affects} />}</div>}
        </div>
        {(action || more) && (
          <div className="flex flex-wrap gap-2">
            {more}
            {action}
          </div>
        )}
      </div>
      <div className="space-y-4">{children}</div>
    </Card>
  )
}

/** Featured / Case study / Hidden, as small badges. */
function StateBadges({ r }: { r: Rec }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {r.hidden && <Badge tone="hidden">Hidden</Badge>}
      {r.featured && <Badge tone="edited">★ Featured</Badge>}
      {r.caseStudy ? <Badge tone={r.hidden ? 'neutral' : 'live'}>{r.hidden ? 'Case study on' : 'Case study live'}</Badge> : <Badge tone="neutral">No case study</Badge>}
    </span>
  )
}

/** A compact on/off pill for list rows. */
function Pill({ on, onClick, children, title }: { on: boolean; onClick: () => void; children: ReactNode; title: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      title={title}
      onClick={onClick}
      className={cx(
        'inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium transition-colors',
        on ? 'border-transparent bg-[#06B211]/15 text-[#05800c] dark:text-[#38e04a]' : 'edge-15 text-text-sub-1 hover:edge-35 hover:text-text-main',
      )}
    >
      <span aria-hidden className={cx('size-1.5 rounded-full', on ? 'bg-current' : 'shade-25')} />
      {children}
    </button>
  )
}

/* The list --------------------------------------------------------------------------------------------------------- */

const TABS = [
  { id: 'all', label: 'All projects' },
  { id: 'studio', label: 'Aurel Studio' },
  { id: 'engineering', label: 'Aurel Engineering' },
  { id: 'featured', label: 'Featured Work' },
  { id: 'filters', label: 'Filters' },
  { id: 'works', label: 'Works gallery' },
]

export function PortfolioList({ works, forceTab }: { works: ReactNode; forceTab?: string }) {
  useAdmin()
  const query = useQuery()
  const tab = forceTab ?? TABS.find((t) => t.id === query.get('tab'))?.id ?? 'all'
  const q = query.get('q') ?? ''
  const all = records()
  const inTab = all.filter((r) => tab === 'all' || r.division === tab)
  const shown = inTab.filter((r) => r.title.toLowerCase().includes(q.toLowerCase()))
  const among = inTab.map((r) => r.slug)
  return (
    <>
      <ScreenHeader
        title="Projects"
        intro="Every project, in one place. Open one to edit its film, cover, case study and gallery, or switch it in and out of Featured Work and the case-study listings right here."
        actions={
          <Btn tone="primary" onClick={() => go('projects/new')}>
            <Icon name="plus" /> New Project
          </Btn>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div role="tablist" className="flex max-w-full flex-wrap gap-1 rounded-[18px] shade-5 p-1">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} type="button" onClick={() => (forceTab ? go(`projects${t.id === 'all' ? '' : `?tab=${t.id}`}`) : setQuery({ tab: t.id === 'all' ? null : t.id, q: null }))} className={cx('cursor-pointer rounded-full px-3.5 py-1.5 text-[13px]', tab === t.id ? 'bg-card font-medium shadow-sm' : 'text-text-sub-1 hover:text-text-main')}>
              {t.label}
            </button>
          ))}
        </div>
        {tab !== 'featured' && tab !== 'works' && tab !== 'filters' && <input value={q} onChange={(e) => setQuery({ q: e.target.value })} placeholder="Search by name…" className={cx(inputCls, 'max-w-[240px]')} aria-label="Search projects" />}
      </div>
      {tab === 'works' ? (
        works
      ) : tab === 'featured' ? (
        <FeaturedWorkManager />
      ) : tab === 'filters' ? (
        <FiltersManager />
      ) : (
        <>
          <p className="m-0 mb-4 max-w-[70ch] text-[13px] leading-[1.5] text-text-sub-1">
            <strong className="font-medium text-text-main">Featured Work</strong> puts a project in the homepage player, using its film. <strong className="font-medium text-text-main">Case study</strong> lists it on its division’s page and the homepage
            showcase, and keeps its case-study page live. The two are independent. The order here is the order of the case-study listings.
          </p>
          {!shown.length ? (
            q ? <Empty title={`Nothing matches “${q}”`} action={<Btn onClick={() => setQuery({ q: null })}>Clear search</Btn>} /> : <Empty title="No projects yet" action={<Btn tone="primary" onClick={() => go('projects/new')}>New Project</Btn>} />
          ) : (
            <Card className="overflow-hidden p-0">
              <ol className="m-0 list-none p-0">
                {shown.map((r) => (
                  <ProjectRow key={r.slug} r={r} among={among} canMove={!q} />
                ))}
              </ol>
            </Card>
          )}
          {q && <p className="mt-3 text-[12px] text-text-sub-2">Reordering is off while searching.</p>}
        </>
      )}
    </>
  )
}

function ProjectRow({ r, among, canMove }: { r: Rec; among: string[]; canMove: boolean }) {
  const i = among.indexOf(r.slug)
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 border-t edge-7 px-3 py-3 first:border-0 sm:px-4 xl:grid-cols-[auto_minmax(0,1fr)_auto_auto]">
      <Link to={`projects/edit/${encodeURIComponent(r.slug)}`} className="block">
        <Thumb src={thumbOf(r)} fit="cover" className="h-12 w-[72px] shrink-0 rounded-[8px]" />
      </Link>
      <div className="min-w-0">
        <Link to={`projects/edit/${encodeURIComponent(r.slug)}`} className="block truncate text-[14px] font-medium hover:underline">
          {r.title}
        </Link>
        <span className="mt-0.5 block truncate text-[12px] text-text-sub-2">
          {divisionName(r.division)} · {r.category}
          {r.hidden && ' · Hidden from the website'}
        </span>
      </div>
      {/* Below xl the switches and actions share a line under the name; from xl they are columns of the row. */}
      <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 xl:contents">
      <div className="flex flex-wrap items-center gap-1.5">
        <Pill on={r.featured} onClick={() => setFeatured(r.slug, !r.featured)} title={r.featured ? 'Shown in the homepage’s Featured Work. Click to remove it.' : 'Not in Featured Work. Click to add it.'}>
          Featured Work
        </Pill>
        <Pill on={r.caseStudy} onClick={() => setCaseStudy(r.slug, !r.caseStudy)} title={r.caseStudy ? 'Its case study is listed and its page is live. Click to unpublish the case study.' : 'Its case study is not shown. Click to publish it.'}>
          Case study
        </Pill>
      </div>
      <div className="flex items-center justify-end gap-0.5">
        <Btn size="sm" tone="ghost" title="Move up" aria-label={`Move ${r.title} up`} disabled={!canMove || i <= 0} onClick={() => moveInOrder(r.slug, -1, among)}>
          <Icon name="up" className="size-3.5" />
        </Btn>
        <Btn size="sm" tone="ghost" title="Move down" aria-label={`Move ${r.title} down`} disabled={!canMove || i === among.length - 1} onClick={() => moveInOrder(r.slug, 1, among)}>
          <Icon name="down" className="size-3.5" />
        </Btn>
        <Btn size="sm" tone="ghost" title={r.hidden ? 'Show on the website' : 'Hide from the website'} aria-label={r.hidden ? `Show ${r.title}` : `Hide ${r.title}`} onClick={() => setHidden(r.slug, !r.hidden)}>
          <Icon name={r.hidden ? 'eyeOff' : 'eye'} className="size-3.5" />
        </Btn>
        <Btn
          size="sm"
          tone="ghost"
          title="Delete"
          aria-label={`Delete ${r.title}`}
          onClick={async () => (await confirmAction({ title: `Delete ${r.title}?`, body: 'It’s removed from the website once you publish. To keep it for later, hide it instead.', action: 'Delete', danger: true })) && deleteProject(r.slug)}
        >
          <Icon name="trash" className="size-3.5" />
        </Btn>
        <Btn size="sm" onClick={() => go(`projects/edit/${encodeURIComponent(r.slug)}`)} className="ml-1">
          Edit
        </Btn>
      </div>
      </div>
    </li>
  )
}

/* Featured Work ---------------------------------------------------------------------------------------------------- */

/** Which projects play in the homepage's Featured Work, per division, in order. Used here and on the Homepage page. */
export function FeaturedWorkManager() {
  useAdmin()
  const all = records()
  const featured = collection<string[]>('featuredWork')
  return (
    <div className="space-y-4">
      <p className="m-0 max-w-[70ch] text-[13px] leading-[1.5] text-text-sub-1">
        The homepage player shows each division’s featured projects in this order, playing each project’s <strong className="font-medium text-text-main">film</strong>. A project without a film shows its cover as a still.
        Being featured doesn’t need a published case study: without one, the player simply has no “View case study” button.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {(['studio', 'engineering'] as Discipline[]).map((d) => {
          const list = featured.map((s) => all.find((r) => r.slug === s)).filter((r): r is Rec => !!r && r.division === d)
          const rest = all.filter((r) => r.division === d && !r.featured)
          return (
            <Card key={d} className="min-w-0">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="m-0 flex items-center gap-2 text-[15px] font-semibold">
                  <span aria-hidden className="h-[2px] w-5 rounded-full" style={{ background: DISCIPLINES[d].accent }} />
                  {divisionName(d)}
                </h2>
                <span className="font-mono text-[11px] text-text-sub-2">{String(list.length).padStart(2, '0')} featured</span>
              </div>
              {!list.length && <p className="m-0 rounded-[12px] border border-dashed edge-15 px-4 py-4 text-center text-[12.5px] text-text-sub-2">Nothing featured. The division’s selector then has no projects to play.</p>}
              <ol className="m-0 list-none space-y-2 p-0">
                {list.map((r, i) => (
                  <li key={r.slug} className="flex flex-wrap items-center gap-2.5 rounded-[12px] border edge-10 bg-card px-2 py-1.5">
                    <span className="w-5 text-center font-mono text-[11px] text-text-sub-2">{i + 1}</span>
                    <Thumb src={thumbOf(r)} fit="cover" className="h-10 w-16 shrink-0 rounded-[6px]" />
                    <span className="min-w-[8rem] flex-1">
                      <span className="block truncate text-[13px] font-medium">{r.title}</span>
                      <span className="block truncate text-[11.5px] text-text-sub-2">
                        {r.film ? `Film: ${kindLabel(r.film.src)}` : 'No film yet: shows its cover'}
                        {r.hidden ? ' · hidden' : ''}
                        {!r.caseStudy ? ' · no case study' : ''}
                      </span>
                    </span>
                    <span className="ml-auto flex items-center">
                    <Btn size="sm" tone="ghost" aria-label={`Move ${r.title} up`} title="Move up" disabled={i === 0} onClick={() => moveFeatured(r.slug, -1, d)}>
                      <Icon name="up" className="size-3.5" />
                    </Btn>
                    <Btn size="sm" tone="ghost" aria-label={`Move ${r.title} down`} title="Move down" disabled={i === list.length - 1} onClick={() => moveFeatured(r.slug, 1, d)}>
                      <Icon name="down" className="size-3.5" />
                    </Btn>
                    <Btn size="sm" tone="ghost" onClick={() => setFeatured(r.slug, false)}>
                      Remove
                    </Btn>
                    <Btn size="sm" onClick={() => go(`projects/edit/${encodeURIComponent(r.slug)}/media`)}>
                      Edit
                    </Btn>
                    </span>
                  </li>
                ))}
              </ol>
              {rest.length > 0 && (
                <label className="mt-3 flex flex-wrap items-center gap-2 text-[12.5px] text-text-sub-1">
                  <span className="shrink-0">Add a project</span>
                  <select value="" onChange={(e) => e.target.value && setFeatured(e.target.value, true)} className={cx(inputCls, 'w-auto min-w-0 flex-1 py-1.5 text-[13px]')}>
                    <option value="">Choose…</option>
                    {rest.map((r) => (
                      <option key={r.slug} value={r.slug}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}

/* New project ------------------------------------------------------------------------------------------------------ */

/** "my-app_board-v2.png" → "My app board v2": a starting name for a project begun from an image. */
const nameFromFile = (file: string) => {
  const base = file.replace(/\.[^.]+$/, '').replace(/[-_.]+/g, ' ').replace(/\s+/g, ' ').trim()
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : ''
}

const START_WAYS = [
  { id: 'details', title: 'Start with the details', text: 'A name and a division, then fill in the project step by step.' },
  { id: 'image', title: 'Start from an image', text: 'Upload a finished design or presentation as one image. Everything else can wait.' },
] as const

export function NewProjectScreen() {
  const [way, setWay] = useState<'details' | 'image'>('details')
  const [division, setDivision] = useState<Discipline>('studio')
  const [title, setTitle] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<{ url: string; w: number; h: number } | null>(null)
  const [problem, setProblem] = useState('')
  const [progress, setProgress] = useState<number | null>(null)
  const picker = useRef<HTMLInputElement>(null)
  const storage = useStorageInfo()
  const busy = progress !== null
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview.url)), [preview])

  const choose = (f: File | undefined) => {
    if (!f || busy) return
    const p = uploadProblem(f, 'image')
    setProblem(p)
    if (p) return
    const url = URL.createObjectURL(f)
    const img = new Image()
    img.onload = () => setPreview({ url, w: img.naturalWidth, h: img.naturalHeight })
    img.onerror = () => {
      URL.revokeObjectURL(url)
      setProblem('This file can’t be opened as an image. Try a JPG, PNG or WebP.')
    }
    img.src = url
    setFile(f)
    if (!title.trim()) setTitle(nameFromFile(f.name))
  }

  const create = async () => {
    if (busy) return
    const name = title.trim()
    if (!name) return toast('Give the project a name.', 'error')
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    if (!slug || records().some((r) => r.slug === slug)) return toast('A project with that name already exists.', 'error')
    let presentation: Presentation | undefined
    if (way === 'image') {
      if (!file || !preview) return toast('Choose an image first.', 'error')
      // The project is created only once its image is safely uploaded, so a failed upload leaves nothing half made.
      setProgress(0)
      try {
        const up = await api.uploadWithProgress(file, setProgress)
        presentation = { src: up.path, w: preview.w, h: preview.h, alt: '' }
      } catch (e) {
        setProblem((e as Error).message)
        setProgress(null)
        return
      }
    }
    const made = newProject(name, division, presentation)
    if (!made) {
      setProgress(null)
      return toast('A project with that name already exists.', 'error')
    }
    // Saved as a draft straight away, so the new project is there when you come back.
    try {
      await saveDraft()
    } catch {
      // Autosave tries again; the header shows if it can't.
    }
    setProgress(null)
    toast(presentation ? `${name} saved as a draft with its presentation image. It stays hidden until you publish it.` : `${name} added. It stays hidden until you publish it in Visibility & Publishing.`)
    go(`projects/edit/${made}`)
  }

  const divisionField = (
    <Field label="Division" hint={division === 'studio' ? 'Uses the Aurel Studio case-study template: build it from sections in Case Study.' : 'Uses the shared project template at /works/<name>.'}>
      <select value={division} onChange={(e) => setDivision(e.target.value as Discipline)} className={inputCls}>
        <option value="studio">Aurel Studio</option>
        <option value="engineering">Aurel Engineering</option>
      </select>
    </Field>
  )
  const nameField = (
    <Field label="Project name" hint={way === 'image' ? 'Taken from the file name to start with. Change it to the project’s real name.' : undefined}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} autoFocus={way === 'details'} onKeyDown={(e) => e.key === 'Enter' && void create()} />
    </Field>
  )

  return (
    <>
      <ScreenHeader back={{ to: 'projects', label: 'Back to Projects' }} title="New Project" intro="Start with its name and division, or with a finished image of the design. Either way it stays hidden from the website until you choose to show it, so you can fill it in first." />
      <div role="radiogroup" aria-label="How to start" className="mb-4 grid max-w-[720px] gap-3 sm:grid-cols-2">
        {START_WAYS.map((w) => (
          <button
            key={w.id}
            type="button"
            role="radio"
            aria-checked={way === w.id}
            disabled={busy}
            onClick={() => setWay(w.id)}
            className={cx('flex cursor-pointer items-start gap-3 rounded-[16px] border bg-card p-4 text-left transition-colors', way === w.id ? 'border-indigo ring-1 ring-indigo' : 'edge-10 hover:edge-30')}
          >
            <span aria-hidden className={cx('mt-0.5 grid size-9 shrink-0 place-items-center rounded-[10px]', way === w.id ? 'bg-indigo text-white' : 'shade-5 text-text-sub-1')}>
              <Icon name={w.id === 'image' ? 'image' : 'pages'} className="size-4" />
            </span>
            <span>
              <span className="block text-[14px] font-semibold">{w.title}</span>
              <span className="mt-0.5 block text-[12.5px] leading-[1.45] text-text-sub-1">{w.text}</span>
            </span>
          </button>
        ))}
      </div>

      {way === 'details' ? (
        <Card className="max-w-[520px] space-y-4">
          {nameField}
          {divisionField}
          <Btn tone="primary" onClick={() => void create()}>
            Create Project
          </Btn>
        </Card>
      ) : (
        <Card className="max-w-[720px] space-y-4">
          <div>
            <p className="m-0 text-[13px] font-medium text-text-main">Project presentation</p>
            <p className="m-0 mt-1 text-[12.5px] leading-[1.5] text-text-sub-1">
              One image of the whole design, such as a finished board or presentation. It is shown whole on the project’s case-study page, after the opening. It isn’t the cover (the picture on project cards) or the film: you can add those later, and change or remove this image under Cover &amp; Film.
            </p>
          </div>
          <input ref={picker} type="file" accept={ACCEPT_IMAGE} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => (choose(e.target.files?.[0]), (e.target.value = ''))} />
          {preview ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <img src={preview.url} alt="Preview of the chosen image" className="w-full rounded-[12px] border edge-10 bg-page object-contain sm:w-[280px]" style={{ aspectRatio: `${preview.w} / ${preview.h}`, maxHeight: 360 }} />
              <div className="min-w-0 flex-1">
                <p className="m-0 truncate text-[13px] font-medium" title={file?.name}>
                  {file?.name}
                </p>
                <p className="m-0 mt-0.5 text-[12px] text-text-sub-2">
                  Image · {preview.w} × {preview.h}
                  {file && ` · ${fmtSize(file.size)}`}
                </p>
                <Btn size="sm" className="mt-3" disabled={busy} onClick={() => picker.current?.click()}>
                  <Icon name="restore" className="size-3.5" /> Choose another image
                </Btn>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => picker.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                choose(e.dataTransfer.files?.[0])
              }}
              className="grid w-full cursor-pointer place-items-center rounded-[16px] border-2 border-dashed edge-20 px-6 py-12 text-center transition-colors hover:border-indigo hover:bg-indigo/5"
            >
              <Icon name="upload" className="size-8 text-text-sub-2" />
              <span className="mt-3 text-[14px] font-medium">Choose an image from your computer, or drag it here</span>
              <span className="mt-1 text-[12px] text-text-sub-2">JPG, PNG, WebP, AVIF, GIF or SVG</span>
            </button>
          )}
          {problem && (
            <p role="alert" className="m-0 rounded-[10px] bg-[#d92d20]/10 px-3 py-2 text-[12.5px] text-[#b42318] dark:text-[#ff8a80]">
              {problem}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {nameField}
            {divisionField}
          </div>
          {storage && !storage.persistent && <p className="m-0 rounded-[10px] bg-[#E08A00]/12 px-3 py-2 text-[12px] leading-[1.5] text-[#8a5200] dark:text-[#ffb547]">{storage.note}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <Btn tone="primary" disabled={busy || !preview} onClick={() => void create()}>
              {busy ? `Uploading… ${Math.round((progress ?? 0) * 100)}%` : 'Upload and save as draft'}
            </Btn>
            <span className="text-[12px] text-text-sub-2">Nothing else is needed now. Add the rest whenever you’re ready.</span>
          </div>
        </Card>
      )}
    </>
  )
}

/* The editor ------------------------------------------------------------------------------------------------------- */

const EDITOR_TABS = [
  { id: 'overview', label: 'Overview', n: 1 },
  { id: 'media', label: 'Cover & Film', n: 2 },
  { id: 'case-study', label: 'Case Study', n: 3 },
  { id: 'gallery', label: 'Media Gallery', n: 4 },
  { id: 'publishing', label: 'Visibility & Publishing', n: 5 },
]

function previewHref(r: Rec) {
  return r.caseStudy ? r.href : '/'
}

/** Save draft, Preview and Publish, for this project. */
function Workflow({ r, compact = false }: { r: Rec; compact?: boolean }) {
  const s = useAdmin()
  const [busy, setBusy] = useState('')
  const run = async (what: string, fn: () => Promise<unknown>, ok?: string) => {
    setBusy(what)
    try {
      const res = await fn()
      if (ok && res !== false) toast(ok)
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy('')
    }
  }
  return (
    <div className={cx('flex flex-wrap gap-2', compact && 'justify-end')}>
      <Btn disabled={!!busy || !s.dirty} onClick={() => run('save', saveDraft, 'Draft saved. Your changes are kept, but not live yet.')}>
        {busy === 'save' ? 'Saving…' : 'Save Draft'}
      </Btn>
      <Btn
        disabled={!!busy}
        title={r.caseStudy ? `Open ${r.href} with your changes` : 'Open the homepage (Featured Work) with your changes'}
        onClick={() =>
          run('preview', async () => {
            if (s.dirty) await saveDraft()
            window.open(`${previewHref(r)}?cms-preview=1${r.caseStudy ? '' : '#about'}`, '_blank')
          })
        }
      >
        <Icon name="eye" /> Preview
      </Btn>
      <Btn
        tone="primary"
        disabled={!!busy}
        onClick={() =>
          run(
            'publish',
            async () => {
              if (!(await confirmAction({ title: 'Publish your changes?', body: 'Every saved and unsaved change across the website (not only this project) becomes visible to visitors straight away.', action: 'Publish Changes' }))) return false
              await publish()
            },
            'Published. Your changes are now live.',
          )
        }
      >
        {busy === 'publish' ? 'Publishing…' : 'Publish Changes'}
      </Btn>
    </div>
  )
}

export function ProjectEditor({ slug, tab }: { slug: string; tab?: string }) {
  useAdmin()
  const r = findRecord(slug)
  const back = { to: 'projects', label: 'Back to Projects' }
  if (!r)
    return (
      <>
        <ScreenHeader back={back} title="Project not found" />
        <Empty title="This project doesn’t exist any more">It may have been deleted or renamed.</Empty>
      </>
    )
  const active = EDITOR_TABS.find((t) => t.id === tab)?.id ?? 'overview'
  const at = EDITOR_TABS.findIndex((t) => t.id === active)
  const base = `projects/edit/${encodeURIComponent(slug)}`
  return (
    <>
      <ScreenHeader
        back={back}
        crumbs={[{ label: 'Projects', to: 'projects' }, { label: r.title }]}
        eyebrow={`${divisionName(r.division)} · ${r.category}`}
        title={r.title}
        status={<StateBadges r={r} />}
        actions={<Workflow r={r} />}
      />
      <nav aria-label="Project editor" className="-mx-4 mb-5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ol className="m-0 flex w-max list-none gap-1 rounded-[14px] shade-5 p-1">
          {EDITOR_TABS.map((t) => (
            <li key={t.id}>
              <Link to={`${base}/${t.id}`} className={cx('flex items-center gap-2 rounded-[10px] px-3 py-1.5 text-[13px] whitespace-nowrap', active === t.id ? 'bg-card font-medium shadow-sm' : 'text-text-sub-1 hover:text-text-main')}>
                <span className="font-mono text-[10.5px] text-text-sub-2">{t.n}</span>
                {t.label}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-5">
          {active === 'overview' && <OverviewTab r={r} />}
          {active === 'media' && <MediaTab r={r} />}
          {active === 'case-study' && <CaseStudyTab r={r} />}
          {active === 'gallery' && <GalleryTab r={r} />}
          {active === 'publishing' && <PublishingTab r={r} />}
          <nav aria-label="Move between parts" className="flex flex-wrap justify-between gap-2 border-t edge-10 pt-4">
            {at > 0 ? (
              <Btn tone="ghost" onClick={() => go(`${base}/${EDITOR_TABS[at - 1].id}`)}>
                ← {EDITOR_TABS[at - 1].label}
              </Btn>
            ) : (
              <span />
            )}
            {at < EDITOR_TABS.length - 1 && <Btn onClick={() => go(`${base}/${EDITOR_TABS[at + 1].id}`)}>{EDITOR_TABS[at + 1].label} →</Btn>}
          </nav>
        </div>
        <aside className="min-w-0 xl:sticky xl:top-20">
          <ProjectPreview r={r} />
        </aside>
      </div>
    </>
  )
}

/* 1 · Overview ----------------------------------------------------------------------------------------------------- */

const ENGINEERING_SERVICES: EngineeringService[] = ['Electrical design', 'Mechanical services', 'Lighting & power', 'Solar & power systems', 'Technical consulting']

function OverviewTab({ r }: { r: Rec }) {
  const it = r.item
  const isCase = r.source === 'studioCases'
  const eng = it.engineering as Item | undefined
  const set = (path: Path, v: unknown, what = `Edited ${r.title}`) => setField(r.slug, path, v, what)
  const facts = (isCase ? (getIn(it, ['hero', 'facts']) as Array<[string, string]>) : []) ?? []
  const disciplineAt = facts.findIndex(([k]) => k.startsWith('Discipline'))
  return (
    <>
      <Group title="The project" about="Its name and description, wherever the project is listed." affects={['all']}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Project name">
            <input value={isCase ? str(it.name) : str(it.title)} onChange={(e) => set([isCase ? 'name' : 'title'], e.target.value)} className={inputCls} />
          </Field>
          <Field label="Address (slug)" hint="Kept as it is, so existing links keep working.">
            <input value={r.slug} readOnly className={cx(inputCls, 'shade-3 text-text-sub-1')} />
          </Field>
          <Field label="Division" hint="Fixed: a project’s case-study template belongs to its division.">
            <input value={divisionName(r.division)} readOnly className={cx(inputCls, 'shade-3 text-text-sub-1')} />
          </Field>
          <Field label="Category" hint={isCase ? 'e.g. “Product design”. Shown on cards and in Featured Work.' : 'The kind of work, e.g. “Product design · Mobile app”.'}>
            <input value={isCase ? str(it.category) : str(it.type)} onChange={(e) => set([isCase ? 'category' : 'type'], e.target.value)} className={inputCls} />
          </Field>
        </div>
        <Field label="Short description" hint="One or two sentences, on project cards and listings.">
          <TextInput multiline value={isCase ? r.summary : str(it.summary)} onChange={(v) => set(['summary'], v)} />
        </Field>
        <Field
          as="div"
          label="Filters"
          hint={
            <>
              Which filters the project appears under on the {divisionName(r.division)} page and in the homepage showcase. It is always under “All”.{' '}
              <button type="button" onClick={() => go('projects?tab=filters')} className="cursor-pointer underline hover:text-text-main">
                Add, rename or reorder filters
              </button>
            </>
          }
        >
            <div className="flex flex-wrap gap-2">
              {collection<Record<Discipline, PortfolioFilter[]>>('portfolioFilters')[r.division].map((f) => {
                // A case study without its own filters shows the ones read from its category (as the site does).
                const own = it.categories as string[] | undefined
                const cats = own?.length ? own : isCase ? r.project.categories : []
                const on = cats.includes(f.id)
                return (
                  <Pill key={f.id} on={on} title={on ? `Remove from ${f.label}` : `Add to ${f.label}`} onClick={() => set(['categories'], on ? cats.filter((x) => x !== f.id) : [...cats, f.id], `${on ? 'Removed' : 'Put'} ${r.title} ${on ? 'from' : 'under'} ${f.label}`)}>
                    {f.label}
                  </Pill>
                )
              })}
            </div>
          </Field>
        <Field label="Live website" hint="The project’s address online, e.g. https://example.com. Its case study shows a “View Live Website” button; leave empty for none.">
          <input
            type="url"
            inputMode="url"
            placeholder="https://"
            value={str(it.liveUrl)}
            onChange={(e) => set(['liveUrl'], e.target.value.trim() || undefined)}
            className={inputCls}
          />
        </Field>
        <Field label="Project status" hint="Where the project’s own development stands. “In development” is shown on its cards, in Featured Work and in its case study. It doesn’t hide the project or change Featured Work: those have their own switches.">
          <select value={str(it.stage)} onChange={(e) => set(['stage'], e.target.value || undefined)} className={cx(inputCls, 'max-w-[320px]')}>
            <option value="">Complete</option>
            {Object.entries(PROJECT_STAGES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      </Group>

      <Group title="Services" about={eng ? 'What the project covers, shown on its cards and case study. Its filters are chosen under The project, above.' : isCase ? 'The disciplines involved, listed in the case study’s key facts and as tags on cards.' : 'What was delivered, shown as tags on cards.'} affects={['listings', 'case']}>
        {eng ? (
          <div className="flex flex-wrap gap-2">
            {ENGINEERING_SERVICES.map((sv) => {
              const list = (eng.services as string[]) ?? []
              const on = list.includes(sv)
              return (
                <Pill key={sv} on={on} title={on ? `Remove ${sv}` : `Add ${sv}`} onClick={() => set(['engineering', 'services'], on ? list.filter((x) => x !== sv) : [...list, sv])}>
                  {sv}
                </Pill>
              )
            })}
          </div>
        ) : isCase ? (
          <Field label="Disciplines" hint="Separate them with commas.">
            <input
              value={disciplineAt >= 0 ? facts[disciplineAt][1] : ''}
              onChange={(e) => {
                const next = disciplineAt >= 0 ? facts.map((f, i) => (i === disciplineAt ? [f[0], e.target.value] : f)) : [['Discipline', e.target.value], ...facts]
                set(['hero', 'facts'], next)
              }}
              className={inputCls}
            />
          </Field>
        ) : (
          <JsonField name="deliverables" label="Delivered" value={((it.deliverables as Json) ?? []) as Json} onChange={(v) => set(['deliverables'], v)} />
        )}
      </Group>

      <Group title="Project details" about={isCase ? 'The key facts at the top of the case study (discipline, platform, users, tools…).' : eng ? 'Who it was for, where, and who designed it.' : 'More about the project.'} affects={['case']}>
        {isCase ? (
          <JsonField name="facts" label="Key facts" value={facts as unknown as Json} onChange={(v) => set(['hero', 'facts'], v)} />
        ) : eng ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {(['client', 'location', 'designedBy'] as const).map((k) => (
              <Field key={k} label={k === 'designedBy' ? 'Designed by' : fieldName(k)}>
                <input value={str(eng[k])} onChange={(e) => set(['engineering', k], e.target.value || undefined)} className={inputCls} />
              </Field>
            ))}
          </div>
        ) : (
          <div className="grid gap-4">
            <Field label="The problem">
              <TextInput multiline value={str(it.problem)} onChange={(v) => set(['problem'], v || undefined)} />
            </Field>
            <Field label="Outcome" hint="Verified results only.">
              <TextInput multiline value={str(it.outcome)} onChange={(v) => set(['outcome'], v || undefined)} />
            </Field>
          </div>
        )}
      </Group>
    </>
  )
}

/* 2 · Cover & Film ------------------------------------------------------------------------------------------------- */

function MediaTab({ r }: { r: Rec }) {
  const it = r.item
  const isCase = r.source === 'studioCases'
  const card = it.card as unknown as Pic & { _removed?: { name: string; src: string } }
  const image = it.image as Item | undefined
  const coverSrc = isCase ? picSrc(r.slug, card) : str(image?.src)
  const coverRestore = isCase ? (card?._removed ? picSrc(r.slug, { ...card, ...card._removed }) : undefined) : str(image?._removed_src) || undefined
  const setCover = async (src: string) => {
    const size = await probeSize(src)
    updateItem(
      r.slug,
      (x) => {
        if (isCase) {
          const c = { ...(x.card as Item) }
          if (!src) return setIn(x, ['card'], { ...c, _removed: { name: str(c.name), src: str(c.src) }, name: '', src: '' })
          // A file already exported for this case study (…/<name>-<width>.webp) is restored by name; anything else is used as is.
          const own = src.match(new RegExp(`^/assets/studio/${r.slug}/(.+)-\\d+\\.webp$`))
          const restored = card?._removed && own && own[1] === card._removed.name
          const next: Item = restored ? { ...c, name: own![1], src: '' } : { ...c, src, ...(size ? { w: size.w, h: size.h } : {}) }
          delete next._removed
          return setIn(x, ['card'], next)
        }
        const img = { ...((x.image as Item) ?? {}) }
        if (!src) return setIn(x, ['image'], { ...img, src: '', _removed_src: str(img.src) })
        const next: Item = { ...img, src, ...(size ? { width: size.w, height: size.h } : {}) }
        delete next._removed_src
        return setIn(x, ['image'], next)
      },
      src ? `Changed the cover of ${r.title}` : `Removed the cover of ${r.title}`,
    )
  }
  const altPath: Path = isCase ? ['card', 'alt'] : ['image', 'alt']
  const presentation = it.presentation as Item | undefined
  const hasPresentation = !!str(presentation?.src)
  const setPresentation = async (src: string) => {
    const size = src ? await probeSize(src) : null
    updateItem(
      r.slug,
      (x) => {
        const p = { ...((x.presentation as Item) ?? {}) }
        if (!src) return setIn(x, ['presentation'], { ...p, src: '', _removed_src: str(p.src) })
        const next: Item = { ...p, src, ...(size ? { w: size.w, h: size.h } : {}) }
        delete next._removed_src
        return setIn(x, ['presentation'], next)
      },
      src ? `Changed the presentation image of ${r.title}` : `Removed the presentation image of ${r.title}`,
    )
  }
  const presentationGroup = (
    <Group
      title="Project presentation"
      about="Optional. One image of the whole design, such as a finished board or presentation, shown whole on the case-study page after the opening. It is not the cover (cards and listings) or the film, and isn’t used for either."
      affects={['case']}
    >
      <MediaField label="Presentation image" value={str(presentation?.src)} want="image" restore={str(presentation?._removed_src) || undefined} onChange={(v) => void setPresentation(v)} />
      {hasPresentation && (
        <Field label="Image description" hint="For people using screen readers: what the presentation shows.">
          <input value={str(presentation?.alt)} onChange={(e) => setField(r.slug, ['presentation', 'alt'], e.target.value, `Edited the presentation description of ${r.title}`)} className={inputCls} />
        </Field>
      )}
    </Group>
  )
  return (
    <>
      {hasPresentation && presentationGroup}
      <Group title="Cover image" about="The picture on project cards and listings, and the still Featured Work shows when there’s no film. It is never used as the film." affects={['listings', 'featured']}>
        <MediaField label="Cover" value={coverSrc} want="image" restore={coverRestore} onChange={(v) => void setCover(v)} />
        <Field label="Image description" hint="For people using screen readers: what the image shows.">
          <input value={str(getIn(it, altPath))} onChange={(e) => setField(r.slug, altPath, e.target.value, `Edited the cover description of ${r.title}`)} className={inputCls} />
        </Field>
      </Group>
      <FilmEditor r={r} />
      {!hasPresentation && presentationGroup}
    </>
  )
}

function FilmEditor({ r }: { r: Rec }) {
  const film = (r.item.video as Item | undefined) ?? undefined
  const src = str(film?.src)
  const set = (patch: Record<string, unknown> | null, what: string) =>
    updateItem(
      r.slug,
      (x) => {
        if (!patch) return setIn(x, ['video'], undefined)
        let v: Item = { ...((x.video as Item) ?? { src: '' }) }
        for (const [k, val] of Object.entries(patch)) v = setIn(v, [k], val)
        return setIn(x, ['video'], v)
      },
      what,
    )
  return (
    <Group
      title="Film"
      about="Optional. What plays for this project in the homepage’s Featured Work and in its case study’s film section: a video file, a GIF, or a YouTube or Vimeo link. Separate from the cover. Without a film, Featured Work shows the cover as a still and the case study has no film section."
      affects={['featured']}
      action={
        film && (
          <Btn
            size="sm"
            tone="ghost"
            onClick={async () => (await confirmAction({ title: 'Remove the film?', body: 'Featured Work then shows the cover as a still, and the case study’s film section is hidden. The file stays in the Media Library.', action: 'Remove film', danger: true })) && set(null, `Removed the film of ${r.title}`)}
          >
            <Icon name="trash" className="size-3.5" /> Remove film
          </Btn>
        )
      }
    >
      <MediaField
        label="Film"
        value={src}
        want="any"
        allowEmbed
        restore={str(film?._removed_src) || undefined}
        onChange={(v) => {
          if (v && mediaKindOf(v) === 'image' && !isGif(v)) {
            toast('A still image isn’t a film. Use a video, a GIF or a YouTube/Vimeo link, or add the image as the poster below.', 'error')
            return
          }
          set(v ? { src: v, _removed_src: undefined } : { src: '', _removed_src: src }, v ? `Changed the film of ${r.title}` : `Removed the film of ${r.title}`)
        }}
      />
      {src && embedOf(src) && <p className="m-0 text-[12px] leading-[1.5] text-text-sub-2">YouTube and Vimeo films play in their own player. Their progress isn’t shown under Featured Work, and they autoplay only muted.</p>}
      {src && !isGif(src) && (
        <MediaField label="Poster (shown while the film loads)" value={str(film?.poster)} want="image" onChange={(v) => set({ poster: v || undefined }, `Changed the film poster of ${r.title}`)} />
      )}
      {src && !isGif(src) && <PlaybackControls value={film as Playback} defaults={FILM_PLAYBACK} onChange={(k, v) => set({ [k]: v }, `Changed how the film of ${r.title} plays`)} context="Featured Work" />}
    </Group>
  )
}

const PLAYBACK_LABEL: Record<keyof Playback, [string, string]> = {
  autoplay: ['Autoplay', 'Starts by itself when on screen (never with reduced motion). Browsers only allow this muted.'],
  loop: ['Loop', 'Starts again at the end. In Featured Work, a film that doesn’t loop moves on to the next project when it ends.'],
  muted: ['Muted', 'Starts without sound.'],
  controls: ['Show controls', 'The browser’s play bar. Without it, Featured Work shows a small play/pause button.'],
}

/** Autoplay, loop, muted and controls (or the given `keys`), each showing the spot's default until changed. */
export function PlaybackControls({
  value,
  defaults,
  onChange,
  context,
  keys = Object.keys(PLAYBACK_LABEL) as Array<keyof Playback>,
}: {
  value: Playback | undefined
  defaults: Required<Playback>
  onChange: (k: keyof Playback, v: boolean | undefined) => void
  context: string
  keys?: Array<keyof Playback>
}) {
  const pb = playback(value, defaults)
  const custom = keys.some((k) => value?.[k] !== undefined)
  return (
    <fieldset className="m-0 min-w-0 rounded-[14px] border edge-10 p-4">
      <legend className="px-1 text-[12.5px] font-semibold">Playback</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {keys.map((k) => (
          <Toggle key={k} checked={pb[k]} onChange={(v) => onChange(k, v)} label={PLAYBACK_LABEL[k][0]} hint={PLAYBACK_LABEL[k][1]} />
        ))}
      </div>
      <p className="m-0 mt-3 text-[11.5px] text-text-sub-2">
        {custom ? 'Set for this media.' : `Using the ${context} defaults.`}{' '}
        {custom && (
          <button type="button" className="cursor-pointer underline hover:text-text-main" onClick={() => keys.forEach((k) => onChange(k, undefined))}>
            Back to the defaults
          </button>
        )}
      </p>
    </fieldset>
  )
}

/* 3 · Case Study --------------------------------------------------------------------------------------------------- */

const SECTION_KINDS: Record<string, string> = {
  story: 'Text & media',
  showcase: 'Showcase',
  overview: 'Overview',
  statement: 'Statement',
  priorities: 'Priorities',
  research: 'Research',
  table: 'Comparison table',
  personas: 'Personas',
  process: 'Process',
  journey: 'User journey',
  annotated: 'Annotated screen',
  gallery: 'Image gallery',
  system: 'Design system',
  video: 'Film',
  outcome: 'Outcome',
}

function CaseStudyTab({ r }: { r: Rec }) {
  const off = !r.caseStudy && (
    <p className="m-0 rounded-[12px] bg-[#E08A00]/12 px-4 py-3 text-[12.5px] leading-[1.5] text-[#8a5200] dark:text-[#ffb547]">
      This case study isn’t published: it’s not listed and its page isn’t live. You can still edit it.{' '}
      <button type="button" className="cursor-pointer font-medium underline" onClick={() => setCaseStudy(r.slug, true)}>
        Publish the case study
      </button>
    </p>
  )
  if (r.source === 'studioCases')
    return (
      <>
        {off}
        <CaseStudyBuilder r={r} />
      </>
    )
  const eng = r.item.engineering as Item | undefined
  if (eng) {
    const parts = projectParts('projects', r.item).filter((p) => p.key.startsWith('eng-'))
    return (
      <>
        {off}
        <Group title="Engineering case study" about="Its drawings, design sections and documentation are edited part by part, in the order the page shows them." affects={['case']}>
          <Field label="Challenge">
            <TextInput multiline value={str(eng.challenge)} onChange={(v) => setField(r.slug, ['engineering', 'challenge'], v || undefined, `Edited ${r.title}`)} />
          </Field>
          <ol className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
            {parts.map((p) => (
              <li key={p.key}>
                <Link to={`projects/projects/${encodeURIComponent(r.slug)}/${p.key}`} className="flex items-center justify-between gap-3 rounded-[12px] border edge-10 px-3.5 py-2.5 text-[13px] transition-colors hover:edge-30">
                  <span className="truncate font-medium">{p.label}</span>
                  <Icon name="chevron" className="size-4 text-text-sub-2" />
                </Link>
              </li>
            ))}
          </ol>
        </Group>
      </>
    )
  }
  if (r.href === '/studio/savora')
    return (
      <>
        {off}
        <Group title="A case study with its own design" about="Savora’s case study is a bespoke page. Its words and images are edited on the page itself, section by section." affects={['case']}>
          <Btn tone="primary" onClick={() => go('pages/savora')}>
            Edit the Savora case study
          </Btn>
          <p className="m-0 text-[12.5px] text-text-sub-2">Media added in Media Gallery appears at the end of the page, before the other projects.</p>
        </Group>
      </>
    )
  return (
    <>
      {off}
      <Group title="Case-study page" about={`The overview, brief, approach, process and figures on ${r.href}.`} affects={['case']}>
        <FormContext value={{ allowEmbed: true }}>
          <JsonField name="study" value={((r.item.study as Json) ?? {}) as Json} onChange={(v) => setField(r.slug, ['study'], v, `Edited the case study of ${r.title}`)} />
        </FormContext>
      </Group>
    </>
  )
}

/** The Studio case-study template, as editable parts: introduction, sections (add, remove, reorder) and closing. */
function CaseStudyBuilder({ r }: { r: Rec }) {
  const it = r.item
  const sections = (it.sections as Item[]) ?? []
  const [open, setOpen] = useState<number | null>(null)
  const set = (path: Path, v: unknown, what = `Edited the case study of ${r.title}`) => setField(r.slug, path, v, what)
  const setSections = (next: Item[], what: string) => set(['sections'], next, what)
  const move = (i: number, dir: -1 | 1) => {
    const next = [...sections]
    ;[next[i], next[i + dir]] = [next[i + dir], next[i]]
    setSections(next, 'Reordered case-study sections')
    setOpen(open === i ? i + dir : open === i + dir ? i : open)
  }
  return (
    <>
      <Group title="Introduction" about="The top of the case-study page. *Asterisks* mark words set in the project’s accent colour." affects={['case']}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title">
            <input value={str(getIn(it, ['hero', 'title']))} onChange={(e) => set(['hero', 'title'], e.target.value)} className={inputCls} />
          </Field>
          <Field label="Label above the title" hint="e.g. “Case study 02”.">
            <input value={str(getIn(it, ['hero', 'number']))} onChange={(e) => set(['hero', 'number'], e.target.value)} className={inputCls} />
          </Field>
        </div>
        <Field label="Subtitle" hint="The short lead beside the overview.">
          <TextInput multiline value={str(getIn(it, ['hero', 'lead']))} onChange={(v) => set(['hero', 'lead'], v)} />
        </Field>
        <Field label="Overview">
          <TextInput multiline value={str(getIn(it, ['hero', 'intro']))} onChange={(v) => set(['hero', 'intro'], v)} />
        </Field>
        <Field label="Opening layout" hint="Split: the words beside the device on an accent panel. Stage: a large title over the device on the deep colour. Full-bleed picture: a photograph or product shot across the page, the title over it. Words beside a photograph: the split layout with the backdrop photograph filling the right side.">
          <select value={str(getIn(it, ['hero', 'layout'])) || 'split'} onChange={(e) => set(['hero', 'layout'], e.target.value === 'split' ? undefined : e.target.value)} className={cx(inputCls, 'max-w-[320px]')}>
            <option value="split">Split</option>
            <option value="stage">Stage</option>
            <option value="cinema">Full-bleed picture</option>
            <option value="scene">Photograph with phones</option>
            <option value="photo">Words beside a photograph</option>
          </select>
        </Field>
        {/^(cinema|scene|photo)$/.test(str(getIn(it, ['hero', 'layout']))) && !picSrc(r.slug, getIn(it, ['hero', 'backdrop']) as Pic | undefined) && (
          <p className="m-0 rounded-[12px] bg-[#E08A00]/12 px-4 py-3 text-[12.5px] text-[#8a5200] dark:text-[#ffb547]">
            Add its backdrop under Opening pictures, below. Until then the page opens with the split layout.
          </p>
        )}
        <p className="m-0 text-[12px] text-text-sub-2">
          Category and division are set in{' '}
          <Link to={`projects/edit/${encodeURIComponent(r.slug)}/overview`} className="underline hover:text-text-main">
            Overview
          </Link>
          . The main images, colours and search details are under{' '}
          <Link to={`projects/studioCases/${encodeURIComponent(r.slug)}`} className="underline hover:text-text-main">
            all case-study details
          </Link>
          .
        </p>
      </Group>

      <OpeningPictures r={r} />
      <CaseLook r={r} />

      <Group
        title="Sections"
        about="In the order the page shows them. Each kind keeps the case study’s own layout. Add a “Text & media” section for anything else: a heading, text, and any images, GIFs or videos. Sections with nothing in them aren’t shown."
        affects={['case']}
        action={
          <Btn
            size="sm"
            tone="primary"
            onClick={() => {
              setSections([...sections, { kind: 'story', label: '', title: '', body: '', media: [] } as unknown as Item], 'Added a case-study section')
              setOpen(sections.length)
            }}
          >
            <Icon name="plus" className="size-3.5" /> Add section
          </Btn>
        }
        more={
          <Btn
            size="sm"
            title="A visual moment between sections: one picture edge to edge or on a stage, two side by side, or three phone screens"
            onClick={() => {
              setSections([...sections, { kind: 'showcase', layout: 'stage', label: '', title: '', caption: '', shots: [] } as unknown as Item], 'Added a showcase')
              setOpen(sections.length)
            }}
          >
            <Icon name="plus" className="size-3.5" /> Add showcase
          </Btn>
        }
      >
        {!sections.length && <Empty title="No sections yet">Add a section to start the story. The introduction and closing show on their own until then.</Empty>}
        <ol className="m-0 list-none space-y-2 p-0">
          {sections.map((s, i) => {
            const kind = str(s.kind)
            const title = str(s.title).replace(/\*/g, '') || str(s.label) || 'Untitled section'
            const isOpen = open === i
            return (
              <li key={i} className="rounded-[14px] border edge-10 bg-card">
                <div className="flex flex-wrap items-center gap-2 px-3 py-2">
                  <span className="w-6 text-center font-mono text-[11px] text-text-sub-2">{String(i + 1).padStart(2, '0')}</span>
                  <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="flex min-w-0 flex-1 cursor-pointer flex-col items-start text-left">
                    <span className="max-w-full truncate text-[13.5px] font-medium">{title}</span>
                    <span className="text-[11.5px] text-text-sub-2">{SECTION_KINDS[kind] ?? fieldName(kind)}</span>
                  </button>
                  <Btn size="sm" tone="ghost" aria-label="Move up" title="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                    <Icon name="up" className="size-3.5" />
                  </Btn>
                  <Btn size="sm" tone="ghost" aria-label="Move down" title="Move down" disabled={i === sections.length - 1} onClick={() => move(i, 1)}>
                    <Icon name="down" className="size-3.5" />
                  </Btn>
                  <Btn
                    size="sm"
                    tone="ghost"
                    aria-label={`Remove ${title}`}
                    title="Remove section"
                    onClick={async () => {
                      if (!(await confirmAction({ title: `Remove “${title}”?`, body: 'The section and its content leave the case study once you publish. Discard changes to undo it before then.', action: 'Remove section', danger: true }))) return
                      setSections(
                        sections.filter((_, k) => k !== i),
                        'Removed a case-study section',
                      )
                      setOpen(null)
                    }}
                  >
                    <Icon name="trash" className="size-3.5" />
                  </Btn>
                  <Btn size="sm" onClick={() => setOpen(isOpen ? null : i)}>
                    {isOpen ? 'Done' : 'Edit'}
                  </Btn>
                </div>
                {isOpen && (
                  <div className="border-t edge-10 p-3 sm:p-4">
                    {kind === 'story' ? (
                      <StoryEditor s={s} onChange={(next) => setSections(sections.map((x, k) => (k === i ? next : x)), `Edited “${title}”`)} />
                    ) : kind === 'showcase' && ((s.shots as Item[]) ?? []).every((x) => !x.name) ? (
                      <ShowcaseEditor s={s} onChange={(next) => setSections(sections.map((x, k) => (k === i ? next : x)), `Edited “${title}”`)} />
                    ) : (
                      <FormContext value={{ slug: r.slug, allowEmbed: true }}>
                        <JsonField name={`section-${i}`} value={s as Json} onChange={(v) => setSections(sections.map((x, k) => (k === i ? (v as Item) : x)), `Edited “${title}”`)} />
                      </FormContext>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </Group>

      <Group title="Closing" about="The closing words before the other projects. Leave both empty to end without them." affects={['case']}>
        <Field label="Closing title">
          <input value={str(getIn(it, ['closing', 'title']))} onChange={(e) => set(['closing', 'title'], e.target.value)} className={inputCls} />
        </Field>
        <Field label="Closing text">
          <TextInput multiline value={str(getIn(it, ['closing', 'body']))} onChange={(v) => set(['closing', 'body'], v)} />
        </Field>
      </Group>

      <Group title="Start a project" about="The invitation after the closing words. Its button opens Start a project with Aurel Studio and this service already chosen. Left empty, the words are written from the category." affects={['case']}>
        <label className="flex items-center gap-2 text-[13px]">
          <input type="checkbox" checked={!getIn(it, ['cta', 'hide'])} onChange={(e) => set(['cta', 'hide'], e.target.checked ? undefined : true)} /> Show the invitation
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" hint="*Asterisks* mark the accent words.">
            <input value={str(getIn(it, ['cta', 'title']))} placeholder="Designing a product *of your own?*" onChange={(e) => set(['cta', 'title'], e.target.value || undefined)} className={inputCls} />
          </Field>
          <Field label="Service">
            <select value={str(getIn(it, ['cta', 'service']))} onChange={(e) => set(['cta', 'service'], e.target.value || undefined)} className={inputCls}>
              <option value="">From the category</option>
              <option value="product-design">Product design</option>
              <option value="website-design">Website design</option>
              <option value="brand-identity">Brand identity</option>
              <option value="product-development">Product development</option>
              <option value="motion-video">Motion and video</option>
            </select>
          </Field>
        </div>
        <Field label="Text">
          <TextInput multiline value={str(getIn(it, ['cta', 'body']))} onChange={(v) => set(['cta', 'body'], v || undefined)} />
        </Field>
      </Group>
    </>
  )
}

/**
 * Points a case-study picture at a new file: a file already exported for this case study (…/<name>-<width>.webp) is
 * restored by name, anything else used as is; removing keeps what it was, so it can be put back.
 */
async function pointPic(slug: string, path: Path, src: string, what: string) {
  const size = src ? await probeSize(src) : null
  updateItem(
    slug,
    (x) => {
      const c = { ...emptyCasePic, ...((getIn(x, path) as Item | undefined) ?? {}) } as Item & { _removed?: { name: string; src: string } }
      if (!src) return setIn(x, path, { ...c, _removed: { name: str(c.name), src: str(c.src) }, name: '', src: '' })
      const own = src.match(new RegExp(`^/assets/studio/${slug}/(.+)-\\d+\\.webp$`))
      const restored = c._removed && own && own[1] === c._removed.name
      const next: Item = restored ? { ...c, name: own![1], src: '' } : { ...c, src, ...(size ? { w: size.w, h: size.h } : {}) }
      delete next._removed
      return setIn(x, path, next)
    },
    what,
  )
}

const emptyCasePic = { name: '', w: 1600, h: 1000, widths: [], alt: '' }

/** The opening's pictures: the main device image, the one behind it, and the full-bleed backdrop. */
function OpeningPictures({ r }: { r: Rec }) {
  const it = r.item
  const layout = str(getIn(it, ['hero', 'layout'])) || 'split'
  const needsBackdrop = /^(cinema|scene|photo)$/.test(layout)
  const pic = (k: string) => getIn(it, ['hero', k]) as (Pic & { _removed?: { name: string; src: string } }) | undefined
  const restoreOf = (p?: Pic & { _removed?: { name: string; src: string } }) => (p?._removed ? picSrc(r.slug, { ...p, ...p._removed }) || undefined : undefined)
  const row = (k: 'main' | 'second' | 'backdrop', label: string, hint: string) => {
    const p = pic(k)
    return (
      <div className="space-y-2">
        <MediaField label={label} value={picSrc(r.slug, p)} want="image" restore={restoreOf(p)} onChange={(v) => void pointPic(r.slug, ['hero', k], v, `${v ? 'Changed' : 'Removed'} the ${label.toLowerCase()} of ${r.title}`)} />
        <p className="m-0 text-[12px] text-text-sub-2">{hint}</p>
        {picSrc(r.slug, p) && (
          <Field label="Image description">
            <input value={str(p?.alt)} onChange={(e) => setField(r.slug, ['hero', k, 'alt'], e.target.value, `Edited the ${label.toLowerCase()} description of ${r.title}`)} className={inputCls} />
          </Field>
        )}
      </div>
    )
  }
  return (
    <Group title="Opening pictures" about="The pictures at the top of the case study. A phone screen is shown in a phone; anything else as it is." affects={['case']}>
      {row('main', 'Main image', 'The screen or render beside the title.')}
      {row('second', 'Second image', 'Optional. A second screen set behind the main one.')}
      {(needsBackdrop || picSrc(r.slug, pic('backdrop'))) && row('backdrop', 'Backdrop', needsBackdrop ? 'The photograph or product shot the chosen opening layout is built on.' : 'Only used by the full-bleed and photograph openings.')}
    </Group>
  )
}

const THEME_COLOURS: Array<[string, string, string]> = [
  ['accent', 'Accent', 'Highlighted words, numbers and markers.'],
  ['ink', 'Text', 'Text and rules.'],
  ['onAccent', 'Text on accent', 'Text set on the accent colour.'],
  ['deep', 'Dark sections', 'The background of dark sections.'],
  ['soft', 'Pale background', 'Alternating sections.'],
  ['tint', 'Second pale tint', 'A second pale background.'],
  ['onDark', 'Accent on dark', 'Optional. The accent on dark sections, when the accent itself is too dark there.'],
]

/** The case study's colours and heading typeface. */
function CaseLook({ r }: { r: Rec }) {
  const theme = (r.item.theme as Item | undefined) ?? {}
  const display = theme.display as Item | undefined
  const set = (k: string, v: unknown, what: string) => setField(r.slug, ['theme', k], v, what)
  return (
    <Group title="Look" about="The case study’s own colours and heading typeface. The rest of the website keeps Aurel’s." affects={['case']}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {THEME_COLOURS.map(([k, label, hint]) => {
          const v = str(theme[k])
          return (
            <Field key={k} label={label} hint={hint}>
              <span className="flex items-center gap-2">
                <input type="color" value={/^#[0-9a-f]{6}$/i.test(v) ? v : '#ffffff'} onChange={(e) => set(k, e.target.value, `Changed the ${label.toLowerCase()} colour of ${r.title}`)} className="h-9 w-11 shrink-0 cursor-pointer rounded-[8px] border edge-15 bg-card p-1" aria-label={`${label}: pick a colour`} />
                <input value={v} placeholder={k === 'onDark' ? 'Same as accent' : '#ffffff'} onChange={(e) => set(k, e.target.value || (k === 'onDark' ? undefined : v), `Changed the ${label.toLowerCase()} colour of ${r.title}`)} className={cx(inputCls, 'font-mono text-[13px]')} />
              </span>
            </Field>
          )
        })}
      </div>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
        <Field label="Heading typeface" hint="Optional. A Google Fonts family, ideally the product’s own, e.g. “Plus Jakarta Sans”. Empty: Aurel’s typeface.">
          <input
            value={str(display?.family)}
            placeholder="Aurel’s typeface"
            onChange={(e) => set('display', e.target.value.trim() ? { ...(display ?? {}), family: e.target.value } : undefined, `Changed the heading typeface of ${r.title}`)}
            className={inputCls}
          />
        </Field>
        <Field label="Heading weight">
          <select
            value={String(display?.weight ?? '')}
            disabled={!display}
            onChange={(e) => set('display', { ...(display ?? {}), weight: e.target.value ? Number(e.target.value) : undefined }, `Changed the heading weight of ${r.title}`)}
            className={inputCls}
          >
            <option value="">Default</option>
            {[400, 500, 600, 700, 800].map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </Field>
      </div>
    </Group>
  )
}

/** A "Text & media" section: label, heading, text and media, all optional. */
function StoryEditor({ s, onChange }: { s: Item; onChange: (s: Item) => void }) {
  const set = (k: string, v: unknown) => onChange(setIn(s, [k], v))
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Section heading" hint="*Asterisks* mark accent words.">
          <input value={str(s.title)} onChange={(e) => set('title', e.target.value)} className={inputCls} />
        </Field>
        <Field label="Small label" hint="e.g. “Prototype”, shown above the heading.">
          <input value={str(s.label)} onChange={(e) => set('label', e.target.value)} className={inputCls} />
        </Field>
      </div>
      <Field label="Text">
        <TextInput multiline value={str(s.body)} onChange={(v) => set('body', v)} />
      </Field>
      <Field label="Background">
        <select value={str(s.tone) || 'white'} onChange={(e) => set('tone', e.target.value === 'white' ? undefined : e.target.value)} className={cx(inputCls, 'max-w-[240px]')}>
          <option value="white">White</option>
          <option value="soft">Project’s pale colour</option>
          <option value="tint">Project’s tint</option>
        </select>
      </Field>
      <div>
        <p className="m-0 mb-2 text-[12.5px] font-medium">Media</p>
        <GalleryEditor items={(s.media as unknown as GalleryItem[]) ?? []} onChange={(m) => set('media', m)} compact />
      </div>
    </div>
  )
}

/** A showcase: a visual moment with little or no text. Its pictures are images, GIFs or videos from the Media Library. */
function ShowcaseEditor({ s, onChange }: { s: Item; onChange: (next: Item) => void }) {
  const set = (k: string, v: unknown) => onChange({ ...s, [k]: v } as Item)
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Layout">
          <select value={str(s.layout) || 'stage'} onChange={(e) => set('layout', e.target.value)} className={inputCls}>
            <option value="stage">One picture, on a coloured stage</option>
            <option value="bleed">One picture, edge to edge</option>
            <option value="pair">Two pictures, side by side</option>
            <option value="trio">Three phone screens in a row</option>
            <option value="cluster">Three phones, overlapping</option>
            <option value="feature">A photograph beside the title and text</option>
            <option value="laptop">A website in a laptop (and a phone)</option>
          </select>
        </Field>
        <Field label="Background">
          <select value={str(s.tone)} onChange={(e) => set('tone', e.target.value || undefined)} className={inputCls}>
            <option value="">Automatic</option>
            <option value="white">White</option>
            <option value="soft">Project’s pale colour</option>
            <option value="tint">Project’s tint</option>
            <option value="deep">Project’s deep colour</option>
            <option value="accent">Project’s accent colour</option>
          </select>
        </Field>
        <Field label="Label" hint="Optional. A label or title numbers the showcase as a section.">
          <input value={str(s.label)} onChange={(e) => set('label', e.target.value)} className={inputCls} />
        </Field>
        <Field label="Title" hint="Optional and short. *Asterisks* mark the accent words.">
          <input value={str(s.title)} onChange={(e) => set('title', e.target.value)} className={inputCls} />
        </Field>
      </div>
      <Field label="Caption" hint="Optional. Shown under the pictures as a numbered figure.">
        <input value={str(s.caption)} onChange={(e) => set('caption', e.target.value)} className={inputCls} />
      </Field>
      <div>
        <p className="m-0 mb-2 text-[12.5px] font-medium">Pictures</p>
        <GalleryEditor items={(s.shots as unknown as GalleryItem[]) ?? []} onChange={(m) => set('shots', m)} compact />
      </div>
    </div>
  )
}

/* 4 · Media Gallery ------------------------------------------------------------------------------------------------ */

function GalleryTab({ r }: { r: Rec }) {
  const items = (r.item.gallery as unknown as GalleryItem[]) ?? []
  return (
    <Group
      title="Media gallery"
      about={`Images, GIFs and videos for ${r.title}, shown together at the end of its case study, in this order. They belong to this project only. Removing one takes it off the page; the file stays in the Media Library.`}
      affects={['case']}
    >
      <GalleryEditor items={items} onChange={(next) => setField(r.slug, ['gallery'], next.length ? next : undefined, `Updated the gallery of ${r.title}`)} />
    </Group>
  )
}

type Upload = { id: number; name: string; type: string; size: number; preview: string; status: 'uploading' | 'done' | 'failed'; error?: string }
let uploadId = 0

/**
 * A list of media: drop or choose files (several at once, each with its upload status), or paste a link; then caption,
 * describe, reorder, replace or remove each one. Videos get their playback settings.
 */
export function GalleryEditor({ items, onChange, compact = false }: { items: GalleryItem[]; onChange: (items: GalleryItem[]) => void; compact?: boolean }) {
  const [uploads, setUploads] = useState<Upload[]>([])
  const [over, setOver] = useState(false)
  const [link, setLink] = useState('')
  const [checking, setChecking] = useState(false)
  const [linkError, setLinkError] = useState('')
  const [replacing, setReplacing] = useState<number | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const file = useRef<HTMLInputElement>(null)
  // Uploads finish one after another; each adds to the newest list (and reports to the newest parent), not the ones
  // the upload started with.
  const latest = useRef(items)
  const report = useRef(onChange)
  useEffect(() => {
    latest.current = items
    report.current = onChange
  }, [items, onChange])
  useEffect(() => () => uploads.forEach((u) => URL.revokeObjectURL(u.preview)), []) // eslint-disable-line react-hooks/exhaustive-deps

  const take = async (files: FileList | null) => {
    if (!files?.length) return
    const batch = Array.from(files).map((f) => ({ f, u: { id: ++uploadId, name: f.name, type: f.type || 'unknown', size: f.size, preview: URL.createObjectURL(f), status: 'uploading' as const } }))
    setUploads((list) => [...batch.map((b) => b.u), ...list])
    for (const { f, u } of batch) {
      try {
        const res = await api.upload(f)
        latest.current = [...latest.current, { src: res.path }]
        report.current(latest.current)
        setUploads((list) => list.map((x) => (x.id === u.id ? { ...x, status: 'done' } : x)))
      } catch (e) {
        setUploads((list) => list.map((x) => (x.id === u.id ? { ...x, status: 'failed', error: (e as Error).message } : x)))
      }
    }
  }
  const addLink = async () => {
    setChecking(true)
    setLinkError('')
    const res = await checkMediaLink(link, { allowEmbed: true, want: 'any' })
    setChecking(false)
    if (!res.ok) return setLinkError(res.error)
    onChange([...items, { src: res.src }])
    setLink('')
    toast(`Added ${mediaName(res.src)}.`)
  }
  const update = (i: number, patch: Partial<GalleryItem>) =>
    onChange(
      items.map((m, k) => {
        if (k !== i) return m
        let next = { ...m }
        for (const [key, v] of Object.entries(patch)) next = setIn(next, [key], v)
        return next
      }),
    )
  const remove = (i: number) => {
    const before = items
    onChange(items.filter((_, k) => k !== i))
    setOpen(null)
    toast('Removed. It leaves the page once you publish.', 'ok', { label: 'Undo', run: () => onChange(before) })
  }
  const move = (i: number, dir: -1 | 1) => {
    const next = [...items]
    ;[next[i], next[i + dir]] = [next[i + dir], next[i]]
    onChange(next)
  }

  return (
    <div className="space-y-3">
      {items.length > 0 && (
        <ol className="m-0 list-none space-y-2 p-0">
          {items.map((m, i) => {
            const kind = mediaKindOf(m.src)
            const isVideo = kind === 'video' || kind === 'youtube' || kind === 'vimeo'
            const isOpen = open === i
            return (
              <li key={`${m.src}-${i}`} className="rounded-[14px] border edge-10 bg-card">
                <div className="flex flex-wrap items-center gap-3 p-2 sm:flex-nowrap">
                  <Thumb src={m.src} fit="cover" className="h-14 w-20 shrink-0 rounded-[8px]" />
                  <div className="min-w-0 flex-1">
                    <p className="m-0 truncate text-[13px] font-medium" title={m.src}>
                      {mediaName(m.src)}
                    </p>
                    <p className="m-0 truncate text-[11.5px] text-text-sub-2">
                      {kindLabel(m.src)}
                      {isExternal(m.src) && !embedOf(m.src) ? ' · linked from another website' : ''}
                      {m.caption ? ` · “${m.caption}”` : ''}
                    </p>
                  </div>
                  <span className="flex items-center">
                    <Btn size="sm" tone="ghost" aria-label="Move up" title="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                      <Icon name="up" className="size-3.5" />
                    </Btn>
                    <Btn size="sm" tone="ghost" aria-label="Move down" title="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}>
                      <Icon name="down" className="size-3.5" />
                    </Btn>
                    <Btn size="sm" tone="ghost" onClick={() => setReplacing(i)}>
                      Replace
                    </Btn>
                    <Btn size="sm" tone="ghost" aria-label={`Remove ${mediaName(m.src)}`} title="Remove" onClick={() => remove(i)}>
                      <Icon name="trash" className="size-3.5" />
                    </Btn>
                    <Btn size="sm" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}>
                      {isOpen ? 'Done' : 'Details'}
                    </Btn>
                  </span>
                </div>
                {isOpen && (
                  <div className="space-y-3 border-t edge-10 p-3">
                    <Field label="Caption" hint="Shown under it. Leave empty for none.">
                      <input value={m.caption ?? ''} onChange={(e) => update(i, { caption: e.target.value || undefined })} className={inputCls} />
                    </Field>
                    {!isVideo && (
                      <Field label="Image description" hint="For screen readers: what it shows.">
                        <input value={m.alt ?? ''} onChange={(e) => update(i, { alt: e.target.value || undefined })} className={inputCls} />
                      </Field>
                    )}
                    {kind === 'video' && <MediaField label="Poster (shown before it plays)" value={m.poster ?? ''} want="image" onChange={(v) => update(i, { poster: v || undefined })} />}
                    {isVideo && <PlaybackControls value={m} defaults={GALLERY_PLAYBACK} onChange={(k, v) => update(i, { [k]: v })} context="gallery" />}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      )}

      {uploads.length > 0 && (
        <ul className="m-0 list-none space-y-1.5 p-0" aria-live="polite">
          {uploads.map((u) => (
            <li key={u.id} className="flex items-center gap-3 rounded-[12px] shade-4 px-2 py-1.5 text-[12px]">
              {u.type.startsWith('video') ? <video src={u.preview} muted className="h-9 w-12 shrink-0 rounded-[6px] bg-black object-cover" /> : <img src={u.preview} alt="" className="h-9 w-12 shrink-0 rounded-[6px] shade-5 object-cover" />}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{u.name}</span>
                <span className="block truncate text-text-sub-2">
                  {u.type} · {fmtSize(u.size)}
                </span>
              </span>
              <span className={cx('shrink-0 font-medium', u.status === 'done' ? 'text-[#05800c] dark:text-[#38e04a]' : u.status === 'failed' ? 'text-danger' : 'text-text-sub-1')} title={u.error}>
                {u.status === 'uploading' ? 'Uploading…' : u.status === 'done' ? '✓ Uploaded' : `Failed: ${u.error}`}
              </span>
              {u.status !== 'uploading' && (
                <button type="button" aria-label="Dismiss" className="cursor-pointer px-1 text-text-sub-2 hover:text-text-main" onClick={() => setUploads((l) => l.filter((x) => x.id !== u.id))}>
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          void take(e.dataTransfer.files)
        }}
        className={cx('grid place-items-center rounded-[14px] border-2 border-dashed text-center transition-colors', compact ? 'px-4 py-5' : 'px-6 py-8', over ? 'border-indigo bg-indigo/5' : 'edge-20')}
      >
        <Icon name="upload" className="size-6 text-text-sub-2" />
        <p className="mt-2 mb-1 text-[13px] font-medium">Drag images, GIFs or videos here</p>
        <p className="m-0 text-[11.5px] text-text-sub-2">JPG, PNG, WebP, GIF, AVIF, SVG, MP4 or WebM · several at once · up to 200 MB each</p>
        <input ref={file} type="file" multiple accept={ACCEPT} className="hidden" onChange={(e) => void take(e.target.files).then(() => e.target.value && (e.target.value = ''))} />
        <Btn size="sm" className="mt-3" onClick={() => file.current?.click()}>
          Choose Files
        </Btn>
      </div>

      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          void addLink()
        }}
      >
        <input value={link} onChange={(e) => (setLink(e.target.value), setLinkError(''))} placeholder="Or paste a link: YouTube, Vimeo, or a direct image/video file (https://…)" className={cx(inputCls, 'min-w-0 flex-1')} aria-label="Media link" />
        <Btn type="submit" disabled={checking || !link.trim()}>
          <Icon name="link" className="size-3.5" />
          {checking ? 'Checking…' : 'Add Link'}
        </Btn>
      </form>
      {linkError && (
        <p role="alert" className="m-0 rounded-[12px] bg-[#e22020]/10 px-3 py-2 text-[12.5px] leading-[1.5] text-[#b01818] dark:text-[#ff8a8a]">
          {linkError}
        </p>
      )}
      {replacing !== null && (
        <AddMediaDialog
          title="Replace media"
          value={items[replacing]?.src}
          allowEmbed
          onClose={() => setReplacing(null)}
          onPick={(src) => {
            update(replacing, { src })
            setReplacing(null)
            toast('Replaced. Save or publish when you’re ready.')
          }}
        />
      )}
    </div>
  )
}

/* 5 · Visibility & Publishing -------------------------------------------------------------------------------------- */

function PublishingTab({ r }: { r: Rec }) {
  const where = r.hidden
    ? 'Hidden: the project isn’t anywhere on the public website.'
    : r.featured && r.caseStudy
      ? 'In Featured Work and in the case-study listings, with its case-study page live.'
      : r.featured
        ? 'Only in Featured Work. Its case study isn’t listed and its page isn’t live, so the player shows no “View case study” button.'
        : r.caseStudy
          ? 'Only in the case-study listings (its division’s page and the homepage showcase), with its page live. Not in Featured Work.'
          : 'In neither: the project is on file but not listed anywhere, and has no live page.'
  return (
    <>
      <Group title="Where it appears" about="The two switches are independent. Studio projects only ever appear in Aurel Studio places, Engineering projects only in Aurel Engineering ones.">
        <Toggle checked={r.featured} onChange={(v) => setFeatured(r.slug, v)} label="Show in Featured Work" hint={`The homepage player, under ${divisionName(r.division)}, playing its film. Reorder in Projects → Featured Work.`} />
        <Toggle checked={r.caseStudy} onChange={(v) => setCaseStudy(r.slug, v)} label="Show in Case Studies" hint={`Listed on the ${divisionName(r.division)} page and the homepage showcase; its page at ${r.href} is live.`} />
        <div className="rounded-[12px] shade-4 px-4 py-3 text-[13px] leading-[1.5]">
          <span className="font-medium">After publishing: </span>
          {where}
        </div>
      </Group>
      <Group title="On the website" about="Hiding takes the project off the public website everywhere, whatever the switches above say. Its content is kept.">
        <Toggle checked={!r.hidden} onChange={(v) => setHidden(r.slug, !v)} label={r.hidden ? 'Hidden from the website' : 'Published on the website'} />
      </Group>
      <Group title="Publish" about="Save a draft to keep your changes without putting them live. Preview opens the website with your draft in a new tab. Publish puts every change live.">
        <Workflow r={r} />
      </Group>
    </>
  )
}

/* Preview ---------------------------------------------------------------------------------------------------------- */

/** How the project will look in Featured Work and in the listings, from the working copy, before publishing. */
function ProjectPreview({ r }: { r: Rec }) {
  const film = r.film
  const pb = playback(film, FILM_PLAYBACK)
  const cover = r.project.image
  return (
    <Card className="space-y-5 p-4">
      <p className="m-0 text-[12px] font-semibold tracking-[0.02em] text-text-sub-1 uppercase">Preview</p>
      <div className={cx(!r.featured || r.hidden ? 'opacity-45' : '')}>
        <p className="m-0 mb-2 flex items-center justify-between text-[12px] font-medium">
          Featured Work
          <span className="font-normal text-text-sub-2">{r.hidden ? 'hidden' : r.featured ? divisionName(r.division) : 'not featured'}</span>
        </p>
        <div className="relative aspect-video overflow-hidden rounded-[10px] border-2 border-navy bg-black">
          {film ? (
            <MediaView key={film.src} src={film.src} poster={film.poster} pb={{ ...pb, controls: false }} title={`${r.title} film`} fit="contain" className="absolute inset-0 size-full" />
          ) : cover.src ? (
            <img src={cover.src} alt="" className={cx('absolute inset-0 size-full', cover.fit === 'contain' ? 'object-contain p-[6%]' : 'object-cover')} style={{ background: cover.bg ?? '#fff' }} />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-[11px] text-white/60">No film or cover</span>
          )}
        </div>
        <p className="m-0 mt-2.5 text-[9.5px] font-medium tracking-[0.14em] text-text-sub-1 uppercase">Now playing</p>
        <p className="m-0 mt-1 text-[16px] leading-[1.15] font-semibold tracking-[-0.02em]">{r.title}</p>
        <p className="m-0 text-[12px] text-text-sub-1">{[r.category, stageLabel(r.project.stage)].filter(Boolean).join(' · ')}</p>
        {r.caseStudy ? <span className="mt-2 inline-block rounded-full border edge-30 px-3 py-1 text-[11.5px]">View case study</span> : <p className="m-0 mt-2 text-[11px] text-text-sub-2">No “View case study” button.</p>}
      </div>
      <div className={cx('border-t edge-10 pt-4', !r.caseStudy || r.hidden ? 'opacity-45' : '')}>
        <p className="m-0 mb-2 flex items-center justify-between text-[12px] font-medium">
          Case-study listing
          <span className="font-normal text-text-sub-2">{r.hidden ? 'hidden' : r.caseStudy ? `${divisionName(r.division)} page` : 'not listed'}</span>
        </p>
        <div className="overflow-hidden rounded-[10px] border edge-10" style={{ background: cover.bg ?? 'transparent' }}>
          <Thumb src={cover.src} fit={cover.fit === 'contain' ? 'contain' : 'cover'} className="aspect-[16/10] w-full" />
        </div>
        <p className="m-0 mt-2 text-[14px] font-semibold">{r.title}</p>
        <p className="m-0 mt-0.5 line-clamp-3 text-[12px] leading-[1.45] text-text-sub-1">{r.summary || 'No description yet.'}</p>
      </div>
      {(r.gallery.length > 0 || r.caseStudy) && (
        <p className="m-0 border-t edge-10 pt-3 text-[11.5px] text-text-sub-2">
          Case study: {r.caseStudy ? r.href : 'not published'} · Gallery: {r.gallery.length} item{r.gallery.length === 1 ? '' : 's'}
        </p>
      )}
    </Card>
  )
}
