import { lazy, Suspense, useRef, useState } from 'react'
import { embedOf, isExternal, isVideoSrc } from '../cms/media'
import { panelName, type GalleryPanel } from '../content/gallery'
import { ScreenHeader } from './AdminApp'
import { api } from './api'
import { records, type Rec } from './portfolioData'
import { Link, setQuery, useQuery } from './router'
import { collection, saveDraft, setCollection, useAdmin } from './store'
import { AddMediaDialog, Badge, Btn, Card, Field, Icon, KIND_LABEL, MediaField, Thumb, confirmAction, cx, fmtDuration, inputCls, mediaKindOf, mediaName, toast, useStorageInfo } from './ui'

/*
  Project Videos (/admin/videos): every project video in one place, in two tabs.

    Project films      (default)       each project's films and where each one plays: its Film (the Film field, played in
                                       Featured Work and in the case study's film section), a case-study film section's
                                       own video, and any homepage gallery slot showing the project. Editing opens the
                                       project's own editor, where the film lives.
    Homepage gallery   (?tab=gallery)  the six project slots of the homepage gallery (sections/PortfolioGallery.tsx,
                                       content/gallery.ts). Each slot is edited on its own screen (/admin/videos/<1–6>)
                                       and saved on its own: its name, its video (uploaded or linked), its poster, and a
                                       preview of how it plays.

  /admin/home-videos (the former "Homepage Project Videos" screen) still opens the same screens.
*/

const Player = lazy(() => import('../components/ProjectVideoPlayer'))

type Slot = GalleryPanel & { _removed_src?: string; _removed_preview?: GalleryPanel['preview'] }

const COLLECTION = 'portfolioPanels'
const slots = () => collection<Slot[]>(COLLECTION)
const projectTitle = (slug?: string) => (slug ? records().find((r) => r.slug === slug)?.title : undefined)
const nameOf = (s: Slot, i: number) => panelName(s, i, projectTitle(s.project))

/** Writes one slot, leaving the other five exactly as they are. `undefined` fields are dropped. */
function writeSlot(i: number, next: Slot, what: string) {
  const o = { ...next } as Record<string, unknown>
  for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k]
  setCollection(
    COLLECTION,
    slots().map((s, k) => (k === i ? (o as Slot) : s)),
    what,
  )
}

function videoStatus(s: Slot): { tone: 'live' | 'neutral' | 'hidden'; label: string } {
  if (!s.src) return s._removed_src ? { tone: 'hidden', label: 'Video removed' } : { tone: 'hidden', label: 'No video' }
  const kind = mediaKindOf(s.src)
  if (kind === 'youtube' || kind === 'vimeo') return { tone: 'neutral', label: KIND_LABEL[kind] }
  return { tone: 'live', label: isExternal(s.src) ? 'Linked video' : 'Video' }
}

