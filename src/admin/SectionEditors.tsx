import { useEffect, useRef, useState } from 'react'
import { BrandLogo } from '../sections/Explorations'
import { showsLogo, type Exploration } from '../content/explorations'
import type { GreetingSettings, SoundSettings } from '../content/sound'
import type { FilmVersion, StudioFilm } from '../content/studioFilm'
import type { Testimonial } from '../content/testimonials'
import { collection, seedOf, setCollection, useAdmin } from './store'
import { api } from './api'
import { Badge, Btn, Field, Icon, MediaField, TextInput, Toggle, confirmAction, cx, inputCls, toast, useStorageInfo } from './ui'

/*
  Editors for homepage lists that need more than the generic form: the Independent Explorations brands (name, logo, and
  which of the two is shown) and the testimonials (draft or published, and whether each is a sample). The homepage project videos have their own screens (ProjectVideosAdmin.tsx).
  The Studio page's "What we do" film (its desktop and mobile versions) is edited here too.
*/

const swap = <T,>(a: T[], i: number, j: number) => {
  const n = [...a]
  ;[n[i], n[j]] = [n[j], n[i]]
  return n
}

/* Independent explorations ----------------------------------------------------------------------------------------- */

type Entry = Exploration & { _removed_logo?: Exploration['logo'] }

function measure(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image()
    const done = (w: number, h: number) => resolve({ width: w || 300, height: h || 100 })
    img.onload = () => done(img.naturalWidth, img.naturalHeight)
    img.onerror = () => done(0, 0)
    img.src = src
  })
}

const wordmarkPreview = 'flex items-center gap-3 text-[26px] leading-none font-semibold tracking-[-0.035em] whitespace-nowrap'

/** One brand as the marquee shows it, on the section's light and dark backgrounds. */
function BrandPreview({ e }: { e: Entry }) {
  const content = !e.display && e.logo?.src ? (
    <>
      <BrandLogo e={{ ...e, logoColour: e.logoColour ?? 'text' }} decorative />
      {e.brand}
    </>
  ) : showsLogo(e) ? (
    <BrandLogo e={e} />
  ) : (
    e.brand || <span className="text-[13px] font-normal">No name</span>
  )
  return (
    <div className="grid grid-cols-2 overflow-hidden rounded-[12px] border edge-10">
      {[
        { bg: '#e4e4f4', fg: '#000010', label: 'Light' },
        { bg: '#0d1431', fg: '#f0f0f0', label: 'Dark' },
      ].map((t) => (
        <div key={t.label} className="relative grid min-h-[92px] place-items-center px-3 pt-5 pb-4" style={{ background: t.bg }}>
          <span className="absolute top-1.5 left-2 font-mono text-[9.5px] tracking-[0.14em] uppercase" style={{ color: `color-mix(in srgb, ${t.fg} 55%, transparent)` }}>
            {t.label}
          </span>
          <span className={wordmarkPreview} style={{ color: `color-mix(in srgb, ${t.fg} 40%, transparent)` }}>
            {content}
          </span>
        </div>
      ))}
    </div>
  )
}

