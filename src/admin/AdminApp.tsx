import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AurelMark } from '../components/AurelMark'
import type { Block, BlockType, SectionEntry } from '../cms/doc'
import { isVideoSrc } from '../cms/media'
import { PAGES, SHARED_FILES, TEMPLATE_FILES, type SectionList } from '../cms/pages'
import { picSrc, type Pic } from '../content/studio/types'
import { api, getToken, setUnauthorizedHandler, type MediaFile, type TextEntry } from './api'
import { FormContext, JsonField, fieldName, firstMedia, linkHint, singular, summary, type Json } from './Form'
import { isInterfaceEntry, pageSections, placeOfEntry, placeOfItem, sectionPreview, sectionsOf, type Place } from './places'
import { BackLink, Breadcrumbs, Link, go, goBack, setQuery, useQuery, useRoute, useScreenTitle } from './router'
import {
  collection,
  discard,
  isTextEdited,
  loadAll,
  pageState,
  publish,
  removeMediaEverywhere,
  replaceMediaEverywhere,
  saveDraft,
  seedOf,
  setCollection,
  setPage,
  setText,
  textValue,
  usagesOf,
  useAdmin,
} from './store'
import {
  ACCEPT,
  AddMediaDialog,
  Badge,
  Btn,
  Card,
  ConfirmHost,
  Empty,
  Field,
  Icon,
  KIND_LABEL,
  MediaField,
  MediaPreview,
  Modal,
  PromptHost,
  TextInput,
  Thumb,
  Toasts,
  Toggle,
  askText,
  confirmAction,
  cx,
  fmtDuration,
  fmtSize,
  inputCls,
  mediaKindOf,
  mediaName,
  toast,
  uploadFiles,
  useMediaList,
} from './ui'

/*
  Aurel admin (/admin). Development sign-in only (see server/cms.mjs). Everything edited here goes to a draft; the
  public site changes only on Publish. See web/cms/README.md for how content is stored and published.

  Written for the person running the website: every screen says where you are and has a way back, pages are shown as
  their sections in the order visitors see them, and media can be added, replaced or removed without technical steps.
*/

const fmtDate = (iso?: string | null) => (iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'not yet')

/* App -------------------------------------------------------------------------------------------------------------- */

export function AdminApp() {
  const [authed, setAuthed] = useState<boolean | null>(null)
  useEffect(() => {
    setUnauthorizedHandler(() => setAuthed(false))
    if (!getToken()) return setAuthed(false)
    api.session().then(
      () => setAuthed(true),
      () => setAuthed(false),
    )
  }, [])
  if (authed === null) return <Centered>Loading…</Centered>
  return (
    <>
      {authed ? <Shell onLogout={() => setAuthed(false)} /> : <Login onDone={() => setAuthed(true)} />}
      <Toasts />
      <ConfirmHost />
      <PromptHost />
    </>
  )
}

const Centered = ({ children }: { children: ReactNode }) => <div className="grid min-h-svh place-items-center bg-page text-[14px] text-text-sub-1">{children}</div>

function Login({ onDone }: { onDone: () => void }) {
  useScreenTitle('Sign in')
  const [username, setU] = useState('')
  const [password, setP] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password) return setError('Enter your username and password.')
    setBusy(true)
    setError('')
    try {
      await api.login(username.trim(), password)
      onDone()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="grid min-h-svh place-items-center bg-page px-4">
      <form onSubmit={submit} noValidate className="w-full max-w-[380px] rounded-[24px] border border-fg/10 bg-card p-8 shadow-[0_24px_60px_-40px_rgba(0,0,16,0.5)]">
        <AurelMark width={42} height={39} color="var(--c-logo)" />
        <h1 className="mt-6 text-[24px] leading-[1.15] font-semibold tracking-[-0.03em]">Sign in to manage your website</h1>
        <p className="mt-2 text-[13px] text-text-sub-1">Edit the pages, projects and media of the Aurel Technologies website.</p>
        <div className="mt-7 space-y-4">
          <Field label="Username">
            <input autoFocus autoComplete="username" value={username} onChange={(e) => setU(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Password" as="div">
            <div className="relative">
              <input type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setP(e.target.value)} className={cx(inputCls, 'pr-16')} aria-label="Password" />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-md px-2 py-1 text-[12px] text-text-sub-1 hover:text-text-main" aria-pressed={show}>
                {show ? 'Hide' : 'Show'}
              </button>
            </div>
          </Field>
        </div>
        {error && (
          <p role="alert" className="mt-4 text-[13px] text-[#e22020]">
            {error}
          </p>
        )}
        <Btn tone="primary" type="submit" disabled={busy} className="mt-6 h-11 w-full text-[14px]">
          {busy ? 'Signing in…' : 'Sign in'}
        </Btn>
        <p className="mt-5 font-mono text-[10.5px] leading-[1.5] tracking-[0.04em] text-text-sub-2 uppercase">Development sign-in. Replace before going live.</p>
      </form>
    </div>
  )
}

/* Shell ------------------------------------------------------------------------------------------------------------ */

const NAV = [
  { to: '', label: 'Overview', icon: 'home' },
  { to: 'pages', label: 'Website Pages', icon: 'pages' },
  { to: 'projects', label: 'Projects', icon: 'folder' },
  { to: 'media', label: 'Media Library', icon: 'image' },
  { to: 'testimonials', label: 'Testimonials', icon: 'quote' },
  { to: 'navigation', label: 'Navigation & Footer', icon: 'compass' },
  { to: 'seo', label: 'SEO Settings', icon: 'search' },
  { to: 'settings', label: 'Site Settings', icon: 'gear' },
]

function Shell({ onLogout }: { onLogout: () => void }) {
  const s = useAdmin()
  const route = useRoute()
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    loadAll().catch((e) => toast((e as Error).message, 'error'))
  }, [])
  // Leaving the admin with unsaved edits asks first.
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (s.dirty) e.preventDefault()
    }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [s.dirty])
  // The mobile menu closes once you've chosen where to go.
  useEffect(() => setMenu(false), [route])
  const parts = route.split('/')
  const [section] = parts
  const view = !s.ready ? (
    <p className="text-[14px] text-text-sub-1">Loading your content…</p>
  ) : section === 'pages' && parts[2] ? (
    <SectionEditor pageId={parts[1]} sectionKey={parts.slice(2).join('/')} />
  ) : section === 'pages' && parts[1] ? (
    <PageOverview id={parts[1]} />
  ) : section === 'pages' ? (
    <PagesList />
  ) : section === 'projects' ? (
    <Projects parts={parts.slice(1)} />
  ) : section === 'media' && parts[1] === 'file' ? (
    <MediaDetails />
  ) : section === 'media' ? (
    <MediaLibrary />
  ) : section === 'testimonials' ? (
    <TestimonialsView />
  ) : section === 'navigation' ? (
    <NavigationView />
  ) : section === 'seo' ? (
    <SeoView />
  ) : section === 'settings' ? (
    <SettingsView />
  ) : (
    <Overview />
  )
  const current = NAV.find((n) => n.to === (section ?? ''))?.to ?? ''
  return (
    <div className="min-h-svh bg-page text-text-main lg:grid lg:grid-cols-[248px_1fr]">
      <aside id="admin-menu" className={cx('fixed inset-y-0 left-0 z-40 w-[260px] flex-col border-r border-fg/10 bg-card px-3 py-5 shadow-2xl lg:sticky lg:top-0 lg:flex lg:h-svh lg:w-auto lg:shadow-none', menu ? 'flex' : 'hidden')}>
        <div className="flex items-center justify-between px-2">
          <Link to="" className="flex items-center gap-2.5">
            <AurelMark width={26} height={24} color="var(--c-logo)" />
            <span className="text-[14px] font-semibold tracking-[-0.01em]">Aurel Admin</span>
          </Link>
          <Btn tone="ghost" size="sm" className="lg:hidden" onClick={() => setMenu(false)} aria-label="Close menu">
            ✕
          </Btn>
        </div>
        <nav aria-label="Admin sections" className="mt-8 flex flex-col gap-0.5">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className={cx('flex items-center gap-3 rounded-[10px] px-3 py-2 text-[14px] transition-colors', current === n.to ? 'bg-fg/[0.07] font-medium text-text-main' : 'text-text-sub-1 hover:bg-fg/[0.04] hover:text-text-main')}>
              <Icon name={n.icon} className="size-[18px] opacity-80" />
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-1 border-t border-fg/10 px-2 pt-4 text-[13px]">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 py-1 text-text-sub-1 hover:text-text-main">
            <Icon name="external" /> View the live website
          </a>
          <button
            type="button"
            className="cursor-pointer py-1 text-text-sub-1 hover:text-text-main"
            onClick={async () => {
              if (s.dirty && !(await confirmAction({ title: 'Sign out?', body: 'You have changes that aren’t saved. Signing out will lose them. Save your draft first to keep them.', action: 'Sign out anyway', danger: true }))) return
              await api.logout()
              onLogout()
            }}
          >
            Sign out
          </button>
        </div>
      </aside>
      {menu && <div className="fixed inset-0 z-30 bg-[#000010]/40 lg:hidden" onClick={() => setMenu(false)} />}
      <div className="min-w-0">
        <TopBar route={route} onMenu={() => setMenu((m) => !m)} />
        <main className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10">{view}</main>
      </div>
    </div>
  )
}

/** The page of the website that matches what you're editing, for Preview. */
function previewPath(route: string) {
  const [section, a, b] = route.split('/')
  if (section === 'pages' && a) return PAGES.find((p) => p.id === a)?.path ?? '/'
  if (section === 'projects' && a && b) {
    const item = collection<Item[]>(a).find((p, k) => itemKey(p, k) === b)
    if (a === 'studioCases' && item) return `/studio/${item.slug}`
    if (a === 'works') return '/works'
    if (item && typeof item.href === 'string') return item.href
  }
  if (section === 'testimonials') return '/#testimonials'
  return '/'
}