/** The slot as the homepage shows it: its poster, then its silent looping preview, its number and its name. */
/** `still`: show only the poster where there is one (lists, so six videos don't all play at once). */
function SlotPreview({ slot, index, videoRef, still: stillOnly = false, className = '' }: { slot: Slot; index: number; videoRef?: React.Ref<HTMLVideoElement>; still?: boolean; className?: string }) {
  const embed = embedOf(slot.src)
  const still = slot.poster || embed?.thumb || ''
  const direct = !!slot.src && !embed && isVideoSrc(slot.src) && !(stillOnly && still)
  const previewSrc = slot.preview?.mp4 || slot.src
  return (
    <figure className={cx('m-0', className)}>
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[6px] bg-[#000a2e]">
        {still && <img src={still} alt="" className="absolute inset-0 size-full object-cover" />}
        {direct && (
          <video
            key={previewSrc}
            ref={videoRef}
            src={previewSrc}
            crossOrigin={isExternal(previewSrc) ? 'anonymous' : undefined}
            muted
            loop
            autoPlay
            playsInline
            preload="metadata"
            className="absolute inset-0 size-full object-cover"
          />
        )}
        {(embed || !slot.src) && (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/85">
            <svg aria-hidden viewBox="0 0 56 56" className="size-10">
              <circle cx="28" cy="28" r="27" fill="none" stroke="currentColor" strokeOpacity="0.35" />
              <path d="M24 20.5v15l12-7.5z" fill="currentColor" />
            </svg>
            {!slot.src && <span className="text-[10px] font-medium tracking-[0.24em] text-white/45 uppercase">{still ? 'Poster only' : 'Video coming soon'}</span>}
          </span>
        )}
        <span aria-hidden className="pointer-events-none absolute inset-[6%] border border-white/12" />
        <span aria-hidden className="absolute top-[6%] left-[6%] translate-x-2 translate-y-2 font-mono text-[10px] text-white/45">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <figcaption className="mt-2 truncate text-[13px] text-text-sub-1">{nameOf(slot, index)}</figcaption>
    </figure>
  )
}

/* The six slots ---------------------------------------------------------------------------------------------------- */

function SlotList() {
  useAdmin()
  const list = slots()
  return (
    <>
      <p className="m-0 mb-4 max-w-[70ch] text-[13px] leading-[1.5] text-text-sub-1">
        The six project videos that drift across the homepage under the hero. Each one plays silently and loops as a preview; visitors click it to watch with sound. Open a project to rename it, change its video or poster,
        and save it. Saved changes go live when you <strong className="font-medium text-text-main">Publish</strong>.
      </p>
      <ol className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((s, i) => {
          const st = videoStatus(s)
          return (
            <li key={i}>
              <Link to={`videos/${i + 1}`} className="block rounded-[18px] border edge-10 bg-card p-3 transition-colors hover:edge-25">
                <SlotPreview slot={s} index={i} still />
                <span className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-text-sub-2">Project {i + 1}</span>
                  <Badge tone={st.tone}>{st.label}</Badge>
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </>
  )
}

/* One slot --------------------------------------------------------------------------------------------------------- */

function SlotEditor({ index }: { index: number }) {
  const s = useAdmin()
  const slot = slots()[index]
  // How the slot was when opened (or last saved): "Undo changes" returns to it.
  const [saved, setSaved] = useState(() => JSON.stringify(slot))
  const [adding, setAdding] = useState<null | 'upload' | 'link' | 'library'>(null)
  const [watching, setWatching] = useState(false)
  const [busy, setBusy] = useState('')
  const [meta, setMeta] = useState('')
  const preview = useRef<HTMLVideoElement>(null)
  const storage = useStorageInfo()
  if (!slot) return <ScreenHeader back={{ to: 'videos?tab=gallery', label: 'Back to Project Videos' }} title="Project not found" />

  const n = index + 1
  const changed = JSON.stringify(slot) !== saved
  const set = (patch: Partial<Slot>, what: string) => writeSlot(index, { ...slot, ...patch }, what)
  const embed = embedOf(slot.src)
  const direct = !!slot.src && !embed && isVideoSrc(slot.src)
  const st = videoStatus(slot)

  // A new video brings none of the old one's lighter preview encodings; the removed one is kept for Restore.
  const chooseVideo = (src: string) => {
    set({ src, preview: undefined, _removed_src: undefined, _removed_preview: undefined }, `Changed the video of Project ${n}`)
    setMeta('')
    if (slot.poster) toast('Video changed. The poster is still the previous one: change it below if it no longer matches.')
  }
  const remove = async () => {
    if (!(await confirmAction({ title: `Remove the video of Project ${n}?`, body: 'The homepage then shows this project’s poster (or the “Video coming soon” placeholder). You can restore the video later.', action: 'Remove video', danger: true }))) return
    set({ src: '', preview: undefined, _removed_src: slot.src, _removed_preview: slot.preview }, `Removed the video of Project ${n}`)
  }
  const restore = () => set({ src: slot._removed_src ?? '', preview: slot._removed_preview, _removed_src: undefined, _removed_preview: undefined }, `Restored the video of Project ${n}`)
  const save = async () => {
    setBusy('save')
    try {
      await saveDraft()
      setSaved(JSON.stringify(slots()[index]))
      toast(`Project ${n} saved. Publish to put it on the live website.`)
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy('')
    }
  }
  const undo = () => {
    writeSlot(index, JSON.parse(saved) as Slot, `Undid the changes to Project ${n}`)
    toast(`Project ${n} is back to how it was.`)
  }

  // The frame showing in the preview, saved as the poster (needs the video on this site, or one that allows it).
  const captureFrame = async () => {
    const v = preview.current
    if (!v || !v.videoWidth) return toast('The video hasn’t loaded yet. Try again in a moment.', 'error')
    setBusy('frame')
    try {
      const scale = Math.min(1, 1280 / v.videoWidth)
      const c = document.createElement('canvas')
      c.width = Math.round(v.videoWidth * scale)
      c.height = Math.round(v.videoHeight * scale)
      c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height)
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.84))
      if (!blob) throw new Error('empty')
      const up = await api.uploadWithProgress(new File([blob], `project-${n}-poster.jpg`, { type: 'image/jpeg' }), () => undefined)
      set({ poster: up.path }, `Changed the poster of Project ${n}`)
      toast('Poster set from the video.')
    } catch (e) {
      const msg = (e as Error).message
      toast(msg && msg !== 'empty' && !/tainted|insecure/i.test(msg) ? msg : 'This video is hosted on another website that doesn’t allow taking a frame from it. Upload a poster image instead.', 'error')
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="space-y-5">
      <ScreenHeader
        back={{ to: 'videos?tab=gallery', label: 'Back to Project Videos' }}
        crumbs={[{ label: 'Project Videos', to: 'videos' }, { label: 'Homepage gallery', to: 'videos?tab=gallery' }, { label: `Project ${n}` }]}
        eyebrow={`Project Videos · Homepage gallery · Project ${n} of 6`}
        title={nameOf(slot, index)}
        status={changed ? <Badge tone="draft">Unsaved changes</Badge> : <Badge tone={st.tone}>{st.label}</Badge>}
        actions={
          <>
            <Btn tone="ghost" disabled={!changed || !!busy} onClick={undo}>
              Undo changes
            </Btn>
            <Btn tone="primary" disabled={(!changed && !s.dirty) || !!busy} onClick={save}>
              {busy === 'save' ? 'Saving…' : 'Save changes'}
            </Btn>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="space-y-5">
          <Card>
            <h2 className="m-0 text-[15px] font-semibold">1 · Name</h2>
            <div className="mt-4 space-y-4">
              <Field label="Project display name" hint={`Shown under the video on the homepage and at the top of the player. Leave empty for “Project ${n}”.`}>
                <input value={slot.title ?? ''} placeholder={`Project ${n}`} onChange={(e) => set({ title: e.target.value || undefined }, `Renamed Project ${n}`)} className={inputCls} />
              </Field>
              <Field label="Linked case study (optional)" hint="Adds a “View project” link in the player.">
                <select value={slot.project ?? ''} onChange={(e) => set({ project: e.target.value || undefined }, `Changed the linked project of Project ${n}`)} className={inputCls}>
                  <option value="">None</option>
                  {records().map((r) => (
                    <option key={r.slug} value={r.slug}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </Card>

          <Card>
            <h2 className="m-0 text-[15px] font-semibold">2 · Video</h2>
            {slot.src ? (
              <div className="mt-3 space-y-3">
                <div>
                  <p className="m-0 truncate text-[13px] font-medium" title={slot.src}>
                    {mediaName(slot.src)}
                  </p>
                  <p className="m-0 mt-0.5 text-[12px] text-text-sub-2">
                    {KIND_LABEL[mediaKindOf(slot.src)]}
                    {meta && ` · ${meta}`}
                    {isExternal(slot.src) && !embed && ' · linked from another website'}
                    {slot.preview?.mp4 && ' · with light previews for the homepage'}
                  </p>
                  {direct && <video src={slot.src} preload="metadata" muted className="hidden" onLoadedMetadata={(e) => setMeta(`${e.currentTarget.videoWidth} × ${e.currentTarget.videoHeight} · ${fmtDuration(e.currentTarget.duration)}`)} />}
                </div>
                {embed && (
                  <p className="m-0 rounded-[10px] shade-5 px-3 py-2 text-[12px] leading-[1.5] text-text-sub-1">
                    {embed.provider === 'youtube' ? 'YouTube' : 'Vimeo'} can’t play silently on a loop inside the drifting row the way a video file does, so the homepage shows this project’s poster
                    {embed.thumb ? ' (or YouTube’s thumbnail)' : ''} with a play symbol, and the video plays in {embed.provider === 'youtube' ? 'YouTube' : 'Vimeo'}’s own player when a visitor opens it. For a moving preview, upload the video file instead.
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <Btn size="sm" onClick={() => setAdding('upload')}>
                    <Icon name="upload" className="size-3.5" />
                    Replace with upload
                  </Btn>
                  <Btn size="sm" onClick={() => setAdding('link')}>
                    <Icon name="link" className="size-3.5" />
                    Replace with link
                  </Btn>
                  <Btn size="sm" tone="ghost" onClick={remove}>
                    <Icon name="trash" className="size-3.5" />
                    Remove video
                  </Btn>
                </div>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <p className="m-0 text-[12.5px] leading-[1.5] text-text-sub-1">No video. The homepage shows {slot.poster ? 'the poster' : 'the “Video coming soon” placeholder'} in this spot.</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <button type="button" onClick={() => setAdding('upload')} className="flex cursor-pointer items-center gap-3 rounded-[14px] border edge-15 p-4 text-left transition-colors hover:border-indigo">
                    <Icon name="upload" className="size-5 text-indigo" />
                    <span>
                      <span className="block text-[14px] font-medium">Upload Video</span>
                      <span className="block text-[12px] text-text-sub-2">MP4 or WebM from your computer</span>
                    </span>
                  </button>
                  <button type="button" onClick={() => setAdding('link')} className="flex cursor-pointer items-center gap-3 rounded-[14px] border edge-15 p-4 text-left transition-colors hover:border-indigo">
                    <Icon name="link" className="size-5 text-indigo" />
                    <span>
                      <span className="block text-[14px] font-medium">Add Video Link</span>
                      <span className="block text-[12px] text-text-sub-2">YouTube, Vimeo, or a link to an MP4</span>
                    </span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {slot._removed_src && (
                    <Btn size="sm" onClick={restore} title={mediaName(slot._removed_src)}>
                      <Icon name="restore" className="size-3.5" />
                      Restore removed video
                    </Btn>
                  )}
                  <Btn size="sm" tone="ghost" onClick={() => setAdding('library')}>
                    <Icon name="grid" className="size-3.5" />
                    Choose from the Media Library
                  </Btn>
                </div>
              </div>
            )}
            {storage && !storage.persistent && (!slot.src || slot.src.startsWith('/uploads/')) && <p className="m-0 mt-3 text-[11.5px] leading-[1.5] text-text-sub-2">{storage.note}</p>}
          </Card>

          <Card>
            <h2 className="m-0 text-[15px] font-semibold">3 · Poster</h2>
            <p className="m-0 mt-1 mb-3 text-[12.5px] leading-[1.5] text-text-sub-2">The still shown while the video loads, and instead of it for visitors who prefer reduced motion or save data.</p>
            <MediaField value={slot.poster ?? ''} want="image" onChange={(v) => set({ poster: v || undefined }, `Changed the poster of Project ${n}`)} />
            {direct && (
              <Btn size="sm" className="mt-3" disabled={!!busy} onClick={captureFrame}>
                <Icon name="image" className="size-3.5" />
                {busy === 'frame' ? 'Saving the frame…' : 'Use the frame showing in the preview'}
              </Btn>
            )}
          </Card>
        </div>

        <Card className="self-start lg:sticky lg:top-20">
          <h2 className="m-0 text-[15px] font-semibold">4 · Preview</h2>
          <p className="m-0 mt-1 mb-4 text-[12.5px] text-text-sub-2">As it plays on the homepage: silent and looping.</p>
          <SlotPreview slot={slot} index={index} videoRef={preview} />
          <div className="mt-4 flex flex-wrap gap-2">
            <Btn tone="primary" disabled={!slot.src} onClick={() => setWatching(true)}>
              <Icon name="video" className="size-4" />
              Open the player
            </Btn>
            <a href="/#work-gallery" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-2 text-[13px] text-text-sub-1 underline hover:text-text-main">
              See the homepage
            </a>
          </div>
          <p className="m-0 mt-3 text-[11.5px] text-text-sub-2">The player is what visitors see when they click the video: with sound, play/pause, volume and seeking.</p>
        </Card>
      </div>

      {adding && (
        <AddMediaDialog
          title={`${slot.src ? 'Replace' : 'Add'} the video of Project ${n}`}
          value={slot.src}
          want="video"
          allowEmbed
          tab={adding}
          onClose={() => setAdding(null)}
          onPick={(src) => {
            chooseVideo(src)
            setAdding(null)
          }}
        />
      )}
      {watching && slot.src && (
        <Suspense fallback={null}>
          <Player src={slot.src} poster={slot.poster} title={nameOf(slot, index)} onClose={() => setWatching(false)} />
        </Suspense>
      )}
    </div>
  )
}

/* Project films ---------------------------------------------------------------------------------------------------- */

const DIVISIONS = [
  { id: 'studio', label: 'Aurel Studio' },
  { id: 'engineering', label: 'Aurel Engineering' },
] as const

const isGif = (src: string) => /\.gif(\?|#|$)/i.test(src)
const kindLabel = (src: string) => (isGif(src) ? 'GIF' : KIND_LABEL[mediaKindOf(src)])

type Use = { what: string; where: string[]; src?: string; edit: { to: string; label: string } }

/** A project's videos and where each one plays on the website (as its case study and the homepage decide). */
function usesOf(r: Rec, gallery: Slot[]): Use[] {
  const base = `projects/edit/${encodeURIComponent(r.slug)}`
  const live = !r.hidden
  // A case-study film section's own video (Studio template), or an Engineering study's own film: these play instead
  // of the project's Film in the case study.
  const own = [
    ...(r.study?.sections ?? []).flatMap((s) => (s.kind === 'video' && s.video?.src ? [s.video.src] : [])),
    ...(r.project.engineering?.film?.src ? [r.project.engineering.film.src] : []),
  ]
  // Every template has a film section now: the Studio template, Savora's own design and the Engineering studies.
  const filmWhere = [...(r.featured && live ? ['Homepage Featured Work'] : []), ...(r.caseStudy && live && !own.length ? ['Case study film section'] : [])]
  const uses: Use[] = [
    {
      what: 'Film',
      src: r.film?.src,
      where: r.film ? (filmWhere.length ? filmWhere : ['Not shown anywhere yet']) : [],
      edit: { to: `${base}/media`, label: r.film ? 'Edit film' : 'Add film' },
    },
    ...own.map((src) => ({
      what: 'Case-study film (its own video)',
      src,
      where: [r.caseStudy && live ? 'Case study film section' : 'Not shown (case study not published)'],
      edit: { to: `${base}/case-study`, label: 'Edit in case study' },
    })),
  ]
  gallery.forEach((s, i) => {
    if (s.project === r.slug)
      uses.push({ what: `Homepage gallery · Project ${i + 1}`, src: s.src || undefined, where: [s.src ? 'Homepage gallery' : 'Homepage gallery (poster only)'], edit: { to: `videos/${i + 1}`, label: 'Edit video' } })
  })
  return uses
}

function ProjectFilms() {
  useAdmin()
  const all = records()
  const gallery = slots()
  return (
    <div className="space-y-4">
      <p className="m-0 max-w-[70ch] text-[13px] leading-[1.5] text-text-sub-1">
        Every project’s videos and where each one plays. A project’s <strong className="font-medium text-text-main">Film</strong> is optional: it plays in the homepage’s Featured Work and in the case study’s film section. A
        project without one shows its cover in Featured Work and has no film section in its case study. Removing a film never deletes the file; it stays in the Media Library.
      </p>
      <div className="grid gap-4 xl:grid-cols-2">
        {DIVISIONS.map((d) => {
          const list = all.filter((r) => r.division === d.id)
          return (
            <Card key={d.id} className="min-w-0">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="m-0 text-[15px] font-semibold">{d.label}</h2>
                <span className="font-mono text-[11px] text-text-sub-2">
                  {list.filter((r) => r.film).length} of {list.length} with a film
                </span>
              </div>
              <ul className="m-0 list-none space-y-2 p-0">
                {list.map((r) => (
                  <li key={r.slug} className="rounded-[12px] border edge-10 bg-card px-3 py-2.5">
                    <div className="flex items-center gap-3">
                      <Thumb src={r.film?.poster || r.project.image.src} fit="cover" className="h-10 w-16 shrink-0 rounded-[6px]" />
                      <span className="min-w-0 flex-1">
                        <Link to={`projects/edit/${encodeURIComponent(r.slug)}`} className="block truncate text-[13.5px] font-medium hover:underline">
                          {r.title}
                        </Link>
                        <span className="block truncate text-[11.5px] text-text-sub-2">{r.hidden ? 'Hidden from the website' : !r.caseStudy ? 'No published case study' : 'Published'}</span>
                      </span>
                    </div>
                    <ul className="m-0 mt-2 list-none space-y-1.5 p-0">
                      {usesOf(r, gallery).map((u) => (
                        <li key={u.what + u.edit.to} className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t edge-10 pt-1.5 text-[12px]">
                          <span className="font-medium text-text-main">{u.what}</span>
                          {u.src ? <Badge tone="live">{kindLabel(u.src)}</Badge> : <Badge tone="hidden">{u.what === 'Film' ? 'No film' : 'No video'}</Badge>}
                          <span className="min-w-0 flex-1 text-text-sub-2">{u.where.length ? `Plays in: ${u.where.join(', ')}` : 'Optional. Nothing is shown in its place.'}</span>
                          <Link to={u.edit.to} className="shrink-0 font-medium text-indigo underline">
                            {u.edit.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

const TABS = [
  { id: 'films', label: 'Project films' },
  { id: 'gallery', label: 'Homepage gallery' },
] as const

/** /admin/videos (?tab=gallery) and /admin/videos/<1–6>; the former /admin/home-videos addresses still lead here. */
export function ProjectVideos({ parts, legacy = false }: { parts: string[]; legacy?: boolean }) {
  useAdmin()
  const query = useQuery()
  const n = Number(parts[0])
  if (parts[0] && Number.isInteger(n) && n >= 1 && n <= slots().length) return <SlotEditor key={n} index={n - 1} />
  // The old Homepage Project Videos address opens the homepage gallery.
  const tab = query.get('tab') === 'gallery' || (legacy && !query.get('tab')) ? 'gallery' : 'films'
  return (
    <>
      <ScreenHeader title="Project Videos" intro="Every project video, in one place: each project’s film and where it plays, and the six videos of the homepage gallery." />
      <div className="mb-4 flex">
        <div role="tablist" className="flex max-w-full flex-wrap gap-1 rounded-[18px] shade-5 p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              type="button"
              onClick={() => setQuery({ tab: t.id === 'films' ? null : t.id })}
              className={cx('cursor-pointer rounded-full px-3.5 py-1.5 text-[13px]', tab === t.id ? 'bg-card font-medium shadow-sm' : 'text-text-sub-1 hover:text-text-main')}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      {tab === 'gallery' ? <SlotList /> : <ProjectFilms />}
    </>
  )
}

/** For the homepage's gallery section in Website Pages: where the six videos are managed. */
export function ProjectVideosSummary() {
  useAdmin()
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {slots().map((s, i) => (
          <Link key={i} to={`videos/${i + 1}`} className="block">
            <SlotPreview slot={s} index={i} still className="pointer-events-none [&_figcaption]:text-[11px]" />
          </Link>
        ))}
      </div>
      <Link to="videos?tab=gallery" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-indigo underline">
        Manage in Project Videos →
      </Link>
    </div>
  )
}