/** Each brand: its name, its logo, and whether the marquee shows the logo or the name. */
export function ExplorationsEditor() {
  useAdmin()
  const list = collection<Entry[]>('explorations')
  const [open, setOpen] = useState<number | null>(null)
  const save = (next: Entry[], what: string) => setCollection('explorations', next, what)
  const set = (i: number, patch: Partial<Entry>, what: string) =>
    save(
      list.map((x, k) => {
        if (k !== i) return x
        const o = { ...x, ...patch } as Record<string, unknown>
        for (const key of Object.keys(o)) if (o[key] === undefined) delete o[key]
        return o as Entry
      }),
      what,
    )
  return (
    <div className="space-y-3">
      <p className="m-0 text-[12.5px] leading-[1.5] text-text-sub-1">
        The brands in the scrolling row. Each shows its <strong className="font-medium text-text-main">name</strong> or its <strong className="font-medium text-text-main">logo</strong>. A logo keeps its own proportions and is never cropped; by default it is
        drawn in the row’s text colour, so it reads in light and dark mode. Without a logo, the name is shown.
      </p>
      <ol className="m-0 list-none space-y-2 p-0">
        {list.map((e, i) => {
          const isOpen = open === i
          const mode = e.display ?? (e.logo?.src ? 'both' : 'name')
          return (
            <li key={i} className="rounded-[14px] border edge-10 bg-card">
              <div className="flex flex-wrap items-center gap-2 px-3 py-2">
                <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="flex min-w-0 flex-1 cursor-pointer flex-col items-start text-left">
                  <span className="max-w-full truncate text-[13.5px] font-medium">{e.brand || 'Untitled brand'}</span>
                  <span className="text-[11.5px] text-text-sub-2">{showsLogo(e) ? 'Shows its logo' : mode === 'both' ? 'Shows its logo and name' : e.display === 'logo' ? 'Logo chosen, none added: shows its name' : 'Shows its name'}</span>
                </button>
                <Btn size="sm" tone="ghost" aria-label={`Move ${e.brand} up`} title="Move up" disabled={i === 0} onClick={() => save(swap(list, i, i - 1), 'Reordered explorations')}>
                  <Icon name="up" className="size-3.5" />
                </Btn>
                <Btn size="sm" tone="ghost" aria-label={`Move ${e.brand} down`} title="Move down" disabled={i === list.length - 1} onClick={() => save(swap(list, i, i + 1), 'Reordered explorations')}>
                  <Icon name="down" className="size-3.5" />
                </Btn>
                <Btn
                  size="sm"
                  tone="ghost"
                  aria-label={`Remove ${e.brand}`}
                  title="Remove brand"
                  onClick={async () =>
                    (await confirmAction({ title: `Remove ${e.brand || 'this brand'}?`, body: 'It leaves the row once you publish.', action: 'Remove', danger: true })) &&
                    save(
                      list.filter((_, k) => k !== i),
                      `Removed ${e.brand}`,
                    )
                  }
                >
                  <Icon name="trash" className="size-3.5" />
                </Btn>
                <Btn size="sm" onClick={() => setOpen(isOpen ? null : i)}>
                  {isOpen ? 'Done' : 'Edit'}
                </Btn>
              </div>
              {isOpen && (
                <div className="grid gap-4 border-t edge-10 p-3 sm:p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
                  <div className="min-w-0 space-y-4">
                    <Field label="Brand name" hint="Always kept: shown when there’s no logo, and read out by screen readers for the logo.">
                      <input value={e.brand} onChange={(ev) => set(i, { brand: ev.target.value }, `Renamed ${e.brand}`)} className={inputCls} />
                    </Field>
                    <MediaField
                      label="Brand logo"
                      value={e.logo?.src ?? ''}
                      want="image"
                      restore={e._removed_logo?.src}
                      onChange={async (v) => {
                        if (!v) return set(i, { logo: undefined, _removed_logo: e.logo }, `Removed the logo of ${e.brand}`)
                        if (v === e._removed_logo?.src) return set(i, { logo: e._removed_logo, _removed_logo: undefined }, `Restored the logo of ${e.brand}`)
                        const size = await measure(v)
                        set(i, { logo: { src: v, ...size }, _removed_logo: undefined, display: e.display ?? 'logo' }, `Changed the logo of ${e.brand}`)
                      }}
                    />
                    <p className="m-0 -mt-2 text-[11.5px] leading-[1.45] text-text-sub-2">SVG or a PNG with a transparent background work best. JPG and WebP work too, but their background shows unless the logo is drawn in the text colour.</p>
                    <fieldset className="m-0 min-w-0 border-0 p-0">
                      <legend className="mb-2 text-[12.5px] font-medium">Display</legend>
                      <div className="flex flex-wrap gap-2">
                        {(
                          [
                            ['logo', 'Use brand logo'],
                            ['name', 'Use brand name'],
                          ] as const
                        ).map(([v, label]) => (
                          <label key={v} className={cx('flex cursor-pointer items-center gap-2 rounded-[10px] border px-3 py-2 text-[13px]', (e.display ?? 'name') === v ? 'border-indigo bg-indigo/5 font-medium' : 'edge-15')}>
                            <input type="radio" name={`display-${i}`} checked={(e.display ?? 'name') === v} onChange={() => set(i, { display: v }, `${e.brand}: ${label.toLowerCase()}`)} className="accent-[#010172]" />
                            {label}
                          </label>
                        ))}
                      </div>
                      {e.display === 'logo' && !e.logo?.src && <p className="m-0 mt-2 text-[12px] text-[#a86400] dark:text-[#ffb547]">No logo yet, so the name is shown until you add one.</p>}
                      {!e.display && e.logo?.src && <p className="m-0 mt-2 text-[12px] text-text-sub-2">Currently shows the logo beside the name, as before. Choose one to show only that.</p>}
                    </fieldset>
                    {e.logo?.src && (
                      <Field label="Logo colour">
                        <select value={e.logoColour ?? 'text'} onChange={(ev) => set(i, { logoColour: ev.target.value === 'original' ? 'original' : undefined }, `Changed the logo colour of ${e.brand}`)} className={inputCls}>
                          <option value="text">Match the text colour (single-colour logos; reads in light and dark mode)</option>
                          <option value="original">Keep the logo’s own colours</option>
                        </select>
                      </Field>
                    )}
                    <Field label="Case-study link (optional)" hint="Leave empty until the concept’s case study exists.">
                      <input value={e.href ?? ''} onChange={(ev) => set(i, { href: ev.target.value || undefined }, `Changed the link of ${e.brand}`)} placeholder="/studio/…" className={inputCls} />
                    </Field>
                  </div>
                  <div className="min-w-0">
                    <p className="m-0 mb-2 text-[12.5px] font-medium">Live preview</p>
                    <BrandPreview e={e} />
                    <p className="m-0 mt-2 text-[11.5px] text-text-sub-2">As it sits in the row at rest; it brightens on hover.</p>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <Btn
        size="sm"
        onClick={() => {
          save([...list, { brand: 'New brand' }], 'Added a brand')
          setOpen(list.length)
          toast('Brand added at the end of the row.')
        }}
      >
        <Icon name="plus" className="size-3.5" /> Add brand
      </Btn>
    </div>
  )
}

/* Testimonials ----------------------------------------------------------------------------------------------------- */

type Quote = Testimonial & { _status?: string; _removed_image?: string }

/** Each testimonial: portrait, name, role, company and quote; draft or published; and whether it is a sample. */
export function TestimonialsEditor() {
  useAdmin()
  const list = collection<Quote[]>('testimonials')
  const [open, setOpen] = useState<number | null>(null)
  const save = (next: Quote[], what: string) => setCollection('testimonials', next, what)
  const set = (i: number, patch: Partial<Quote>, what: string) =>
    save(
      list.map((x, k) => {
        if (k !== i) return x
        const o = { ...x, ...patch } as Record<string, unknown>
        for (const key of Object.keys(o)) if (o[key] === undefined) delete o[key]
        return o as Quote
      }),
      what,
    )
  const samples = list.filter((t) => t.sample).length
  const label = (t: Quote) => t.name || 'Unnamed testimonial'
  return (
    <div className="space-y-3">
      <p className="m-0 text-[12.5px] leading-[1.5] text-text-sub-1">
        The quotes in the carousel, in order. A <strong className="font-medium text-text-main">draft</strong> stays off the website. A <strong className="font-medium text-text-main">sample</strong> is a placeholder written for
        layout, not a client’s words, and the site labels it “Sample”. Switch Sample off only for a quote the client has given and agreed to publish.
      </p>
      {samples > 0 && (
        <p className="m-0 rounded-[12px] bg-[#E08A00]/10 px-3 py-2 text-[12.5px] leading-[1.5] text-[#a86400] dark:text-[#ffb547]">
          {samples === list.length ? 'All' : samples} of these testimonials {samples === 1 ? 'is a sample' : 'are samples'}: fictional people and quotes, labelled as samples on the website. Replace them with verified client
          testimonials.
        </p>
      )}
      <ol className="m-0 list-none space-y-2 p-0">
        {list.map((t, i) => {
          const isOpen = open === i
          const draft = t._status === 'hidden'
          return (
            <li key={i} className={cx('rounded-[14px] border bg-card', t.sample ? 'border-[#E08A00]/40' : 'edge-10')}>
              <div className="flex flex-wrap items-center gap-2 px-3 py-2">
                <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left">
                  <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-[10px] text-[13px] text-logo-navy" style={{ backgroundColor: t.tint || '#ECECEC' }}>
                    {t.image ? <img src={t.image} alt="" className="size-full object-cover" /> : String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex min-w-0 flex-col items-start">
                    <span className="max-w-full truncate text-[13.5px] font-medium">{label(t)}</span>
                    <span className="max-w-full truncate text-[11.5px] text-text-sub-2">{[t.role, t.company].filter(Boolean).join(' · ') || 'No role or company'}</span>
                  </span>
                </button>
                {t.sample && <Badge tone="draft">Sample</Badge>}
                {draft ? <Badge tone="hidden">Draft</Badge> : <Badge tone="live">Published</Badge>}
                <Btn size="sm" tone="ghost" aria-label={`Move ${label(t)} up`} title="Move up" disabled={i === 0} onClick={() => save(swap(list, i, i - 1), 'Reordered testimonials')}>
                  <Icon name="up" className="size-3.5" />
                </Btn>
                <Btn size="sm" tone="ghost" aria-label={`Move ${label(t)} down`} title="Move down" disabled={i === list.length - 1} onClick={() => save(swap(list, i, i + 1), 'Reordered testimonials')}>
                  <Icon name="down" className="size-3.5" />
                </Btn>
                <Btn
                  size="sm"
                  tone="ghost"
                  aria-label={`Remove ${label(t)}`}
                  title="Remove testimonial"
                  onClick={async () =>
                    (await confirmAction({ title: `Remove ${label(t)}?`, body: 'It leaves the carousel once you publish.', action: 'Remove', danger: true })) &&
                    save(
                      list.filter((_, k) => k !== i),
                      `Removed ${label(t)}`,
                    )
                  }
                >
                  <Icon name="trash" className="size-3.5" />
                </Btn>
                <Btn size="sm" onClick={() => setOpen(isOpen ? null : i)}>
                  {isOpen ? 'Done' : 'Edit'}
                </Btn>
              </div>
              {isOpen && (
                <div className="grid gap-4 border-t edge-10 p-3 sm:p-4 lg:grid-cols-2">
                  <div className="min-w-0 space-y-4">
                    <fieldset className="m-0 min-w-0 border-0 p-0">
                      <legend className="mb-2 text-[12.5px] font-medium">Status</legend>
                      <div className="flex flex-wrap gap-2">
                        {(
                          [
                            [false, 'Published', 'On the website'],
                            [true, 'Draft', 'Kept off the website'],
                          ] as const
                        ).map(([hide, name, hint]) => (
                          <label key={name} className={cx('flex cursor-pointer items-center gap-2 rounded-[10px] border px-3 py-2 text-[13px]', draft === hide ? 'border-indigo bg-indigo/5 font-medium' : 'edge-15')}>
                            <input type="radio" name={`status-${i}`} checked={draft === hide} onChange={() => set(i, { _status: hide ? 'hidden' : 'published' }, `${label(t)}: ${name.toLowerCase()}`)} className="accent-[#010172]" />
                            {name}
                            <span className="font-normal text-text-sub-2">{hint}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <Toggle
                      checked={!!t.sample}
                      onChange={(v) => set(i, { sample: v || undefined }, `${label(t)}: ${v ? 'marked as a sample' : 'marked as a verified testimonial'}`)}
                      label="Sample testimonial"
                      hint="A placeholder, not a client’s words; labelled “Sample” on the website. Switch off only for a quote the client has given and approved."
                    />
                    <Field label="Name">
                      <input value={t.name} onChange={(ev) => set(i, { name: ev.target.value }, `Renamed ${label(t)}`)} className={inputCls} />
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Role">
                        <input value={t.role} onChange={(ev) => set(i, { role: ev.target.value }, `Changed the role of ${label(t)}`)} placeholder="Founder" className={inputCls} />
                      </Field>
                      <Field label="Company">
                        <input value={t.company ?? ''} onChange={(ev) => set(i, { company: ev.target.value || undefined }, `Changed the company of ${label(t)}`)} placeholder="Company name" className={inputCls} />
                      </Field>
                    </div>
                  </div>
                  <div className="min-w-0 space-y-4">
                    <MediaField
                      label="Portrait"
                      value={t.image ?? ''}
                      want="image"
                      restore={t._removed_image}
                      onChange={(v) =>
                        v ? set(i, { image: v, _removed_image: undefined }, `Changed the portrait of ${label(t)}`) : set(i, { image: undefined, _removed_image: t.image }, `Removed the portrait of ${label(t)}`)
                      }
                    />
                    <p className="m-0 -mt-2 text-[11.5px] leading-[1.45] text-text-sub-2">A square photo with the face near the centre. Shown at up to 96 px, so 320 × 320 px is plenty. Without one, a numbered tile is shown.</p>
                    <Field label="Quote" hint="Two or three sentences read best; the card fits about 230 characters.">
                      <TextInput multiline value={t.quote} onChange={(v) => set(i, { quote: v }, `Edited the quote of ${label(t)}`)} />
                    </Field>
                    {t.quote.length > 240 && <p className="m-0 -mt-2 text-[12px] text-[#a86400] dark:text-[#ffb547]">{t.quote.length} characters: likely too long for the card on large screens.</p>}
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <Btn
        size="sm"
        onClick={() => {
          save([...list, { name: 'New testimonial', role: '', quote: '', tint: '#ECECEC', _status: 'hidden' }], 'Added a testimonial')
          setOpen(list.length)
          toast('Testimonial added as a draft at the end.')
        }}
      >
        <Icon name="plus" className="size-3.5" /> Add testimonial
      </Btn>
    </div>
  )
}

/* Studio: What we do film ------------------------------------------------------------------------------------------ */

/** A video's shape, once its file can be read; null while unknown or for a file that can't be read. */
function useVideoSize(src: string) {
  const [size, setSize] = useState<{ src: string; w: number; h: number } | null>(null)
  useEffect(() => {
    if (!src) return
    const v = document.createElement('video')
    v.preload = 'metadata'
    v.muted = true
    v.onloadedmetadata = () => setSize({ src, w: v.videoWidth, h: v.videoHeight })
    v.src = src
    return () => {
      v.onloadedmetadata = null
      v.removeAttribute('src')
      v.load()
    }
  }, [src])
  return size?.src === src ? size : null
}

const FILM_SLOTS = [
  {
    key: 'desktop',
    title: 'Desktop and laptop version',
    shape: 'Portrait, 9:16 (e.g. 1080 × 1920)',
    portrait: true,
    about: 'Shown on screens 1024 px wide and up, beside the list of services, sized to fit the screen’s height.',
  },
  {
    key: 'mobile',
    title: 'Mobile and tablet version',
    shape: 'Landscape, 16:9 (e.g. 1920 × 1080)',
    portrait: false,
    about: 'Shown on phones and tablets, above the list of services, across the full width.',
  },
] as const

function FilmSlot({ slot, film, save }: { slot: (typeof FILM_SLOTS)[number]; film: StudioFilm; save: (next: StudioFilm, what: string) => void }) {
  const v: FilmVersion = film[slot.key]
  const seed = seedOf<StudioFilm>('studioFilm')[slot.key]
  const other = film[slot.key === 'desktop' ? 'mobile' : 'desktop']
  const size = useVideoSize(v.src)
  const set = (patch: Partial<FilmVersion>, what: string) => {
    const o = { ...v, ...patch } as Record<string, unknown>
    for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k]
    save({ ...film, [slot.key]: o as FilmVersion }, what)
  }
  const wrongShape = size && size.w && size.h && (slot.portrait ? size.w >= size.h : size.w <= size.h)
  return (
    <section className="rounded-[14px] border edge-10 bg-card p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="m-0 text-[14px] font-semibold">{slot.title}</h3>
        <Badge tone="neutral">{slot.shape}</Badge>
      </div>
      <p className="m-0 mb-3 text-[12px] leading-[1.45] text-text-sub-2">{slot.about}</p>
      <div className="space-y-3">
        <MediaField
          label={`${slot.title}: video`}
          value={v.src}
          original={seed.src}
          restore={v._removed_src}
          want="video"
          onChange={(src) => {
            if (!src) return set({ src: '', _removed_src: v.src }, `Removed the ${slot.key} version of the What we do film`)
            // A cover belongs to its own video: a different video starts without one (it shows its first frame).
            const poster = src === seed.src ? seed.poster : src === v._removed_src ? v.poster : undefined
            set({ src, poster, _removed_src: undefined }, `Changed the ${slot.key} version of the What we do film`)
          }}
        />
        {wrongShape && (
          <p className="m-0 text-[12px] text-[#a86400] dark:text-[#ffb547]">
            This video is {size.w} × {size.h}, {slot.portrait ? 'not portrait' : 'not landscape'}. It will still play uncropped and unstretched, in its own shape, but this slot is meant for {slot.shape.toLowerCase()}.
          </p>
        )}
        {!v.src && (
          <p className="m-0 text-[12px] text-text-sub-2">
            {other.src ? `Without it, these screens play the ${slot.key === 'desktop' ? 'mobile' : 'desktop'} version instead.` : 'With neither version, the section shows no film.'}
          </p>
        )}
        {v.src && (
          <MediaField
            label="Cover image (shown until the video plays)"
            value={v.poster ?? ''}
            original={v.src === seed.src ? seed.poster : undefined}
            want="image"
            onChange={(poster) => set({ poster: poster || undefined }, `Changed the cover of the ${slot.key} What we do film`)}
          />
        )}
      </div>
    </section>
  )
}

/** The Studio page's "What we do" film: one film for every service, a portrait version for large screens and a landscape one for small. */
export function StudioFilmEditor() {
  useAdmin()
  const film = collection<StudioFilm>('studioFilm')
  const save = (next: StudioFilm, what: string) => setCollection('studioFilm', next, what)
  return (
    <div className="space-y-4">
      <p className="m-0 text-[12.5px] leading-[1.5] text-text-sub-1">
        The film beside the services. It stays the same whichever service a visitor hovers over or chooses. Each screen size loads only its own version. Upload MP4 (H.264 with AAC sound) or WebM, or link to a video file on
        another website (https://…/film.mp4). YouTube and Vimeo links can’t be used here, because their players don’t allow the sound button.
      </p>
      <Field label="Film title" hint="Read out by screen readers in place of the video.">
        <input value={film.title} onChange={(e) => save({ ...film, title: e.target.value }, 'Renamed the What we do film')} className={inputCls} />
      </Field>
      <div className="grid gap-4 xl:grid-cols-2">
        {FILM_SLOTS.map((slot) => (
          <FilmSlot key={slot.key} slot={slot} film={film} save={save} />
        ))}
      </div>
    </div>
  )
}

/* Sound & audio --------------------------------------------------------------------------------------------------- */

const ACCEPT_SOUND = '.mp3,.m4a,.wav,.ogg'

/** Why a file can't be the greeting, or '' when it can. Checked before anything is sent. */
function soundProblem(f: File) {
  const ext = (f.name.match(/\.[^.]+$/)?.[0] ?? '').toLowerCase()
  if (!ACCEPT_SOUND.split(',').includes(ext)) return `${ext ? ext.slice(1).toUpperCase() : 'This'} files can’t be used for the greeting. Choose an MP3, M4A, WAV or OGG sound file.`
  if (f.size > 5 * 1024 * 1024) return 'This sound file is over 5 MB. A short greeting should be a few hundred kilobytes: export it as MP3.'
  return ''
}

/**
 * The homepage greeting (content/sound.ts, played by greeting.ts): on or off, the recording, and its volume. The
 * recording is uploaded through the Media Library's store like any other file; only its original name is shown.
 */
export function SoundSettingsEditor() {
  useAdmin()
  const sound = collection<SoundSettings>('sound')
  const g = sound.greeting
  const seed = seedOf<SoundSettings>('sound').greeting
  const storage = useStorageInfo()
  const file = useRef<HTMLInputElement>(null)
  const player = useRef<HTMLAudioElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [broken, setBroken] = useState(false)
  useEffect(() => setBroken(false), [g.src])
  useEffect(() => {
    if (player.current) player.current.volume = Math.min(1, Math.max(0, g.volume))
  }, [g.volume, g.src, broken])

  const set = (patch: Partial<GreetingSettings>, what: string) => {
    const o = { ...g, ...patch } as Record<string, unknown>
    for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k]
    setCollection('sound', { ...sound, greeting: o as GreetingSettings }, what)
  }
  const take = async (files: FileList | null) => {
    const f = files?.[0]
    if (file.current) file.current.value = ''
    if (!f || busy) return
    const problem = soundProblem(f)
    setError(problem)
    if (problem) return
    setBusy(true)
    try {
      const up = await api.upload(f)
      set({ src: up.path, name: f.name, _removed_src: undefined, _removed_name: undefined }, 'Replaced the greeting recording')
      toast(`Uploaded ${f.name}`)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const remove = async () => {
    const ok = await confirmAction({
      title: 'Remove the greeting recording?',
      body: 'The homepage won’t greet visitors until you choose a recording again. The file itself stays in the Media Library.',
      action: 'Remove',
      danger: true,
    })
    if (ok) set({ src: '', name: '', _removed_src: g.src, _removed_name: g.name }, 'Removed the greeting recording')
  }

  return (
    <div className="space-y-5">
      <Toggle
        checked={g.enabled}
        onChange={(v) => set({ enabled: v }, v ? 'Turned the homepage greeting on' : 'Turned the homepage greeting off')}
        label="Greet visitors on the homepage"
        hint="When this is off the greeting never plays, even for visitors who have sound on."
      />

      <div className={cx('rounded-[14px] border edge-10 p-3 sm:p-4', !g.enabled && 'opacity-60')}>
        <p className="m-0 mb-2 text-[13px] font-medium">Recording</p>
        {g.src ? (
          <>
            <p className="m-0 mb-2 flex items-center gap-2 text-[12.5px] break-all text-text-sub-1">
              <Icon name="sound" className="size-4 shrink-0 text-text-sub-2" />
              {g.name || 'Greeting recording'}
            </p>
            {broken ? (
              <p className="m-0 text-[12px] text-danger">This recording can’t be loaded. Choose another file; until then the homepage simply doesn’t greet.</p>
            ) : (
              <audio ref={player} src={g.src} controls preload="metadata" className="h-10 w-full max-w-[420px]" aria-label="Preview the greeting" onError={() => setBroken(true)} />
            )}
          </>
        ) : (
          <p className="m-0 text-[12.5px] text-text-sub-2">No recording chosen, so the homepage doesn’t greet anyone.</p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input ref={file} type="file" accept={ACCEPT_SOUND} className="hidden" onChange={(e) => void take(e.target.files)} />
          <Btn tone="primary" size="sm" disabled={busy} onClick={() => file.current?.click()}>
            <Icon name="upload" /> {busy ? 'Uploading…' : g.src ? 'Replace recording' : 'Upload recording'}
          </Btn>
          {g.src && (
            <Btn size="sm" disabled={busy} onClick={() => void remove()}>
              Remove
            </Btn>
          )}
          {!g.src && g._removed_src && (
            <Btn size="sm" onClick={() => set({ src: g._removed_src, name: g._removed_name ?? '', _removed_src: undefined, _removed_name: undefined }, 'Restored the greeting recording')}>
              Put back {g._removed_name || 'the last recording'}
            </Btn>
          )}
          {!!seed.src && g.src !== seed.src && !g._removed_src && (
            <Btn size="sm" tone="ghost" onClick={() => set({ src: seed.src, name: seed.name }, 'Went back to the original greeting')}>
              Use the original recording
            </Btn>
          )}
        </div>
        {error && <p className="m-0 mt-2 text-[12px] text-danger">{error}</p>}
        <p className="m-0 mt-2 text-[12px] text-text-sub-2">MP3, M4A, WAV or OGG, up to 5 MB. A second or two of speech that starts straight away works best.</p>
        {storage && !storage.persistent && <p className="m-0 mt-1 text-[12px] text-text-sub-2">{storage.note}</p>}
      </div>

      <Field label={`Volume · ${Math.round(g.volume * 100)}%`} hint="How loud the greeting plays. The preview above plays at this volume.">
        <input type="range" min={0.1} max={1} step={0.05} value={g.volume} onChange={(e) => set({ volume: Number(e.target.value) }, 'Changed the greeting volume')} className="w-full max-w-[420px] accent-[#06B211]" />
      </Field>

      <div className="rounded-[14px] shade-5 p-3 text-[12.5px] leading-[1.6] text-text-sub-1 sm:p-4">
        <p className="m-0 mb-1 font-medium text-text-main">How it plays</p>
        <ul className="m-0 list-disc space-y-0.5 pl-5">
          <li>Playback: once per page load.</li>
          <li>Trigger: arriving on the homepage, after the opening animation, as the hero appears. Never again on that visit: not on scrolling back up, changing theme, or switching sound off and on.</li>
          <li>Visitors’ sound starts on. The sound button beside the theme switch turns every sound off, the greeting included, and their choice is remembered.</li>
          <li>Many browsers hold sound back until a visitor first clicks, taps or presses a key. The greeting then plays on that first interaction if sound is still on. It is never retried on its own and never asks for permission.</li>
        </ul>
      </div>
    </div>
  )
}