/** Save, preview and publish: always in view, with the state of your changes in plain words. */
function TopBar({ route, onMenu }: { route: string; onMenu: () => void }) {
  const s = useAdmin()
  const [busy, setBusy] = useState('')
  const run = async (what: string, fn: () => Promise<unknown>, ok?: string) => {
    setBusy(what)
    try {
      const r = await fn()
      if (ok && r !== false) toast(ok)
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy('')
    }
  }
  const unpublished = !!s.status && !!s.status.draftUpdatedAt && (!s.status.publishedAt || s.status.draftUpdatedAt > s.status.publishedAt)
  const path = previewPath(route)
  return (
    <div className="sticky top-0 z-20 flex flex-wrap items-center gap-2 border-b border-fg/10 bg-page/90 px-4 py-2.5 backdrop-blur sm:px-6 lg:px-10">
      <Btn tone="ghost" className="lg:hidden" onClick={onMenu} aria-label="Open menu" aria-controls="admin-menu">
        <Icon name="menu" className="size-5" />
      </Btn>
      <div className="mr-auto flex min-w-0 items-center gap-2 text-[12.5px] text-text-sub-1">
        {s.dirty ? <Badge tone="draft">● Unsaved changes</Badge> : unpublished ? <Badge tone="draft">Saved, not published</Badge> : <Badge tone="live">✓ Website up to date</Badge>}
        <span className="hidden truncate md:inline">{s.dirty ? 'Save a draft to keep them, or publish to put them live.' : `Last published ${fmtDate(s.status?.publishedAt)}`}</span>
      </div>
      <Btn
        tone="ghost"
        disabled={!!busy || (!s.dirty && !unpublished)}
        title="Throw away every change since the last publish"
        onClick={() =>
          run(
            'discard',
            async () => {
              if (!(await confirmAction({ title: 'Discard all changes?', body: 'Everything you’ve changed since the last publish is thrown away, and the editor goes back to what the live website shows. This can’t be undone.', action: 'Discard changes', danger: true }))) return false
              await discard()
            },
            'Changes discarded. The editor matches the live website again.',
          )
        }
      >
        Discard
      </Btn>
      <Btn disabled={!!busy || !s.dirty} title="Keep your changes without putting them live" onClick={() => run('save', saveDraft, 'Draft saved. Your changes are kept, but not live yet.')}>
        {busy === 'save' ? 'Saving…' : 'Save Draft'}
      </Btn>
      <Btn
        disabled={!!busy}
        title={`See ${path === '/' ? 'the website' : path} with your changes, in a new tab`}
        onClick={() =>
          run('preview', async () => {
            if (s.dirty) await saveDraft()
            const [p, hash] = path.split('#')
            window.open(`${p}?cms-preview=1${hash ? `#${hash}` : ''}`, '_blank')
          })
        }
      >
        <Icon name="eye" /> Preview
      </Btn>
      <Btn
        tone="primary"
        disabled={!!busy || (!s.dirty && !unpublished)}
        title="Put your changes live on the website"
        onClick={() =>
          run(
            'publish',
            async () => {
              if (!(await confirmAction({ title: 'Publish your changes?', body: 'Everything you’ve changed becomes visible to visitors on the live website straight away.', action: 'Publish Changes' }))) return false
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

/** The top of every screen: back button, where you are, title, description and actions. */
function ScreenHeader({ back, crumbs, eyebrow, title, intro, actions, status }: { back?: { to: string; label: string }; crumbs?: Array<{ label: string; to?: string }>; eyebrow?: ReactNode; title: string; intro?: ReactNode; actions?: ReactNode; status?: ReactNode }) {
  useScreenTitle(title)
  return (
    <div className="mb-7">
      {back && <BackLink to={back.to} label={back.label} />}
      {crumbs && crumbs.length > 2 && <Breadcrumbs items={crumbs} />}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && <p className="m-0 mb-1.5 text-[12px] font-medium text-text-sub-2">{eyebrow}</p>}
          <h1 className="m-0 flex flex-wrap items-center gap-3 text-[26px] leading-[1.15] font-semibold tracking-[-0.03em] sm:text-[28px]">
            {title} {status}
          </h1>
          {intro && <div className="mt-2 max-w-[64ch] text-[14px] leading-[1.55] text-text-sub-1">{intro}</div>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  )
}

/* Overview --------------------------------------------------------------------------------------------------------- */

type Item = Record<string, Json> & { _status?: string; _featured?: boolean }
const itemKey = (p: Item, k: number) => String(p.slug ?? p.id ?? k)

function Overview() {
  const s = useAdmin()
  const projects = collection<Item[]>('projects')
  const cases = collection<Item[]>('studioCases')
  const all = [...projects, ...cases]
  const live = all.filter((p) => p._status !== 'hidden').length
  return (
    <>
      <ScreenHeader title="Overview" intro="Manage your website’s pages, projects and media. Your edits are kept as a draft and only go live when you choose Publish Changes." />
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <h2 className="m-0 text-[15px] font-semibold">Website Pages</h2>
          <p className="m-0 mt-1 text-[13px] text-text-sub-1">Open a page to edit its sections in the order visitors see them.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {PAGES.filter((p) => p.sections.length).map((p) => (
              <Link key={p.id} to={`pages/${p.id}`} className="group flex items-center justify-between gap-3 rounded-[12px] border border-fg/10 px-4 py-3 transition-colors hover:border-fg/30">
                <span className="min-w-0">
                  <span className="block text-[14px] font-medium">{p.label}</span>
                  <span className="block truncate text-[12px] text-text-sub-2">{p.sections.length} sections</span>
                </span>
                <Icon name="chevron" className="size-4 text-text-sub-2 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="m-0 text-[15px] font-semibold">Quick actions</h2>
          <div className="mt-4 grid gap-2">
            <Btn onClick={() => go('pages/home')}>Edit the homepage</Btn>
            <Btn onClick={() => go('projects/new')}>Add a project</Btn>
            <Btn onClick={() => go('media')}>Upload images or videos</Btn>
            <Btn onClick={() => window.open('/?cms-preview=1', '_blank')}>Preview the website with your changes</Btn>
          </div>
        </Card>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="m-0 text-[12px] text-text-sub-1">Projects and case studies</p>
          <p className="m-0 mt-2 text-[30px] leading-none font-semibold tracking-[-0.03em]">{all.length}</p>
          <p className="m-0 mt-2 text-[12px] text-text-sub-2">{live} on the website · {all.length - live} hidden</p>
        </Card>
        <Card>
          <p className="m-0 text-[12px] text-text-sub-1">Last published</p>
          <p className="m-0 mt-2 text-[16px] font-semibold">{fmtDate(s.status?.publishedAt)}</p>
          <p className="m-0 mt-2 text-[12px] text-text-sub-2">Draft last saved {fmtDate(s.status?.draftUpdatedAt)}</p>
        </Card>
        <Card>
          <p className="m-0 text-[12px] text-text-sub-1">Your changes</p>
          <p className="m-0 mt-2 text-[16px] font-semibold">{s.dirty ? 'Not saved yet' : 'Saved'}</p>
          <p className="m-0 mt-2 text-[12px] text-text-sub-2">{s.dirty ? 'Use Save Draft at the top to keep them.' : 'Publish to put saved changes live.'}</p>
        </Card>
      </div>
      <Card className="mt-4">
        <h2 className="m-0 text-[15px] font-semibold">Recent changes</h2>
        <ul className="m-0 mt-3 list-none space-y-2.5 p-0 text-[13px]">
          {s.activity.slice(0, 8).map((a, i) => (
            <li key={i} className="flex justify-between gap-4 border-t border-fg/[0.06] pt-2.5 first:border-0 first:pt-0">
              <span className="min-w-0 truncate">{a.what}</span>
              <span className="shrink-0 text-text-sub-2">{new Date(a.at).toLocaleTimeString(undefined, { timeStyle: 'short' })}</span>
            </li>
          ))}
          {!s.activity.length && <li className="text-text-sub-2">Nothing changed yet in this session.</li>}
        </ul>
      </Card>
    </>
  )
}

/* Website Pages ---------------------------------------------------------------------------------------------------- */

function PagesList() {
  useAdmin()
  const cases = collection<Item[]>('studioCases')
  const projects = collection<Item[]>('projects').filter((p) => typeof p.href === 'string' && (p.href as string).startsWith('/works/'))
  const status = (hidden: boolean) => (hidden ? <Badge tone="hidden">Hidden</Badge> : <Badge tone="live">On the website</Badge>)
  const row = (key: string, label: string, sub: string, to: string, thumb: string, hidden: boolean) => (
    <li key={key}>
      <Link to={to} className="group flex items-center gap-3 border-t border-fg/[0.07] px-4 py-3 transition-colors hover:bg-fg/[0.025]">
        <Thumb src={thumb} fit="cover" className="h-11 w-16 shrink-0 rounded-[8px]" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-medium">{label}</span>
          <span className="block truncate text-[12px] text-text-sub-2">{sub}</span>
        </span>
        {status(hidden)}
        <span className="hidden text-[13px] font-medium text-text-sub-1 group-hover:text-text-main sm:inline">Edit</span>
        <Icon name="chevron" className="size-4 text-text-sub-2" />
      </Link>
    </li>
  )
  return (
    <>
      <ScreenHeader title="Website Pages" intro="Every page of your website. Open one to see its sections in the order visitors see them, and edit any of them." />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {PAGES.filter((p) => p.sections.length).map((p) => {
          const hidden = pageState(p.id).status === 'hidden'
          return (
            <Link key={p.id} to={`pages/${p.id}`} className="group flex flex-col rounded-[18px] border border-fg/10 bg-card p-5 transition-colors hover:border-fg/30">
              <span className="flex items-start justify-between gap-3">
                <span className="text-[16px] font-semibold tracking-[-0.01em]">{p.label}</span>
                {status(hidden)}
              </span>
              <span className="mt-1 text-[13px] leading-[1.5] text-text-sub-1">{p.about}</span>
              <span className="mt-4 flex items-center justify-between text-[12px] text-text-sub-2">
                <span>
                  {p.path} · {sectionsOf(p).length} sections
                </span>
                <span className="flex items-center gap-1 font-medium text-text-sub-1 group-hover:text-text-main">
                  Edit page <Icon name="chevron" className="size-3.5" />
                </span>
              </span>
            </Link>
          )
        })}
      </div>
      <h2 className="mt-10 mb-1 text-[17px] font-semibold">Case studies</h2>
      <p className="m-0 mb-4 text-[13px] text-text-sub-1">Each project with its own page. Their content is also under Projects.</p>
      <Card className="overflow-hidden p-0">
        <ul className="m-0 list-none p-0 [&>li:first-child>a]:border-0">
          {PAGES.filter((p) => !p.sections.length).map((p) => row(p.id, p.label, `${p.path} · its own design`, `pages/${p.id}`, '/assets/savora/brand-hero-900.webp', pageState(p.id).status === 'hidden'))}
          {cases.map((c) => row(`c-${c.slug}`, String(c.name ?? c.slug), `/studio/${c.slug} · Aurel Studio case study`, `projects/studioCases/${c.slug}?from=pages`, firstMedia(c as Json, String(c.slug)), c._status === 'hidden'))}
          {projects.map((p) => row(`p-${p.slug}`, String(p.title), `${p.href} · ${p.discipline === 'engineering' ? 'Aurel Engineering' : 'Aurel Studio'} case study`, `projects/projects/${p.slug}?from=pages`, firstMedia(p.image as Json), p._status === 'hidden'))}
        </ul>
      </Card>
    </>
  )
}

/* A page's sections ------------------------------------------------------------------------------------------------ */

function PageOverview({ id }: { id: string }) {
  const s = useAdmin()
  const page = PAGES.find((p) => p.id === id)
  const [adding, setAdding] = useState(false)
  if (!page)
    return (
      <>
        <ScreenHeader back={{ to: 'pages', label: 'Back to Website Pages' }} title="Page not found" />
        <Empty title="This page doesn’t exist">It may have been renamed. Go back to Website Pages to choose another.</Empty>
      </>
    )
  const st = pageState(page.id)
  const list = sectionsOf(page)
  const views = pageSections(page, s.manifest)
  const save = (next: SectionEntry[], what: string) => setPage(page.id, { sections: next }, what)
  const fixedAt = (i: number) => {
    const e = list[i]
    return !!e && !e.block && !!page.sections.find((x) => x.id === e.id)?.fixed
  }
  const move = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= list.length || fixedAt(i) || fixedAt(j)) return
    const next = [...list]
    ;[next[i], next[j]] = [next[j], next[i]]
    save(next, `Moved a section on ${page.label}`)
  }
  const bespoke = !page.sections.length
  return (
    <>
      <ScreenHeader
        back={{ to: 'pages', label: 'Back to Website Pages' }}
        crumbs={[{ label: 'Website Pages', to: 'pages' }, { label: page.label }]}
        title={page.label}
        status={st.status === 'hidden' ? <Badge tone="hidden">Hidden from the website</Badge> : <Badge tone="live">On the website</Badge>}
        intro={
          <>
            {page.about} {bespoke ? 'Open a part to edit its words and images.' : 'Sections are listed in the order they appear on the page. Open one to edit it.'}
          </>
        }
        actions={
          <>
            <Btn onClick={() => window.open(`${page.path}?cms-preview=1`, '_blank')}>
              <Icon name="eye" /> Preview page
            </Btn>
            {page.canHide !== false &&
              (st.status === 'hidden' ? (
                <Btn onClick={() => setPage(page.id, { status: 'published' }, `Showed ${page.label} on the website`)}>Show page on website</Btn>
              ) : (
                <Btn
                  tone="ghost"
                  onClick={async () =>
                    (await confirmAction({ title: `Hide ${page.label}?`, body: 'Once you publish, visitors who go to this page see the homepage instead. Nothing is deleted: you can show it again at any time.', action: 'Hide page' })) &&
                    setPage(page.id, { status: 'hidden' }, `Hid ${page.label}`)
                  }
                >
                  <Icon name="eyeOff" /> Hide page
                </Btn>
              ))}
          </>
        }
      />
      <ol className="m-0 list-none space-y-2.5 p-0">
        {views.map((v, n) => {
          const pv = sectionPreview(v)
          const i = v.index
          const canMove = !bespoke && v.kind !== 'details' && !v.fixed
          return (
            <li key={v.key} className={cx('rounded-[16px] border border-fg/10 bg-card transition-colors hover:border-fg/25', !v.enabled && 'bg-card/60')}>
              <div className="flex items-stretch gap-3 p-3 sm:gap-4">
                <Link to={`pages/${page.id}/${v.key}`} className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4" title={`Edit ${v.label}`}>
                  <span className="w-6 shrink-0 text-center font-mono text-[12px] text-text-sub-2">{v.kind === 'details' ? '·' : n + 1}</span>
                  {pv.media ? (
                    <Thumb src={pv.media} fit="cover" className={cx('h-14 w-20 shrink-0 rounded-[10px] sm:h-16 sm:w-24', !v.enabled && 'opacity-50')} />
                  ) : (
                    <span className="grid h-14 w-20 shrink-0 place-items-center rounded-[10px] bg-fg/[0.04] text-text-sub-2 sm:h-16 sm:w-24">
                      <Icon name={v.kind === 'details' ? 'search' : 'pages'} className="size-5 opacity-60" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className={cx('text-[14.5px] font-semibold', !v.enabled && 'text-text-sub-1')}>{v.label}</span>
                      {v.kind === 'block' && <Badge tone="edited">Added</Badge>}
                      {v.fixed && !bespoke && v.kind !== 'details' && <span title="Part of an animation, so it can’t be moved or hidden"><Badge tone="neutral">Always in place</Badge></span>}
                      {v.kind !== 'details' && (v.enabled ? <Badge tone="live">Visible</Badge> : <Badge tone="hidden">Hidden</Badge>)}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[12.5px] leading-[1.45] text-text-sub-1">{pv.text || v.about || 'No text of its own: open it to see what can be changed.'}</span>
                  </span>
                  <span className="hidden shrink-0 items-center gap-1 self-center rounded-[10px] border border-fg/15 px-3 py-1.5 text-[13px] font-medium sm:flex">Edit</span>
                </Link>
                {canMove && (
                  <div className="flex shrink-0 flex-col justify-center gap-1 border-l border-fg/[0.08] pl-2 sm:flex-row sm:items-center">
                    <Btn size="sm" tone="ghost" title="Move up" aria-label={`Move ${v.label} up`} disabled={i === 0 || fixedAt(i - 1)} onClick={() => move(i, -1)}>
                      <Icon name="up" className="size-3.5" />
                    </Btn>
                    <Btn size="sm" tone="ghost" title="Move down" aria-label={`Move ${v.label} down`} disabled={i === list.length - 1 || fixedAt(i + 1)} onClick={() => move(i, 1)}>
                      <Icon name="down" className="size-3.5" />
                    </Btn>
                    <Btn
                      size="sm"
                      tone="ghost"
                      title={v.enabled ? 'Hide this section' : 'Show this section'}
                      aria-label={v.enabled ? `Hide ${v.label}` : `Show ${v.label}`}
                      onClick={() => save(list.map((y, k) => (k === i ? { ...y, enabled: !y.enabled } : y)), `${v.enabled ? 'Hid' : 'Showed'} ${v.label} on ${page.label}`)}
                    >
                      <Icon name={v.enabled ? 'eye' : 'eyeOff'} className="size-3.5" />
                    </Btn>
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      {!bespoke && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Btn onClick={() => setAdding(true)}>
            <Icon name="plus" /> Add a section
          </Btn>
          <span className="text-[12px] text-text-sub-2">New sections go just before the footer. Sections marked “always in place” are part of an animation and can’t be moved.</span>
        </div>
      )}
      {adding && (
        <AddSectionDialog
          onClose={() => setAdding(false)}
          onAdd={(b) => {
            const footerAt = list.findIndex((x) => x.id === 'footer')
            const entry: SectionEntry = { id: `block-${Date.now().toString(36)}`, enabled: true, block: b.make() }
            const next = footerAt >= 0 ? [...list.slice(0, footerAt), entry, ...list.slice(footerAt)] : [...list, entry]
            save(next, `Added a ${b.label} section to ${page.label}`)
            setAdding(false)
            go(`pages/${page.id}/${entry.id}`)
          }}
        />
      )}
    </>
  )
}

const BLOCKS: Array<{ type: BlockType; label: string; about: string; make: () => Block }> = [
  { type: 'richText', label: 'Text', about: 'A heading with paragraphs.', make: () => ({ type: 'richText', eyebrow: '', heading: 'A new section', body: 'Write the text here.\n\nLeave an empty line between paragraphs.' }) },
  { type: 'heading', label: 'Heading', about: 'A large heading on its own.', make: () => ({ type: 'heading', eyebrow: '', heading: 'A new heading' }) },
  { type: 'image', label: 'Image', about: 'One image with an optional caption.', make: () => ({ type: 'image', heading: '', src: '', alt: '', caption: '' }) },
  { type: 'video', label: 'Video', about: 'A video file, or a YouTube or Vimeo video.', make: () => ({ type: 'video', heading: '', src: '', caption: '' }) },
  { type: 'twoColumn', label: 'Text and media', about: 'Text beside an image or video.', make: () => ({ type: 'twoColumn', eyebrow: '', heading: 'Heading', body: 'Text', src: '', alt: '', flip: false }) },
  { type: 'fullMedia', label: 'Full-width image or video', about: 'One picture or film across the page.', make: () => ({ type: 'fullMedia', src: '', alt: '', caption: '' }) },
  { type: 'gallery', label: 'Image gallery', about: 'A grid of images.', make: () => ({ type: 'gallery', heading: 'Gallery', items: [{ src: '', alt: '', caption: '' }] }) },
  { type: 'metrics', label: 'Numbers', about: 'Key figures, like “50+ products designed”.', make: () => ({ type: 'metrics', heading: '', items: [{ figure: '10+', label: 'Label', note: '' }] }) },
  { type: 'features', label: 'Feature list', about: 'Numbered points with a title and text.', make: () => ({ type: 'features', heading: 'What we do', items: [{ title: 'Feature', text: 'Description' }] }) },
  { type: 'testimonial', label: 'Testimonial', about: 'One quote from a client.', make: () => ({ type: 'testimonial', quote: 'Quote', name: 'Name', role: 'Role, Company' }) },
  { type: 'projects', label: 'Project showcase', about: 'Cards for the projects you choose.', make: () => ({ type: 'projects', heading: 'Selected work', projects: ['savora'] }) },
  { type: 'cta', label: 'Call to action', about: 'A heading with a button.', make: () => ({ type: 'cta', heading: 'Have a problem in mind?', body: '', buttonLabel: "Let's solve it", buttonHref: '/start' }) },
]

function AddSectionDialog({ onClose, onAdd }: { onClose: () => void; onAdd: (b: (typeof BLOCKS)[number]) => void }) {
  return (
    <Modal title="Add a section" onClose={onClose} wide>
      <p className="m-0 mb-4 text-[13px] text-text-sub-1">Choose what to add. It’s placed just before the footer, and opens so you can fill it in. You can move it afterwards.</p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {BLOCKS.map((b) => (
          <button key={b.type} type="button" onClick={() => onAdd(b)} className="cursor-pointer rounded-[14px] border border-fg/10 bg-card p-4 text-left transition-colors hover:border-indigo">
            <span className="block text-[14px] font-semibold">{b.label}</span>
            <span className="mt-1 block text-[12.5px] leading-[1.45] text-text-sub-1">{b.about}</span>
          </button>
        ))}
      </div>
    </Modal>
  )
}

/* A section's editor ----------------------------------------------------------------------------------------------- */

function SectionEditor({ pageId, sectionKey }: { pageId: string; sectionKey: string }) {
  const s = useAdmin()
  const page = PAGES.find((p) => p.id === pageId)
  if (!page) return <PageOverview id={pageId} />
  const views = pageSections(page, s.manifest)
  const at = views.findIndex((v) => v.key === sectionKey)
  const back = { to: `pages/${page.id}`, label: `Back to ${page.label}` }
  if (at < 0)
    return (
      <>
        <ScreenHeader back={back} title="Section not found" />
        <Empty title="This section isn’t on the page any more" action={<Btn onClick={() => goBack(back.to)}>{back.label}</Btn>}>
          It may have been removed. Go back to the page to see its sections.
        </Empty>
      </>
    )
  const v = views[at]
  const prev = views[at - 1]
  const next = views[at + 1]
  const list = sectionsOf(page)
  const counted = views.filter((x) => x.kind !== 'details').length
  const setEnabled = (on: boolean) => setPage(page.id, { sections: list.map((y, k) => (k === v.index ? { ...y, enabled: on } : y)) }, `${on ? 'Showed' : 'Hid'} ${v.label} on ${page.label}`)
  const hasContent = v.entries.length > 0 || v.lists.length > 0 || v.kind === 'block'
  return (
    <>
      <ScreenHeader
        back={back}
        crumbs={[{ label: 'Website Pages', to: 'pages' }, { label: page.label, to: `pages/${page.id}` }, { label: v.label }]}
        eyebrow={v.kind === 'details' ? page.label : `${page.label} · Section ${at + 1} of ${counted}`}
        title={v.label}
        status={v.kind === 'details' || !page.sections.length ? undefined : v.enabled ? <Badge tone="live">Visible</Badge> : <Badge tone="hidden">Hidden</Badge>}
        intro={v.about}
        actions={
          <Btn onClick={() => window.open(`${page.path}?cms-preview=1`, '_blank')}>
            <Icon name="eye" /> Preview page
          </Btn>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-w-0 space-y-5">
          {v.kind !== 'details' && !v.fixed && (
            <Card className="py-4">
              <Toggle
                checked={v.enabled}
                onChange={setEnabled}
                label="Show this section on the page"
                hint={v.enabled ? 'Visitors see this section. Turn off to hide it without losing its content.' : 'Hidden: visitors won’t see it once you publish. Its content is kept.'}
              />
            </Card>
          )}
          {v.kind === 'block' && v.block && (
            <Card>
              <BlockEditor
                block={v.block}
                onChange={(b) => setPage(page.id, { sections: list.map((y, k) => (k === v.index ? { ...y, block: b } : y)) }, `Edited ${v.label} on ${page.label}`)}
              />
              <div className="mt-6 flex flex-wrap gap-2 border-t border-fg/10 pt-4">
                <Btn
                  onClick={() => {
                    const copy = { ...structuredClone(list[v.index]), id: `block-${Date.now().toString(36)}` }
                    setPage(page.id, { sections: [...list.slice(0, v.index + 1), copy, ...list.slice(v.index + 1)] }, `Duplicated ${v.label}`)
                    go(`pages/${page.id}/${copy.id}`)
                  }}
                >
                  <Icon name="copy" /> Duplicate section
                </Btn>
                <Btn
                  tone="danger"
                  onClick={async () => {
                    if (!(await confirmAction({ title: 'Remove this section?', body: 'The section and everything in it are removed from the page. To keep it for later, hide it instead.', action: 'Remove section', danger: true }))) return
                    setPage(page.id, { sections: list.filter((_, k) => k !== v.index) }, `Removed ${v.label} from ${page.label}`)
                    goBack(back.to)
                  }}
                >
                  <Icon name="trash" /> Remove section
                </Btn>
              </div>
            </Card>
          )}
          {v.entries.length > 0 && (
            <Card>
              <h2 className="m-0 mb-1 text-[15px] font-semibold">Words and images</h2>
              <p className="m-0 mb-4 text-[12.5px] text-text-sub-2">In the order they appear in this section.</p>
              <EntryFields entries={v.entries} details={v.kind === 'details'} />
            </Card>
          )}
          {v.lists.map((l) => (
            <SectionListCard key={l.id} list={l} />
          ))}
          {v.related.map((r) => (
            <Link key={r.to} to={r.to} className="group flex items-center justify-between gap-4 rounded-[18px] border border-fg/10 bg-card p-5 transition-colors hover:border-fg/30">
              <span>
                <span className="block text-[14px] font-semibold">Manage in {r.label}</span>
                <span className="block text-[13px] text-text-sub-1">{r.hint}</span>
              </span>
              <Icon name="chevron" className="size-4 text-text-sub-2 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
          {!hasContent && !v.related.length && (
            <Empty title="Nothing to edit in this section">This section is made of artwork and animation. Its words come from the sections around it, so there’s nothing to change here.</Empty>
          )}
          <SectionPager prev={prev && { to: `pages/${page.id}/${prev.key}`, label: prev.label }} next={next && { to: `pages/${page.id}/${next.key}`, label: next.label }} back={back} />
        </div>
        <aside className="hidden lg:block">
          <div className="sticky top-20">
            <p className="m-0 mb-2 text-[12px] font-medium text-text-sub-2">Sections on {page.label}</p>
            <ol className="m-0 list-none space-y-0.5 p-0">
              {views.map((x, k) => (
                <li key={x.key}>
                  <Link
                    to={`pages/${page.id}/${x.key}`}
                    className={cx('flex items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-[13px]', x.key === v.key ? 'bg-fg/[0.07] font-medium text-text-main' : 'text-text-sub-1 hover:bg-fg/[0.04] hover:text-text-main', !x.enabled && 'opacity-60')}
                  >
                    <span className="w-4 shrink-0 text-right font-mono text-[10.5px] text-text-sub-2">{x.kind === 'details' ? '·' : k + 1}</span>
                    <span className="truncate">{x.label}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </>
  )
}

/** Previous / back / next, at the end of a section or project part. */
function SectionPager({ prev, next, back }: { prev?: { to: string; label: string }; next?: { to: string; label: string }; back: { to: string; label: string } }) {
  return (
    <nav aria-label="Move between sections" className="grid gap-2 border-t border-fg/10 pt-5 sm:grid-cols-3">
      <div>
        {prev && (
          <Link to={prev.to} className="flex h-full flex-col rounded-[14px] border border-fg/10 px-4 py-3 transition-colors hover:border-fg/30">
            <span className="text-[11.5px] text-text-sub-2">← Previous section</span>
            <span className="truncate text-[13.5px] font-medium">{prev.label}</span>
          </Link>
        )}
      </div>
      <div className="flex items-center justify-center">
        <Btn tone="ghost" onClick={() => goBack(back.to)}>
          {back.label}
        </Btn>
      </div>
      <div>
        {next && (
          <Link to={next.to} className="flex h-full flex-col items-end rounded-[14px] border border-fg/10 px-4 py-3 text-right transition-colors hover:border-fg/30">
            <span className="text-[11.5px] text-text-sub-2">Next section →</span>
            <span className="max-w-full truncate text-[13.5px] font-medium">{next.label}</span>
          </Link>
        )}
      </div>
    </nav>
  )
}

/* Inline content fields -------------------------------------------------------------------------------------------- */

const ATTR_LABEL: Record<string, string> = {
  alt: 'Image description',
  title: 'Title',
  label: 'Label',
  placeholder: 'Placeholder text',
  caption: 'Caption',
  eyebrow: 'Small label above the heading',
  heading: 'Heading',
  subline: 'Supporting line',
  description: 'Description',
  'aria-label': 'Screen-reader label',
  copy: 'Introduction',
}
const DETAIL_LABEL: Record<string, [string, string?]> = {
  title: ['Page title', 'Shown in the browser tab and as the headline in search results. Around 50–60 characters.'],
  description: ['Page description', 'Shown under the title in search results. Around 150 characters.'],
  heading: ['Closing call to action: heading', 'The large line just above the footer.'],
  subline: ['Closing call to action: supporting line'],
}

function entryLabel(e: TextEntry, details?: boolean): [string, string?] {
  if (details && e.attr && DETAIL_LABEL[e.attr]) return DETAIL_LABEL[e.attr]
  if (e.kind === 'media') return [e.attr === 'poster' ? 'Cover image (before the video plays)' : isVideoSrc(e.text) ? 'Video' : 'Image']
  if (e.kind === 'link') return ['Goes to']
  if (e.kind === 'attr') return [ATTR_LABEL[e.attr ?? ''] ?? fieldName(e.attr ?? 'text'), e.attr === 'alt' ? 'Describes the image for people using screen readers.' : undefined]
  if (e.kind === 'prop') {
    const a = e.attr ?? 'text'
    if (/^[a-z]+$/.test(a) && a.length > 3 && /s$/.test(a) && !['class', 'status'].includes(a)) return [fieldName(singular(a))]
    return [fieldName(a)]
  }
  return ['Text']
}

function EntryRow({ e, details }: { e: TextEntry; details?: boolean }) {
  useAdmin()
  const value = textValue(e)
  const [label, hint] = entryLabel(e, details)
  const edited = isTextEdited(e)
  const reset = edited && e.kind !== 'media' && (
    <button type="button" className="ml-2 cursor-pointer text-[11.5px] font-normal text-text-sub-2 underline hover:text-text-main" onClick={() => setText(e, e.text)}>
      Undo changes
    </button>
  )
  if (e.kind === 'media' && /^#[0-9a-f]{3,8}$/i.test(e.text))
    return (
      <Field label="Colour">
        <span className="flex max-w-[280px] items-center gap-2">
          <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#ffffff'} onChange={(x) => setText(e, x.target.value)} className="h-9 w-11 shrink-0 cursor-pointer rounded-[8px] border border-fg/15 bg-card p-1" aria-label="Pick a colour" />
          <input value={value} onChange={(x) => setText(e, x.target.value)} className={cx(inputCls, 'font-mono text-[13px]')} />
        </span>
      </Field>
    )
  if (e.kind === 'media')
    return <MediaField label={label} value={value} original={e.text} want={e.attr === 'poster' || !isVideoSrc(e.text) ? 'image' : 'video'} onChange={(v) => setText(e, v)} />
  return (
    <div className="min-w-0">
      <span className="mb-1.5 flex items-center text-[12.5px] font-medium text-text-main">
        {label}
        {edited && (
          <span className="ml-2">
            <Badge tone="edited">Changed</Badge>
          </span>
        )}
        {reset}
      </span>
      {e.kind === 'link' ? <input value={value} onChange={(x) => setText(e, x.target.value)} className={inputCls} placeholder="/page, #section or https://…" aria-label={label} /> : <TextInput value={value} onChange={(v) => setText(e, v)} />}
      {(hint || e.kind === 'link') && <span className="mt-1.5 block text-[12px] text-text-sub-2">{e.kind === 'link' ? linkHint(value) : hint}</span>}
    </div>
  )
}

/** A link and the words on it, written on the same line in the page: shown together as one button. */
function ButtonRow({ text, link }: { text: TextEntry; link: TextEntry }) {
  useAdmin()
  const value = textValue(link)
  return (
    <fieldset className="m-0 grid min-w-0 gap-3 rounded-[14px] border border-fg/10 p-4 sm:grid-cols-2">
      <legend className="px-1 text-[12.5px] font-semibold">Button</legend>
      <Field label="Button text">
        <input value={textValue(text)} onChange={(x) => setText(text, x.target.value)} className={inputCls} />
      </Field>
      <Field label="Goes to" hint={linkHint(value)}>
        <input value={value} onChange={(x) => setText(link, x.target.value)} className={inputCls} placeholder="/page, #section or https://…" />
      </Field>
    </fieldset>
  )
}

const groupTitle = (g: string) => {
  if (/^(top|Page|section|header|footer|More)$/.test(g) || /^[a-z0-9]+(-[a-z0-9]+)+$/.test(g) || /Page$/.test(g)) return ''
  if (/^[A-Z][A-Z0-9_]+$/.test(g)) return fieldName(g.toLowerCase())
  if (/^[A-Z][a-z]+([A-Z][a-z]+)+$/.test(g)) return g.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/ (\w)/g, (_, c: string) => ` ${c.toLowerCase()}`)
  return g
}

/** A section's inline content, in page order: grouped as the page groups it, lists split into their items. */
function EntryFields({ entries, details }: { entries: TextEntry[]; details?: boolean }) {
  const content = entries.filter((e) => !isInterfaceEntry(e))
  const iface = entries.filter(isInterfaceEntry)
  const groups: Array<{ name: string; list: TextEntry[] }> = []
  for (const e of content) {
    const last = groups[groups.length - 1]
    if (last && last.name === `${e.file}::${e.group}`) last.list.push(e)
    else groups.push({ name: `${e.file}::${e.group}`, list: [e] })
  }
  const rows = (list: TextEntry[]) => {
    const used = new Set<string>()
    const out: ReactNode[] = []
    for (const e of list) {
      if (used.has(e.key)) continue
      // A button: its words and its link on the same line.
      const partner = list.find((x) => x !== e && !used.has(x.key) && x.line === e.line && ((e.kind === 'link') !== (x.kind === 'link')) && (x.kind === 'link' || e.kind === 'link') && x.kind !== 'media' && e.kind !== 'media')
      if (partner) {
        const [text, link] = e.kind === 'link' ? [partner, e] : [e, partner]
        used.add(text.key)
        used.add(link.key)
        out.push(<ButtonRow key={e.key} text={text} link={link} />)
        continue
      }
      used.add(e.key)
      out.push(<EntryRow key={e.key} e={e} details={details} />)
    }
    return out
  }
  /** A list written in the page (e.g. services): one block per item, an item starting where a field repeats. */
  const items = (list: TextEntry[]) => {
    const chunks: TextEntry[][] = []
    let cur: TextEntry[] = []
    const seen = new Set<string>()
    for (const e of list) {
      const id = `${e.kind}:${e.attr}`
      if (seen.has(id) && cur.length) {
        chunks.push(cur)
        cur = []
        seen.clear()
      }
      seen.add(id)
      cur.push(e)
    }
    if (cur.length) chunks.push(cur)
    if (chunks.length < 2 || chunks.every((c) => c.length === 1)) return <div className="space-y-4">{rows(list)}</div>
    return (
      <div className="space-y-3">
        {chunks.map((c, i) => (
          <details key={c[0].key} className="group rounded-[14px] border border-fg/10" open={chunks.length <= 3}>
            <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 text-[13.5px] font-medium">
              <span className="w-5 font-mono text-[11px] text-text-sub-2">{i + 1}</span>
              {c.find((e) => e.kind === 'media' && textValue(e)) && <Thumb src={textValue(c.find((e) => e.kind === 'media' && textValue(e))!)} fit="cover" className="h-9 w-12 rounded-[6px]" />}
              <span className="min-w-0 flex-1 truncate">{textValue(c.find((e) => e.kind !== 'media' && e.kind !== 'link') ?? c[0]) || 'Item'}</span>
              <span className="text-[12px] font-normal text-text-sub-2 group-open:hidden">Edit</span>
              <span className="hidden text-[12px] font-normal text-text-sub-2 group-open:inline">Close</span>
            </summary>
            <div className="space-y-4 border-t border-fg/10 p-4">{rows(c)}</div>
          </details>
        ))}
      </div>
    )
  }
  return (
    <div className="space-y-6">
      {groups.map((g) => {
        const name = g.name.split('::')[1]
        const title = groups.length > 1 ? groupTitle(name) : ''
        return (
          <div key={g.name + g.list[0].key}>
            {title && <h3 className="m-0 mb-3 text-[13px] font-semibold text-text-sub-1">{title}</h3>}
            {/^[A-Z][A-Z0-9_]+$/.test(name) ? items(g.list) : <div className="space-y-4">{rows(g.list)}</div>}
          </div>
        )
      })}
      {iface.length > 0 && (
        <details className="rounded-[14px] border border-fg/10">
          <summary className="cursor-pointer px-4 py-3 text-[13px] font-medium text-text-sub-1">Screen-reader labels ({iface.length})</summary>
          <div className="space-y-4 border-t border-fg/10 p-4">
            <p className="m-0 text-[12px] text-text-sub-2">Read aloud to people using screen readers. Visitors don’t see them.</p>
            {iface.map((e) => (
              <EntryRow key={e.key} e={e} />
            ))}
          </div>
        </details>
      )}
    </div>
  )
}

/* Lists edited within a section ------------------------------------------------------------------------------------ */

function SectionListCard({ list }: { list: SectionList }) {
  useAdmin()
  const value = collection<Json>(list.id)
  const set = (v: Json) => setCollection(list.id, v, `Updated ${list.label}`)
  return (
    <Card>
      <h2 className="m-0 text-[15px] font-semibold">{list.label}</h2>
      {list.hint && <p className="m-0 mt-1 mb-4 text-[12.5px] text-text-sub-2">{list.hint}</p>}
      {list.id === 'featured' ? (
        <SlugPicker value={value as string[]} onChange={set} options={collection<Item[]>('studioCases').map((c) => ({ slug: String(c.slug), title: String(c.name ?? c.slug), thumb: firstMedia(c as Json, String(c.slug)) }))} />
      ) : (
        <JsonField name={list.id === 'introCards' ? 'cards' : list.id} label="In this list" value={value} onChange={set} />
      )}
    </Card>
  )
}

/** Choose which projects appear, and in what order, from cards with their pictures. */
function SlugPicker({ value, onChange, options }: { value: string[]; onChange: (v: string[]) => void; options: Array<{ slug: string; title: string; thumb: string }> }) {
  const chosen = value.map((slug) => options.find((o) => o.slug === slug) ?? { slug, title: slug, thumb: '' })
  const rest = options.filter((o) => !value.includes(o.slug))
  return (
    <div className="space-y-4">
      <div>
        <p className="m-0 mb-2 text-[12.5px] font-medium">Shown, in this order</p>
        {!chosen.length && <p className="m-0 rounded-[12px] border border-dashed border-fg/15 px-4 py-4 text-center text-[12.5px] text-text-sub-2">None chosen. Add projects from the list below.</p>}
        <ol className="m-0 list-none space-y-2 p-0">
          {chosen.map((o, i) => (
            <li key={o.slug} className="flex items-center gap-3 rounded-[12px] border border-fg/10 bg-card px-2 py-1.5">
              <span className="w-5 text-center font-mono text-[11px] text-text-sub-2">{i + 1}</span>
              <Thumb src={o.thumb} fit="cover" className="h-10 w-14 rounded-[6px]" />
              <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{o.title}</span>
              <Btn size="sm" tone="ghost" title="Move up" aria-label="Move up" disabled={i === 0} onClick={() => onChange(swap(value, i, i - 1))}>
                <Icon name="up" className="size-3.5" />
              </Btn>
              <Btn size="sm" tone="ghost" title="Move down" aria-label="Move down" disabled={i === chosen.length - 1} onClick={() => onChange(swap(value, i, i + 1))}>
                <Icon name="down" className="size-3.5" />
              </Btn>
              <Btn size="sm" tone="ghost" onClick={() => onChange(value.filter((x) => x !== o.slug))}>
                Remove
              </Btn>
            </li>
          ))}
        </ol>
      </div>
      {rest.length > 0 && (
        <div>
          <p className="m-0 mb-2 text-[12.5px] font-medium">Not shown</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {rest.map((o) => (
              <button key={o.slug} type="button" onClick={() => onChange([...value, o.slug])} className="cursor-pointer overflow-hidden rounded-[12px] border border-fg/10 bg-card text-left transition-colors hover:border-indigo">
                <Thumb src={o.thumb} fit="cover" className="aspect-[4/3] w-full" />
                <span className="flex items-center justify-between gap-2 px-2.5 py-2 text-[12.5px]">
                  <span className="truncate">{o.title}</span>
                  <span className="shrink-0 text-indigo">+ Add</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const swap = <T,>(a: T[], i: number, j: number) => {
  const n = [...a]
  ;[n[i], n[j]] = [n[j], n[i]]
  return n
}

/* An added section ------------------------------------------------------------------------------------------------- */

function BlockEditor({ block, onChange }: { block: Block; onChange: (b: Block) => void }) {
  const { type, src, projects, buttonLabel, buttonHref, background, ...rest } = block as Block & Record<string, Json>
  const set = (patch: Record<string, unknown>) => onChange({ ...block, ...patch } as Block)
  const want = type === 'image' ? 'image' : type === 'video' ? 'video' : 'any'
  const options = collection<Item[]>('projects').map((p) => ({ slug: String(p.slug), title: String(p.title), thumb: firstMedia(p.image as Json) }))
  return (
    <FormContext value={{ allowEmbed: true }}>
      <div className="space-y-5">
        {'src' in block && (
          <MediaField
            label={type === 'video' ? 'Video' : type === 'image' ? 'Image' : 'Image or video'}
            value={String(src ?? '')}
            want={want}
            allowEmbed={type !== 'image'}
            restore={typeof block._removed_src === 'string' ? block._removed_src : undefined}
            onChange={(v) => set(v ? { src: v } : { src: '', _removed_src: src })}
          />
        )}
        <JsonField name="section" value={rest as Json} onChange={(v) => onChange({ ...(v as object), type, ...('src' in block ? { src } : {}), ...('projects' in block ? { projects } : {}), ...('buttonLabel' in block ? { buttonLabel, buttonHref } : {}), ...(background ? { background } : {}) } as Block)} />
        {'buttonLabel' in block && (
          <fieldset className="m-0 grid min-w-0 gap-3 rounded-[14px] border border-fg/10 p-4 sm:grid-cols-2">
            <legend className="px-1 text-[12.5px] font-semibold">Button</legend>
            <Field label="Button text" hint="Leave empty to show no button.">
              <input value={String(buttonLabel ?? '')} onChange={(e) => set({ buttonLabel: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Goes to" hint={linkHint(String(buttonHref ?? ''))}>
              <input value={String(buttonHref ?? '')} onChange={(e) => set({ buttonHref: e.target.value })} className={inputCls} placeholder="/page, #section or https://…" />
            </Field>
          </fieldset>
        )}
        {'projects' in block && (
          <div>
            <p className="m-0 mb-2 text-[12.5px] font-semibold">Projects shown</p>
            <SlugPicker value={(projects as string[]) ?? []} onChange={(v) => set({ projects: v })} options={options} />
          </div>
        )}
        <Field label="Background">
          <select value={String(background ?? '')} onChange={(e) => set({ background: e.target.value || undefined })} className={cx(inputCls, 'max-w-[260px]')}>
            <option value="">White (default)</option>
            <option value="page">Page colour</option>
            <option value="tint">Tinted</option>
          </select>
        </Field>
      </div>
    </FormContext>
  )
}

/* Projects --------------------------------------------------------------------------------------------------------- */

const PROJECT_TABS = [
  { id: 'projects', label: 'Projects', about: 'Aurel Studio and Aurel Engineering projects, used on the homepage, division pages and their own case-study pages.' },
  { id: 'studioCases', label: 'Studio case studies', about: 'Aurel Studio case studies, each with its own page.' },
  { id: 'works', label: 'Works gallery', about: 'Pieces shown in the Works archive, without a case study.' },
]

const titleOf = (p: Item) => String(p.title ?? p.name ?? (p.hero as Item)?.title ?? p.slug ?? 'Untitled').replace(/\*/g, '')
const thumbOf = (collectionId: string, p: Item) => (collectionId === 'studioCases' ? picSrc(String(p.slug), p.card as unknown as Pic) || firstMedia(p as Json, String(p.slug)) : firstMedia(p as Json))

function Projects({ parts }: { parts: string[] }) {
  useAdmin()
  const [tab, slug, part] = parts
  if (tab === 'new') return <NewProject />
  const active = PROJECT_TABS.find((t) => t.id === tab)?.id ?? 'projects'
  if (slug && part) return <ProjectPartEditor collectionId={active} slug={slug} partKey={part} />
  if (slug) return <ProjectOverview collectionId={active} slug={slug} />
  return <ProjectList active={active} />
}

function ProjectList({ active }: { active: string }) {
  const q = useQuery().get('q') ?? ''
  const items = collection<Item[]>(active)
  const featured = collection<string[]>('featured')
  const set = (next: Item[], what: string) => setCollection(active, next, what)
  const isFeat = (p: Item) => (active === 'studioCases' ? featured.includes(String(p.slug)) : p._featured !== false)
  const toggleFeat = (p: Item, i: number) => {
    if (active === 'studioCases') setCollection('featured', isFeat(p) ? featured.filter((s) => s !== p.slug) : [...featured, String(p.slug)], `${isFeat(p) ? 'Removed' : 'Added'} ${titleOf(p)} ${isFeat(p) ? 'from' : 'to'} featured work`)
    else set(items.map((x, k) => (k === i ? { ...x, _featured: !isFeat(p) } : x)), `Changed featured work`)
  }
  const shown = items.map((p, i) => ({ p, i })).filter(({ p }) => titleOf(p).toLowerCase().includes(q.toLowerCase()))
  const tabInfo = PROJECT_TABS.find((t) => t.id === active)!
  return (
    <>
      <ScreenHeader
        title="Projects"
        intro="Your work, in the order it’s listed on the website. Open one to edit it, or use the controls to reorder, hide or feature it."
        actions={
          <Btn tone="primary" onClick={() => go('projects/new')}>
            <Icon name="plus" /> New Project
          </Btn>
        }
      />
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <div role="tablist" className="flex flex-wrap gap-1 rounded-full bg-fg/[0.05] p-1">
          {PROJECT_TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={active === t.id} type="button" onClick={() => go(`projects/${t.id}`)} className={cx('cursor-pointer rounded-full px-4 py-1.5 text-[13px]', active === t.id ? 'bg-card font-medium shadow-sm' : 'text-text-sub-1 hover:text-text-main')}>
              {t.label}
            </button>
          ))}
        </div>
        <input value={q} onChange={(e) => setQuery({ q: e.target.value })} placeholder="Search by name…" className={cx(inputCls, 'max-w-[260px]')} aria-label="Search projects" />
      </div>
      <p className="m-0 mb-4 text-[13px] text-text-sub-1">{tabInfo.about}</p>
      {!items.length ? (
        <Empty title="Nothing here yet" action={active === 'projects' ? <Btn tone="primary" onClick={() => go('projects/new')}>New Project</Btn> : undefined}>
          {active === 'works' ? 'Pieces you add to the Works gallery appear here.' : 'Projects you add appear here.'}
        </Empty>
      ) : !shown.length ? (
        <Empty title={`Nothing matches “${q}”`} action={<Btn onClick={() => setQuery({ q: null })}>Clear search</Btn>} />
      ) : (
        <Card className="overflow-hidden p-0">
          <ol className="m-0 list-none p-0">
            {shown.map(({ p, i }) => (
              <li key={`${itemKey(p, i)}-${i}`} className="flex flex-wrap items-center gap-2 border-t border-fg/[0.07] px-3 py-2.5 first:border-0 sm:px-4">
                <Link to={`projects/${active}/${encodeURIComponent(itemKey(p, i))}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <Thumb src={thumbOf(active, p)} fit="cover" className="h-12 w-[72px] shrink-0 rounded-[8px]" />
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-medium hover:underline">{titleOf(p)}</span>
                    <span className="block truncate text-[12px] text-text-sub-2">
                      {active === 'studioCases' ? String(p.category ?? 'Case study') : active === 'works' ? (p.division === 'engineering' ? 'Aurel Engineering' : 'Aurel Studio') : `${p.discipline === 'engineering' ? 'Aurel Engineering' : 'Aurel Studio'} · ${String(p.type ?? '')}`}
                    </span>
                  </span>
                </Link>
                {p._status === 'hidden' ? <Badge tone="hidden">Hidden</Badge> : <Badge tone="live">On the website</Badge>}
                {active !== 'works' && (
                  <label className="flex cursor-pointer items-center gap-1.5 px-2 text-[12px] text-text-sub-1" title="Show it in the homepage’s featured work">
                    <input type="checkbox" checked={isFeat(p)} onChange={() => toggleFeat(p, i)} className="size-3.5 accent-[#010172]" /> Featured
                  </label>
                )}
                <span className="flex items-center">
                  <Btn size="sm" tone="ghost" title="Move up" aria-label={`Move ${titleOf(p)} up`} disabled={i === 0 || !!q} onClick={() => set(swap(items, i, i - 1), 'Reordered projects')}>
                    <Icon name="up" className="size-3.5" />
                  </Btn>
                  <Btn size="sm" tone="ghost" title="Move down" aria-label={`Move ${titleOf(p)} down`} disabled={i === items.length - 1 || !!q} onClick={() => set(swap(items, i, i + 1), 'Reordered projects')}>
                    <Icon name="down" className="size-3.5" />
                  </Btn>
                  <Btn
                    size="sm"
                    tone="ghost"
                    title={p._status === 'hidden' ? 'Show on the website' : 'Hide from the website'}
                    aria-label={p._status === 'hidden' ? `Show ${titleOf(p)}` : `Hide ${titleOf(p)}`}
                    onClick={() => set(items.map((x, k) => (k === i ? { ...x, _status: x._status === 'hidden' ? 'published' : 'hidden' } : x)), `${p._status === 'hidden' ? 'Showed' : 'Hid'} ${titleOf(p)}`)}
                  >
                    <Icon name={p._status === 'hidden' ? 'eyeOff' : 'eye'} className="size-3.5" />
                  </Btn>
                  <Btn
                    size="sm"
                    tone="ghost"
                    title="Duplicate"
                    aria-label={`Duplicate ${titleOf(p)}`}
                    onClick={() =>
                      set(
                        [...items.slice(0, i + 1), { ...structuredClone(p), ...(p.slug ? { slug: `${String(p.slug)}-copy` } : {}), ...(p.id ? { id: `${String(p.id)}-copy` } : {}), ...(typeof p.title === 'string' ? { title: `${p.title} (copy)` } : {}), _status: 'hidden' } as Item, ...items.slice(i + 1)],
                        `Duplicated ${titleOf(p)}`,
                      )
                    }
                  >
                    <Icon name="copy" className="size-3.5" />
                  </Btn>
                  <Btn
                    size="sm"
                    tone="ghost"
                    title="Delete"
                    aria-label={`Delete ${titleOf(p)}`}
                    onClick={async () =>
                      (await confirmAction({ title: `Delete ${titleOf(p)}?`, body: 'It’s removed from the website once you publish. To keep it for later, hide it instead.', action: 'Delete', danger: true })) && set(items.filter((_, k) => k !== i), `Deleted ${titleOf(p)}`)
                    }
                  >
                    <Icon name="trash" className="size-3.5" />
                  </Btn>
                </span>
              </li>
            ))}
          </ol>
        </Card>
      )}
      {q && <p className="mt-3 text-[12px] text-text-sub-2">Reordering is off while searching.</p>}
    </>
  )
}

/* A project as the parts of its page ------------------------------------------------------------------------------- */

type Part = { key: string; label: string; about?: string; base: Array<string | number>; keys?: string[] }

const getAt = (v: unknown, path: Array<string | number>) => path.reduce<unknown>((o, k) => (o == null ? o : (o as Record<string | number, unknown>)[k]), v)
function setAt(v: unknown, path: Array<string | number>, value: unknown): unknown {
  if (!path.length) return value
  const [k, ...rest] = path
  const copy = Array.isArray(v) ? [...v] : { ...((v as object) ?? {}) }
  ;(copy as Record<string | number, unknown>)[k] = setAt((v as Record<string | number, unknown>)?.[k], rest, value)
  return copy
}

const ENGINEERING_ORDER = ['hero', 'client', 'location', 'designedBy', 'services', 'scope', 'objectives', 'requirements', 'challenge', 'approach', 'designs', 'board', 'comparison', 'documentation', 'systems', 'outcome', 'delivered', 'unpublished', 'preview', 'labels']

/** The parts of a project, in the order its page shows them, then its other details. */
function projectParts(collectionId: string, p: Item): Part[] {
  if (collectionId === 'studioCases') {
    const sections = (p.sections as Item[]) ?? []
    return [
      { key: 'hero', label: 'Hero', about: 'The title, introduction, key facts and main images at the top of the page.', base: [], keys: ['hero', 'attribution'] },
      ...sections.map((s, i) => ({ key: `section-${i + 1}`, label: String(s.label || fieldName(String(s.kind))), about: `A ${fieldName(String(s.kind)).toLowerCase()} section.`, base: ['sections', i] })),
      { key: 'closing', label: 'Closing', about: 'The closing words before the other projects.', base: [], keys: ['closing'] },
      { key: 'card', label: 'Listing card', about: 'How this case study appears in project lists and the homepage.', base: [], keys: ['name', 'category', 'card'] },
      { key: 'search', label: 'Search and sharing', about: 'The title and description in search results and link previews.', base: [], keys: ['meta'] },
      { key: 'colours', label: 'Colours', about: 'The project’s colours, used across its page.', base: [], keys: ['theme'] },
    ]
  }
  if (collectionId === 'works') return [{ key: 'details', label: 'Details', base: [] }]
  const out: Part[] = [
    { key: 'basics', label: 'Basics', about: 'The name, kind of work and summary shown wherever the project is listed.', base: [], keys: ['title', 'discipline', 'type', 'categories', 'summary'] },
    { key: 'image', label: 'Card image', about: 'The picture shown on project cards.', base: [], keys: ['image'] },
    { key: 'film', label: 'Film', about: 'The project film, played in the homepage’s featured work. Leave empty to show the card image instead.', base: [], keys: ['video'] },
  ]
  const eng = p.engineering as Item | undefined
  if (eng) {
    const keys = Object.keys(eng).filter((k) => !k.startsWith('_')).sort((a, b) => (ENGINEERING_ORDER.indexOf(a) + 1 || 99) - (ENGINEERING_ORDER.indexOf(b) + 1 || 99))
    const simple = keys.filter((k) => ['client', 'location', 'designedBy', 'services'].includes(k))
    if (simple.length) out.push({ key: 'eng-about', label: 'About the project', about: 'Client, location and services.', base: ['engineering'], keys: simple })
    for (const k of keys.filter((x) => !simple.includes(x))) out.push({ key: `eng-${k}`, label: fieldName(k), base: ['engineering'], keys: [k] })
  } else {
    out.push({ key: 'story', label: 'The story', about: 'The problem, what was delivered and the outcome.', base: [], keys: ['problem', 'deliverables', 'outcome'] })
    out.push({ key: 'case-study', label: 'Case-study page', about: 'The overview, brief, approach, process and figures on the project’s own page.', base: [], keys: ['study'] })
  }
  return out
}

function partValue(p: Item, part: Part): Json {
  const base = getAt(p, part.base) as Item | undefined
  if (!part.keys) return (base ?? {}) as Json
  const out: Record<string, Json> = {}
  for (const k of part.keys) if (base && base[k] !== undefined) out[k] = base[k]
  // Optional parts with nothing yet: offer an empty shape to fill in.
  if (part.key === 'film' && !out.video) out.video = { src: '', poster: '' }
  if (part.key === 'story') for (const k of ['problem', 'outcome']) if (out[k] === undefined) out[k] = ''
  if (part.key === 'basics' && out.summary === undefined) out.summary = ''
  return out
}

function writePart(p: Item, part: Part, v: Json): Item {
  if (!part.keys) return setAt(p, part.base, v) as Item
  let next: unknown = p
  for (const k of part.keys) {
    const nv = (v as Record<string, Json>)[k]
    if (nv === undefined) continue
    // An empty film is no film.
    if (part.key === 'film' && k === 'video' && !(nv as Item)?.src && !(nv as Item)?.poster) {
      const base = { ...((getAt(next, part.base) as object) ?? {}) } as Record<string, unknown>
      delete base.video
      next = setAt(next, part.base, base)
      continue
    }
    next = setAt(next, [...part.base, k], nv)
  }
  return next as Item
}

function useProject(collectionId: string, slug: string) {
  const items = collection<Item[]>(collectionId)
  const i = items.findIndex((p, k) => itemKey(p, k) === slug)
  return { items, i, p: items[i] }
}

function projectBack(collectionId: string) {
  const from = new URLSearchParams(window.location.search).get('from')
  return from === 'pages' ? { to: 'pages', label: 'Back to Website Pages', crumb: { label: 'Website Pages', to: 'pages' } } : { to: `projects/${collectionId}`, label: 'Back to Projects', crumb: { label: 'Projects', to: `projects/${collectionId}` } }
}

function ProjectOverview({ collectionId, slug }: { collectionId: string; slug: string }) {
  useAdmin()
  const { items, i, p } = useProject(collectionId, slug)
  const back = projectBack(collectionId)
  const from = useQuery().get('from')
  if (!p)
    return (
      <>
        <ScreenHeader back={back} title="Project not found" />
        <Empty title="This project doesn’t exist any more">It may have been deleted or renamed.</Empty>
      </>
    )
  const href = collectionId === 'studioCases' ? `/studio/${p.slug}` : collectionId === 'works' ? '/works' : String(p.href ?? '')
  const parts = projectParts(collectionId, p)
  const setItem = (next: Item, what: string) => setCollection(collectionId, items.map((x, k) => (k === i ? next : x)), what)
  const qs = from ? `?from=${from}` : ''
  const slugCtx = collectionId === 'studioCases' ? String(p.slug) : undefined
  return (
    <>
      <ScreenHeader
        back={back}
        crumbs={[back.crumb, { label: titleOf(p) }]}
        title={titleOf(p)}
        status={p._status === 'hidden' ? <Badge tone="hidden">Hidden</Badge> : <Badge tone="live">On the website</Badge>}
        intro={collectionId === 'works' ? 'A piece in the Works gallery.' : <>Its page is at {href}. Parts are listed in the order they appear on the page.</>}
        actions={
          <>
            {href && (
              <Btn onClick={() => window.open(`${href}?cms-preview=1`, '_blank')}>
                <Icon name="eye" /> Preview
              </Btn>
            )}
            <Btn tone="ghost" onClick={() => setItem({ ...p, _status: p._status === 'hidden' ? 'published' : 'hidden' }, `${p._status === 'hidden' ? 'Showed' : 'Hid'} ${titleOf(p)}`)}>
              <Icon name={p._status === 'hidden' ? 'eye' : 'eyeOff'} />
              {p._status === 'hidden' ? 'Show on website' : 'Hide from website'}
            </Btn>
          </>
        }
      />
      {parts.length === 1 ? (
        <Card>
          <FormContext value={{ slug: slugCtx }}>
            <JsonField name="item" value={p as Json} onChange={(v) => setItem(v as Item, `Edited ${titleOf(p)}`)} />
          </FormContext>
        </Card>
      ) : (
        <ol className="m-0 list-none space-y-2.5 p-0">
          {parts.map((part, n) => {
            const value = partValue(p, part)
            const thumb = firstMedia(value, slugCtx)
            const text = summary(part.keys ? ((value as Record<string, Json>)[part.keys[0]] ?? value) : value)
            const extra = collectionId === 'studioCases' ? n >= parts.length - 3 : false
            return (
              <li key={part.key}>
                {extra && n === parts.length - 3 && <p className="m-0 mt-6 mb-2 text-[12px] font-medium text-text-sub-2">Other details</p>}
                <Link to={`projects/${collectionId}/${encodeURIComponent(slug)}/${part.key}${qs}`} className="group flex items-center gap-3 rounded-[16px] border border-fg/10 bg-card p-3 transition-colors hover:border-fg/25 sm:gap-4">
                  <span className="w-6 shrink-0 text-center font-mono text-[12px] text-text-sub-2">{extra ? '·' : n + 1}</span>
                  {thumb ? (
                    <Thumb src={thumb} fit="cover" className="h-14 w-20 shrink-0 rounded-[10px] sm:h-16 sm:w-24" />
                  ) : (
                    <span className="grid h-14 w-20 shrink-0 place-items-center rounded-[10px] bg-fg/[0.04] text-text-sub-2 sm:h-16 sm:w-24">
                      <Icon name="pages" className="size-5 opacity-60" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-semibold">{part.label}</span>
                    <span className="mt-0.5 line-clamp-2 block text-[12.5px] leading-[1.45] text-text-sub-1">{text && text !== 'Item' ? text : part.about}</span>
                  </span>
                  <span className="hidden shrink-0 rounded-[10px] border border-fg/15 px-3 py-1.5 text-[13px] font-medium sm:block">Edit</span>
                </Link>
              </li>
            )
          })}
        </ol>
      )}
    </>
  )
}

function ProjectPartEditor({ collectionId, slug, partKey }: { collectionId: string; slug: string; partKey: string }) {
  useAdmin()
  const { items, i, p } = useProject(collectionId, slug)
  const from = useQuery().get('from')
  const qs = from ? `?from=${from}` : ''
  const overview = `projects/${collectionId}/${encodeURIComponent(slug)}${qs}`
  if (!p) return <ProjectOverview collectionId={collectionId} slug={slug} />
  const parts = projectParts(collectionId, p)
  const at = parts.findIndex((x) => x.key === partKey)
  const back = { to: overview, label: `Back to ${titleOf(p)}` }
  if (at < 0)
    return (
      <>
        <ScreenHeader back={back} title="Not found" />
        <Empty title="This part isn’t on the page any more" />
      </>
    )
  const part = parts[at]
  const pb = projectBack(collectionId)
  const prev = parts[at - 1]
  const next = parts[at + 1]
  const slugCtx = collectionId === 'studioCases' ? String(p.slug) : undefined
  return (
    <>
      <ScreenHeader back={back} crumbs={[pb.crumb, { label: titleOf(p), to: overview }, { label: part.label }]} eyebrow={`${titleOf(p)} · Part ${at + 1} of ${parts.length}`} title={part.label} intro={part.about} />
      <div className="space-y-5">
        <Card>
          <FormContext value={{ slug: slugCtx, allowEmbed: part.key.startsWith('section-') || part.key === 'film' }}>
            <JsonField name={part.key} value={partValue(p, part)} onChange={(v) => setCollection(collectionId, items.map((x, k) => (k === i ? writePart(x, part, v) : x)), `Edited ${part.label} of ${titleOf(p)}`)} />
          </FormContext>
        </Card>
        <SectionPager
          prev={prev && { to: `projects/${collectionId}/${encodeURIComponent(slug)}/${prev.key}${qs}`, label: prev.label }}
          next={next && { to: `projects/${collectionId}/${encodeURIComponent(slug)}/${next.key}${qs}`, label: next.label }}
          back={back}
        />
      </div>
    </>
  )
}

function NewProject() {
  const [kind, setKind] = useState<'studio' | 'engineering'>('studio')
  const [title, setTitle] = useState('')
  const create = () => {
    const name = title.trim()
    if (!name) return toast('Give the project a name.', 'error')
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const projects = collection<Item[]>('projects')
    if (projects.some((p) => p.slug === slug)) return toast('A project with that name already exists.', 'error')
    const template = seedOf<Item[]>('projects').find((p) => p.discipline === kind && !p.engineering) ?? seedOf<Item[]>('projects')[0]
    const blank = (v: Json): Json => (typeof v === 'string' ? '' : Array.isArray(v) ? [] : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)])) : v)
    const item = { ...(blank(template as Json) as Item), slug, title: name, discipline: kind, categories: [], href: `/works/${slug}`, _status: 'hidden' } as Item
    delete (item as Record<string, unknown>).engineering
    setCollection('projects', [...projects, item], `Added project ${name}`)
    go(`projects/projects/${slug}`)
  }
  return (
    <>
      <ScreenHeader back={{ to: 'projects', label: 'Back to Projects' }} title="New Project" intro="Give it a name to start. It stays hidden from the website until you choose to show it, so you can fill it in first." />
      <Card className="max-w-[520px] space-y-4">
        <Field label="Project name">
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} autoFocus onKeyDown={(e) => e.key === 'Enter' && create()} />
        </Field>
        <Field label="Division">
          <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} className={inputCls}>
            <option value="studio">Aurel Studio</option>
            <option value="engineering">Aurel Engineering</option>
          </select>
        </Field>
        <Btn tone="primary" onClick={create}>
          Create Project
        </Btn>
      </Card>
    </>
  )
}

/* Media ------------------------------------------------------------------------------------------------------------ */

/** Every media value the content uses, for "in use" checks across the whole library at once. */
function useUsedIndex() {
  const s = useAdmin()
  return useMemo(() => {
    const values = new Set(s.manifest.map((e) => textValue(e)))
    const json = JSON.stringify(Object.fromEntries(['projects', 'studioCases', 'works', 'introCards', 'testimonials', 'explorations', 'site', 'metrics'].map((id) => [id, collection(id)])))
    const cases = collection<Item[]>('studioCases')
    return (path: string) => {
      if (values.has(path) || json.includes(JSON.stringify(path))) return true
      const m = path.match(/^\/assets\/studio\/([^/]+)\/(.+)-\d+\.webp$/)
      return !!m && cases.some((c) => c.slug === m[1] && JSON.stringify(c).includes(JSON.stringify({ name: m[2] }).slice(1, -1)))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.doc, s.manifest])
}

function MediaLibrary() {
  const query = useQuery()
  const q = query.get('q') ?? ''
  const type = (query.get('type') ?? 'all') as 'all' | 'image' | 'video' | 'uploads' | 'unused'
  const { list, reload } = useMediaList()
  const used = useUsedIndex()
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const shown = (list ?? []).filter(
    (m) =>
      (type === 'all' || (type === 'uploads' ? m.path.startsWith('/uploads/') : type === 'unused' ? !used(m.path) : (type === 'video') === m.type.startsWith('video'))) &&
      m.path.toLowerCase().includes(q.toLowerCase()),
  )
  const [limit, setLimit] = useState(120)
  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    await uploadFiles(files)
    await reload()
    setQuery({ type: 'uploads', q: null })
  }
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={(e) => e.currentTarget === e.target && setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        void upload(e.dataTransfer.files)
      }}
      className={cx('rounded-[20px] transition-colors', over && 'bg-indigo/5 outline-2 outline-dashed outline-indigo')}
    >
      <ScreenHeader
        title="Media Library"
        intro="Every image and video on the website, and everything you’ve uploaded. Open one to see where it’s used, replace it everywhere, or delete it. You can also drop files anywhere on this screen to upload them."
        actions={
          <>
            <input ref={input} type="file" multiple accept={ACCEPT} className="hidden" onChange={(e) => void upload(e.target.files)} />
            <Btn tone="primary" onClick={() => input.current?.click()}>
              <Icon name="upload" /> Upload Files
            </Btn>
          </>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQuery({ q: e.target.value })} placeholder="Search by file name…" className={cx(inputCls, 'max-w-[300px]')} aria-label="Search media" />
        <select value={type} onChange={(e) => setQuery({ type: e.target.value === 'all' ? null : e.target.value })} className={cx(inputCls, '!w-auto')} aria-label="Show">
          <option value="all">All files</option>
          <option value="image">Images</option>
          <option value="video">Videos</option>
          <option value="uploads">Your uploads</option>
          <option value="unused">Not used anywhere</option>
        </select>
        <span className="text-[12px] text-text-sub-2">{list ? `${shown.length} of ${list.length}` : 'Loading…'}</span>
      </div>
      {list && !shown.length ? (
        <Empty title={q || type !== 'all' ? 'Nothing matches' : 'The library is empty'} action={q || type !== 'all' ? <Btn onClick={() => setQuery({ q: null, type: null })}>Show everything</Btn> : undefined}>
          {q || type !== 'all' ? 'Try another search or filter.' : 'Upload images or videos to use them on your website.'}
        </Empty>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {shown.slice(0, limit).map((m) => (
            <Link key={m.path} to={`media/file?path=${encodeURIComponent(m.path)}`} className="group overflow-hidden rounded-[12px] border border-fg/10 bg-card text-left transition-colors hover:border-fg/35">
              <Thumb src={m.path} className="aspect-[4/3] w-full" />
              <span className="block px-2.5 py-2">
                <span className="block truncate text-[12px] font-medium text-text-main">{mediaName(m.path)}</span>
                <span className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-text-sub-2">
                  <span>
                    {m.type.startsWith('video') ? 'Video' : 'Image'} · {fmtSize(m.size)}
                  </span>
                  {used(m.path) ? <span className="text-[#05800c] dark:text-[#38e04a]">In use</span> : <span>Not used</span>}
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
      {shown.length > limit && (
        <div className="mt-5 flex justify-center">
          <Btn onClick={() => setLimit((l) => l + 120)}>Show more ({shown.length - limit} left)</Btn>
        </div>
      )}
    </div>
  )
}

function MediaDetails() {
  const s = useAdmin()
  const path = useQuery().get('path') ?? ''
  const { list, reload } = useMediaList()
  const file: MediaFile | undefined = list?.find((m) => m.path === path)
  const [dims, setDims] = useState('')
  const [zoom, setZoom] = useState(false)
  const [replacing, setReplacing] = useState(false)
  const back = { to: 'media', label: 'Back to Media Library' }
  const places = useMemo(() => {
    if (!path) return [] as Place[]
    const u = usagesOf(path)
    const out: Place[] = [...u.entries.map((e) => placeOfEntry(e, s.manifest)), ...u.items.map((x) => placeOfItem(x.collection, x.index, x.item))]
    return out.filter((p, i) => out.findIndex((x) => x.label === p.label) === i)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, s.doc, s.manifest])
  if (!list)
    return (
      <>
        <ScreenHeader back={back} title="Loading…" />
      </>
    )
  if (!file)
    return (
      <>
        <ScreenHeader back={back} title="File not found" />
        <Empty title="This file isn’t in the library any more">It may have been renamed or deleted.</Empty>
      </>
    )
  const upload = path.startsWith('/uploads/')
  const kind = mediaKindOf(path)
  const remove = async () => {
    if (!(await confirmAction({ title: 'Remove from every section?', body: `This file is taken out of the ${places.length} place${places.length === 1 ? '' : 's'} that use${places.length === 1 ? 's' : ''} it, leaving those spots empty. The file stays in the library. Each spot can be restored from its section.`, action: 'Remove from sections', danger: true })))
      return
    removeMediaEverywhere(path)
    toast('Removed from every section. Publish to update the website.')
  }
  const del = async () => {
    const ok = await confirmAction({
      title: 'Delete this file from the library?',
      danger: true,
      action: places.length ? 'Remove everywhere and delete' : 'Delete file',
      body: places.length ? (
        <>
          <p className="m-0">This file is used in {places.length} place{places.length === 1 ? '' : 's'}:</p>
          <ul className="my-2 pl-5">
            {places.slice(0, 6).map((p) => (
              <li key={p.label}>{p.label}</li>
            ))}
          </ul>
          <p className="m-0">Deleting it removes it from those places too, leaving them empty. The file is deleted permanently and can’t be restored.</p>
        </>
      ) : (
        'The file is deleted permanently and can’t be restored. It isn’t used anywhere on the website.'
      ),
    })
    if (!ok) return
    try {
      if (places.length) {
        removeMediaEverywhere(path)
        await saveDraft()
      }
      await api.remove(path)
      toast('File deleted.')
      await reload()
      goBack('media')
    } catch (e) {
      toast((e as Error).message, 'error')
    }
  }
  const rename = async () => {
    const current = path.split('/').pop() ?? ''
    const to = await askText({ title: 'Rename file', label: 'New file name', value: current, action: 'Rename', hint: 'Keep the same ending (for example .jpg). Places using it are updated.' })
    if (!to || to === current) return
    try {
      const r = await api.rename(path, to)
      if (places.length) replaceMediaEverywhere(path, r.path)
      toast('Renamed.')
      go(`media/file?path=${encodeURIComponent(r.path)}`)
      await reload()
    } catch (e) {
      toast((e as Error).message, 'error')
    }
  }
  return (
    <>
      <ScreenHeader back={back} crumbs={[{ label: 'Media Library', to: 'media' }, { label: mediaName(path) }]} title={mediaName(path)} status={places.length ? <Badge tone="live">In use</Badge> : <Badge tone="hidden">Not used</Badge>} />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,1fr)]">
        <div>
          <button type="button" onClick={() => setZoom(true)} title="Preview larger" className="block w-full cursor-zoom-in overflow-hidden rounded-[16px] border border-fg/10 bg-[repeating-conic-gradient(#0000_0_25%,#8881_0_50%)] bg-[length:20px_20px]">
            {kind === 'video' ? (
              <video src={path} controls muted playsInline className="max-h-[60vh] w-full bg-black" onLoadedMetadata={(e) => setDims(`${e.currentTarget.videoWidth} × ${e.currentTarget.videoHeight} · ${fmtDuration(e.currentTarget.duration)}`)} />
            ) : (
              <img src={path} alt="" className="mx-auto max-h-[60vh] max-w-full object-contain" onLoad={(e) => setDims(`${e.currentTarget.naturalWidth} × ${e.currentTarget.naturalHeight} pixels`)} />
            )}
          </button>
          <Btn tone="ghost" size="sm" className="mt-2" onClick={() => setZoom(true)}>
            Preview larger
          </Btn>
        </div>
        <div className="space-y-4">
          <Card>
            <dl className="m-0 grid grid-cols-[110px_1fr] gap-x-3 gap-y-2.5 text-[13px]">
              <dt className="text-text-sub-2">File name</dt>
              <dd className="m-0 break-all">{path.split('/').pop()}</dd>
              <dt className="text-text-sub-2">Type</dt>
              <dd className="m-0">{KIND_LABEL[kind]}</dd>
              <dt className="text-text-sub-2">{kind === 'video' ? 'Size & length' : 'Dimensions'}</dt>
              <dd className="m-0">{dims || '…'}</dd>
              <dt className="text-text-sub-2">File size</dt>
              <dd className="m-0">{fmtSize(file.size)}</dd>
              <dt className="text-text-sub-2">Added</dt>
              <dd className="m-0">{upload ? `Uploaded ${fmtDate(file.modified)}` : 'Part of the original website'}</dd>
            </dl>
          </Card>
          <Card>
            <h2 className="m-0 text-[14px] font-semibold">Where it’s used</h2>
            {places.length ? (
              <ul className="m-0 mt-3 list-none space-y-1.5 p-0">
                {places.map((p) => (
                  <li key={p.label}>
                    <Link to={p.to} className="flex items-center justify-between gap-3 rounded-[8px] px-2 py-1.5 text-[13px] hover:bg-fg/[0.04]">
                      <span>{p.label}</span>
                      <Icon name="chevron" className="size-3.5 text-text-sub-2" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="m-0 mt-2 text-[13px] text-text-sub-2">Not used by any page, project or setting.</p>
            )}
          </Card>
          <Card className="space-y-3">
            <h2 className="m-0 text-[14px] font-semibold">Actions</h2>
            <div className="flex flex-wrap gap-2">
              <Btn onClick={() => setReplacing(true)} disabled={!places.length} title={places.length ? undefined : 'Not used anywhere, so there’s nothing to replace'}>
                Replace everywhere…
              </Btn>
              <Btn tone="ghost" onClick={() => void remove()} disabled={!places.length}>
                Remove from all sections
              </Btn>
              {upload && (
                <>
                  <Btn tone="ghost" onClick={() => void rename()}>
                    Rename
                  </Btn>
                  <Btn tone="danger" onClick={() => void del()}>
                    <Icon name="trash" /> Delete from library
                  </Btn>
                </>
              )}
            </div>
            <p className="m-0 text-[12px] leading-[1.5] text-text-sub-2">
              {upload
                ? '“Remove from all sections” keeps the file in the library. “Delete from library” removes the file itself, for good.'
                : 'This is one of the website’s original files, so it can’t be renamed or deleted. You can replace it everywhere with another file, or remove it from the sections that use it.'}
            </p>
          </Card>
        </div>
      </div>
      {replacing && (
        <AddMediaDialog
          title="Replace everywhere"
          value={path}
          want={kind === 'video' ? 'video' : 'image'}
          onClose={() => setReplacing(false)}
          onPick={async (to) => {
            if (to === path) return setReplacing(false)
            setReplacing(false)
            if (!(await confirmAction({ title: 'Replace everywhere?', body: `Every place using this file (${places.length}) will use the new one instead. This file is kept in the library.`, action: 'Replace' }))) return
            replaceMediaEverywhere(path, to)
            toast('Replaced everywhere. Publish to update the website.')
          }}
        />
      )}
      {zoom && <MediaPreview src={path} onClose={() => setZoom(false)} />}
    </>
  )
}

/* Testimonials, navigation, SEO and settings ----------------------------------------------------------------------- */

function TestimonialsView() {
  useAdmin()
  return (
    <>
      <ScreenHeader title="Testimonials" intro="The client quotes in the homepage’s testimonials, in the order they’re shown. Open one to edit it." actions={<Btn onClick={() => go('pages/home/testimonials')}>See the homepage section</Btn>} />
      <Card>
        <JsonField name="testimonials" label="Testimonials" value={collection<Json>('testimonials')} onChange={(v) => setCollection('testimonials', v, 'Updated testimonials')} />
      </Card>
    </>
  )
}

type Site = { company: string; email: string; seo: Json; header: Json; footer: Json }
const site = () => collection<Site>('site')
const setSite = (patch: Partial<Site>, what: string) => setCollection('site', { ...site(), ...patch }, what)

function NavigationView() {
  const st = useAdmin()
  const s = site()
  const shared = st.manifest.filter((e) => SHARED_FILES.includes(e.file))
  return (
    <>
      <ScreenHeader title="Navigation & Footer" intro="The menu at the top of every page, and the footer at the bottom. Turn off “Show on the website” to hide a link without deleting it." />
      <div className="space-y-4">
        <Card>
          <h2 className="m-0 mb-1 text-[15px] font-semibold">Header</h2>
          <p className="m-0 mb-4 text-[12.5px] text-text-sub-2">The menu links and the button at the top right.</p>
          <JsonField name="header" value={s.header} onChange={(v) => setSite({ header: v }, 'Edited the header')} />
        </Card>
        <Card>
          <h2 className="m-0 mb-1 text-[15px] font-semibold">Footer</h2>
          <p className="m-0 mb-4 text-[12.5px] text-text-sub-2">The closing message, links, social profiles and legal links.</p>
          <JsonField name="footer" value={s.footer} onChange={(v) => setSite({ footer: v }, 'Edited the footer')} />
        </Card>
        {shared.length > 0 && (
          <Card>
            <h2 className="m-0 mb-1 text-[15px] font-semibold">Other header and footer words</h2>
            <p className="m-0 mb-4 text-[12.5px] text-text-sub-2">Smaller pieces of text in the header and footer.</p>
            <EntryFields entries={shared} />
          </Card>
        )}
      </div>
    </>
  )
}

function SeoView() {
  const st = useAdmin()
  const s = site()
  const seo = (s.seo ?? {}) as Record<string, string>
  const meta = st.manifest.filter((e) => e.kind === 'attr' && (e.attr === 'title' || e.attr === 'description') && /src\/(pages|components\/studio)\//.test(e.file) && !e.section)
  const byPage = PAGES.map((p) => ({ page: p, list: meta.filter((e) => p.files.includes(e.file)) })).filter((x) => x.list.length)
  return (
    <>
      <ScreenHeader title="SEO Settings" intro="How your pages appear in search results, browser tabs and link previews." />
      <div className="space-y-4">
        <Card className="space-y-4">
          <div>
            <h2 className="m-0 text-[15px] font-semibold">Default</h2>
            <p className="m-0 mt-1 text-[12.5px] text-text-sub-2">Used by the homepage, and by any page without its own.</p>
          </div>
          <Field label="Website title" hint="Shown in the browser tab and as the headline in search results. Around 50–60 characters.">
            <TextInput value={seo.title ?? ''} onChange={(v) => setSite({ seo: { ...seo, title: v } }, 'Edited the default title')} />
          </Field>
          <Field label="Website description" hint={`Shown under the title in search results. Around 150 characters (now ${(seo.description ?? '').length}).`}>
            <TextInput value={seo.description ?? ''} multiline onChange={(v) => setSite({ seo: { ...seo, description: v } }, 'Edited the default description')} />
          </Field>
        </Card>
        {byPage.map(({ page, list }) => (
          <Card key={page.id}>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="m-0 text-[15px] font-semibold">{page.label}</h2>
              <Link to={`pages/${page.id}`} className="text-[12.5px] text-text-sub-1 underline hover:text-text-main">
                Edit the page
              </Link>
            </div>
            <div className="space-y-4">
              {list.map((e) => (
                <EntryRow key={e.key} e={e} details />
              ))}
            </div>
          </Card>
        ))}
        <p className="text-[12.5px] text-text-sub-2">
          Case studies take their title and description from the project: open it in <Link to="projects" className="underline">Projects</Link> and choose “Search and sharing” or “Basics”.
        </p>
      </div>
    </>
  )
}

function SettingsView() {
  const st = useAdmin()
  const s = site()
  const templates = st.manifest.filter((e) => TEMPLATE_FILES.includes(e.file))
  const names: Record<string, string> = {
    'src/components/studio/StudioCaseStudy.tsx': 'Aurel Studio case studies',
    'src/pages/CaseStudyPage.tsx': 'Project case studies',
    'src/pages/EngineeringCaseStudy.tsx': 'Aurel Engineering case studies',
    'src/components/CaseStudyKit.tsx': 'Shared case-study parts',
    'src/components/PageKit.tsx': 'Shared page parts',
  }
  return (
    <>
      <ScreenHeader title="Site Settings" intro="Your company’s details, used across the website." />
      <Card className="max-w-[640px] space-y-4">
        <Field label="Company name">
          <TextInput value={s.company} onChange={(v) => setSite({ company: v }, 'Edited the company name')} />
        </Field>
        <Field label="Contact email" hint="Used by every “Let’s solve it” button and in the footer.">
          <TextInput value={s.email} onChange={(v) => setSite({ email: v }, 'Edited the contact email')} />
        </Field>
        <p className="m-0 text-[12px] text-text-sub-2">
          Social profiles are in <Link to="navigation" className="underline">Navigation &amp; Footer</Link>. The logo and browser icon are part of the website’s design and aren’t changed here.
        </p>
      </Card>
      <h2 className="mt-10 mb-1 text-[17px] font-semibold">Wording used on every case study</h2>
      <p className="m-0 mb-4 text-[13px] text-text-sub-1">Labels that every case study shares, such as “Case study” and “Next project”.</p>
      <div className="space-y-4">
        {TEMPLATE_FILES.map((f) => {
          const list = templates.filter((e) => e.file === f)
          if (!list.length) return null
          return (
            <details key={f} className="rounded-[18px] border border-fg/10 bg-card">
              <summary className="cursor-pointer px-5 py-4 text-[14px] font-semibold">
                {names[f] ?? f} <span className="font-normal text-text-sub-2">· {list.length}</span>
              </summary>
              <div className="border-t border-fg/10 p-5">
                <EntryFields entries={list} />
              </div>
            </details>
          )
        })}
      </div>
    </>
  )
}
