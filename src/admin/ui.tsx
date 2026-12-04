import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { embedOf, isExternal, isImageSrc, isVideoSrc } from '../cms/media'
import { api, type MediaFile, type MediaStorage } from './api'

/* The admin's UI kit: buttons, fields, toasts, confirmations, and everything for choosing and previewing media. */

export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export function Btn({ tone = 'quiet', size = 'md', className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'primary' | 'quiet' | 'danger' | 'ghost'; size?: 'sm' | 'md' }) {
  const tones = {
    primary: 'bg-btn text-btn-fg hover:opacity-90',
    quiet: 'border edge-15 bg-card text-text-main hover:edge-35',
    danger: 'border border-danger/40 text-danger hover:bg-danger/10',
    ghost: 'text-text-sub-1 hover:shade-6 hover:text-text-main',
  }
  return (
    <button
      type="button"
      {...p}
      className={cx(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] font-medium whitespace-nowrap transition-[background-color,border-color,opacity] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo disabled:cursor-not-allowed disabled:opacity-40',
        size === 'sm' ? 'min-h-8 px-2.5 text-[12px]' : 'min-h-9 px-3.5 text-[13px]',
        tones[tone],
        className,
      )}
    />
  )
}

/* Icons: simple strokes, drawn at 20 × 20. */
const ICONS: Record<string, string> = {
  image: 'M3.5 5.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2zM3.5 13l3.8-3.8a1 1 0 0 1 1.4 0L13 13.5m-1.5-1.5 1.3-1.3a1 1 0 0 1 1.4 0l2.3 2.3M12.5 7.25a.75.75 0 1 0 0-.01',
  video: 'M3.5 6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2zM13.5 8.5l3-2v7l-3-2',
  link: 'M8.5 11.5a3 3 0 0 0 4.24 0l2.5-2.5a3 3 0 0 0-4.24-4.24l-.75.75M11.5 8.5a3 3 0 0 0-4.24 0l-2.5 2.5a3 3 0 0 0 4.24 4.24l.75-.75',
  upload: 'M10 13V4m0 0L6.5 7.5M10 4l3.5 3.5M4 13.5v1a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-1',
  sound: 'M3.5 8h2.7L10 4.8v10.4L6.2 12H3.5zM13 7.6a3.4 3.4 0 0 1 0 4.8M15.3 5.4a6.5 6.5 0 0 1 0 9.2',
  trash: 'M4.5 6h11M8 6V4.5h4V6m-6 0 .6 9.1a1.5 1.5 0 0 0 1.5 1.4h3.8a1.5 1.5 0 0 0 1.5-1.4L14 6',
  up: 'M10 15.5v-11m0 0L5.5 9M10 4.5 14.5 9',
  down: 'M10 4.5v11m0 0L5.5 11m4.5 4.5 4.5-4.5',
  copy: 'M7 7V5a1.5 1.5 0 0 1 1.5-1.5h6A1.5 1.5 0 0 1 16 5v6a1.5 1.5 0 0 1-1.5 1.5h-2M5.5 7.5h6A1.5 1.5 0 0 1 13 9v6a1.5 1.5 0 0 1-1.5 1.5h-6A1.5 1.5 0 0 1 4 15V9a1.5 1.5 0 0 1 1.5-1.5z',
  eye: 'M2.5 10s2.8-5.5 7.5-5.5 7.5 5.5 7.5 5.5-2.8 5.5-7.5 5.5S2.5 10 2.5 10zM10 12.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5z',
  eyeOff: 'M3.5 3.5l13 13M8.3 5a7.6 7.6 0 0 1 1.7-.5c4.7 0 7.5 5.5 7.5 5.5a13 13 0 0 1-2.2 2.9M12 14.9a6.7 6.7 0 0 1-2 .6c-4.7 0-7.5-5.5-7.5-5.5a13 13 0 0 1 3-3.5M8.5 8.6a2.25 2.25 0 0 0 3 3.1',
  external: 'M11.5 3.5h5v5M16.5 3.5 9.5 10.5M14.5 11.5v3.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5h3.5',
  plus: 'M10 4.5v11M4.5 10h11',
  restore: 'M4.5 9.5a5.5 5.5 0 1 1 1.6 4.4M4.5 9.5V5.5m0 4h4',
  pages: 'M5.5 3.5h6l3 3v10h-9zM11.5 3.5v3h3M7.5 10h5M7.5 13h5',
  home: 'M3.5 9 10 3.5 16.5 9M5.5 7.5v9h9v-9',
  grid: 'M3.5 3.5h5.5v5.5H3.5zM11 3.5h5.5v5.5H11zM3.5 11h5.5v5.5H3.5zM11 11h5.5v5.5H11z',
  quote: 'M5 9.5h3.5v4H4.5V9c0-2 1-3.5 3-4.5M12.5 9.5H16v4h-4V9c0-2 1-3.5 3-4.5',
  menu: 'M3.5 5.5h13M3.5 10h13M3.5 14.5h13',
  search: 'M9 14.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM16.5 16.5l-3.6-3.6',
  gear: 'M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM10 2.5v2M10 15.5v2M17.5 10h-2M4.5 10h-2M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4M15.3 15.3l-1.4-1.4M6.1 6.1 4.7 4.7',
  check: 'M4.5 10.5 8 14l7.5-8',
  chevron: 'M8 5l5 5-5 5',
  folder: 'M3.5 6a1.5 1.5 0 0 1 1.5-1.5h3l1.5 1.5h5.5a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 15 16H5a1.5 1.5 0 0 1-1.5-1.5z',
  compass: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM12.8 7.2l-1.6 4-4 1.6 1.6-4z',
}
export function Icon({ name, className = 'size-4' }: { name: keyof typeof ICONS | string; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className={cx('shrink-0', className)}>
      <path d={ICONS[name] ?? ''} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export const inputCls =
  'w-full rounded-[10px] border edge-15 bg-field px-3 py-2 text-[14px] leading-[1.45] text-text-main outline-none placeholder:text-text-sub-2 focus:border-indigo focus:ring-2 focus:ring-indigo/15'

export function Field({ label, hint, children, as = 'label' }: { label: string; hint?: ReactNode; children: ReactNode; as?: 'label' | 'div' }) {
  const Tag = as
  return (
    <Tag className="block min-w-0">
      <span className="mb-1.5 block text-[12.5px] font-medium text-text-main">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[12px] leading-[1.45] text-text-sub-2">{hint}</span>}
    </Tag>
  )
}

/** A text field that grows into a text area for longer copy. */
export function TextInput({ value, onChange, multiline, placeholder, id }: { value: string; onChange: (v: string) => void; multiline?: boolean; placeholder?: string; id?: string }) {
  const long = multiline ?? (value.length > 70 || value.includes('\n'))
  return long ? (
    <textarea id={id} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} rows={Math.min(12, Math.max(3, Math.ceil(value.length / 75) + 1))} className={cx(inputCls, 'resize-y')} />
  ) : (
    <input id={id} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputCls} />
  )
}

/** An on/off switch with its label. */
export function Toggle({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; hint?: ReactNode; disabled?: boolean }) {
  return (
    <label className={cx('flex cursor-pointer items-start gap-3', disabled && 'cursor-not-allowed opacity-50')}>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="h-5 w-9 rounded-full shade-20 transition-colors peer-checked:bg-[#06B211] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-indigo" />
        <span className="absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] font-medium text-text-main">{label}</span>
        {hint && <span className="block text-[12px] text-text-sub-2">{hint}</span>}
      </span>
    </label>
  )
}

export function Badge({ tone, children }: { tone: 'draft' | 'live' | 'hidden' | 'edited' | 'neutral'; children: ReactNode }) {
  const t = {
    draft: 'bg-[#E08A00]/15 text-[#a86400] dark:text-[#ffb547]',
    live: 'bg-[#06B211]/15 text-[#05800c] dark:text-[#38e04a]',
    hidden: 'shade-10 text-text-sub-1',
    edited: 'bg-indigo/10 text-indigo',
    neutral: 'shade-6 text-text-sub-1',
  }[tone]
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap', t)}>{children}</span>
}

export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => <div className={cx('rounded-[18px] border edge-10 bg-card p-5', className)}>{children}</div>

/** A friendly "nothing here" panel. */
export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-[16px] border border-dashed edge-20 px-6 py-10 text-center">
      <p className="m-0 text-[14px] font-medium text-text-main">{title}</p>
      {children && <p className="mx-auto mt-1.5 mb-0 max-w-[46ch] text-[13px] leading-[1.5] text-text-sub-1">{children}</p>}
      {action && <div className="mt-4 flex justify-center gap-2">{action}</div>}
    </div>
  )
}

/* Toasts ----------------------------------------------------------------------------------------------------------- */

type Toast = { id: number; text: string; tone: 'ok' | 'error'; action?: { label: string; run: () => void } }
let toasts: Toast[] = []
const tl = new Set<() => void>()
const dropToast = (id: number) => {
  toasts = toasts.filter((x) => x.id !== id)
  tl.forEach((l) => l())
}
export function toast(text: string, tone: Toast['tone'] = 'ok', action?: Toast['action']) {
  const t = { id: Date.now() + Math.random(), text, tone, action }
  toasts = [...toasts, t]
  tl.forEach((l) => l())
  window.setTimeout(() => dropToast(t.id), action ? 7000 : 4200)
}
export function Toasts() {
  const list = useSyncExternalStore(
    (cb) => {
      tl.add(cb)
      return () => void tl.delete(cb)
    },
    () => toasts,
  )
  return (
    <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 z-[300] flex max-w-[calc(100vw-32px)] flex-col gap-2">
      {list.map((t) => (
        <div key={t.id} className={cx('pointer-events-auto flex items-center gap-4 rounded-[12px] px-4 py-3 text-[13px] shadow-[0_12px_32px_-12px_rgba(0,0,16,0.4)]', t.tone === 'error' ? 'bg-[#e22020] text-white' : 'bg-deep text-white')}>
          <span>{t.text}</span>
          {t.action && (
            <button
              type="button"
              className="cursor-pointer rounded-md px-2 py-1 font-semibold underline underline-offset-2 hover:bg-white/10"
              onClick={() => {
                t.action!.run()
                dropToast(t.id)
              }}
            >
              {t.action.label}
            </button>
          )}
        </div>
      ))}
    </div>
  )
}

/* Dialogs ---------------------------------------------------------------------------------------------------------- */

export function Modal({ title, onClose, children, wide, footer }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean | 'xl'; footer?: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', k)
      document.body.style.overflow = overflow
    }
  }, [onClose])
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[250] flex items-center justify-center bg-[#000010]/50 p-3 sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={cx('flex max-h-[92vh] w-full flex-col overflow-hidden rounded-[18px] bg-dialog shadow-2xl dark:border dark:edge-15', wide === 'xl' ? 'max-w-[1200px]' : wide ? 'max-w-[960px]' : 'max-w-[480px]')}>
        <div className="flex items-center justify-between gap-3 border-b edge-10 px-5 py-3.5">
          <h2 className="m-0 text-[15px] font-semibold">{title}</h2>
          <Btn tone="ghost" onClick={onClose} aria-label="Close">
            ✕
          </Btn>
        </div>
        <div className="overflow-auto p-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t edge-10 px-5 py-3.5">{footer}</div>}
      </div>
    </div>
  )
}

type ConfirmOpts = { title: string; body: ReactNode; action: string; danger?: boolean; cancel?: string }
let confirmFn: ((o: ConfirmOpts) => Promise<boolean>) | null = null
export const confirmAction = (o: ConfirmOpts) => (confirmFn ? confirmFn(o) : Promise.resolve(window.confirm(typeof o.body === 'string' ? o.body : o.title)))
export function ConfirmHost() {
  const [o, setO] = useState<null | (ConfirmOpts & { resolve: (v: boolean) => void })>(null)
  useEffect(() => {
    confirmFn = (x) => new Promise((resolve) => setO({ ...x, resolve }))
    return () => void (confirmFn = null)
  }, [])
  if (!o) return null
  const done = (v: boolean) => {
    o.resolve(v)
    setO(null)
  }
  return (
    <Modal
      title={o.title}
      onClose={() => done(false)}
      footer={
        <>
          <Btn onClick={() => done(false)}>{o.cancel ?? 'Cancel'}</Btn>
          <Btn tone={o.danger ? 'danger' : 'primary'} onClick={() => done(true)} autoFocus>
            {o.action}
          </Btn>
        </>
      }
    >
      <div className="text-[14px] leading-[1.55] text-text-sub-1">{o.body}</div>
    </Modal>
  )
}

/** Asks for a line of text in a dialog (instead of the browser's prompt). */
let promptFn: ((o: { title: string; label: string; value: string; action: string; hint?: string }) => Promise<string | null>) | null = null
export const askText = (o: { title: string; label: string; value: string; action: string; hint?: string }) => (promptFn ? promptFn(o) : Promise.resolve(window.prompt(o.label, o.value)))
export function PromptHost() {
  const [o, setO] = useState<null | { title: string; label: string; value: string; action: string; hint?: string; resolve: (v: string | null) => void }>(null)
  const [v, setV] = useState('')
  useEffect(() => {
    promptFn = (x) =>
      new Promise((resolve) => {
        setV(x.value)
        setO({ ...x, resolve })
      })
    return () => void (promptFn = null)
  }, [])
  if (!o) return null
  const done = (r: string | null) => {
    o.resolve(r)
    setO(null)
  }
  return (
    <Modal
      title={o.title}
      onClose={() => done(null)}
      footer={
        <>
          <Btn onClick={() => done(null)}>Cancel</Btn>
          <Btn tone="primary" disabled={!v.trim()} onClick={() => done(v.trim())}>
            {o.action}
          </Btn>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (v.trim()) done(v.trim())
        }}
      >
        <Field label={o.label} hint={o.hint}>
          <input autoFocus value={v} onChange={(e) => setV(e.target.value)} className={inputCls} />
        </Field>
      </form>
    </Modal>
  )
}

/* Media: kinds, names and thumbnails ------------------------------------------------------------------------------- */

export type MediaKind = 'image' | 'video' | 'youtube' | 'vimeo' | 'none'
export const mediaKindOf = (src: string): MediaKind => {
  if (!src) return 'none'
  const e = embedOf(src)
  if (e) return e.provider
  return isVideoSrc(src) ? 'video' : 'image'
}
export const isVideoPath = (p: string) => isVideoSrc(p)
/** A value that is media: a site file, or a link to an image, a video file, YouTube or Vimeo. */
export const isMediaPath = (p: string) =>
  /^\/(assets|uploads)\/.*\.(jpe?g|png|webp|svg|gif|avif|mp4|webm)$/i.test(p) || (isExternal(p) && (isImageSrc(p) || isVideoSrc(p) || !!embedOf(p)))
export const fmtSize = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)
export const fmtDuration = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : '')
export const KIND_LABEL: Record<MediaKind, string> = { image: 'Image', video: 'Video', youtube: 'YouTube video', vimeo: 'Vimeo video', none: 'No media' }

/** A readable name for a media value: the file name, or the site a link points to. */
export function mediaName(src: string) {
  if (!src) return ''
  const e = embedOf(src)
  if (e) return `${e.provider === 'youtube' ? 'YouTube' : 'Vimeo'} video · ${e.id}`
  if (isExternal(src)) {
    try {
      const u = new URL(src)
      const last = decodeURIComponent(u.pathname.split('/').filter(Boolean).pop() ?? '')
      return `${last || u.hostname} · from ${u.hostname.replace(/^www\./, '')}`
    } catch {
      return src
    }
  }
  return decodeURIComponent(src.split('/').pop() ?? src)
}

export function Thumb({ src, className = '', fit = 'contain' }: { src: string; className?: string; fit?: 'contain' | 'cover' }) {
  const [broken, setBroken] = useState(false)
  useEffect(() => setBroken(false), [src])
  const kind = mediaKindOf(src)
  if (/\.(mp3|m4a|wav|ogg)$/i.test(src))
    return (
      <div className={cx('grid place-items-center shade-5 text-text-sub-2', className)}>
        <span className="flex flex-col items-center gap-1 text-[11px]">
          <Icon name="sound" className="size-6 opacity-70" />
          Sound
        </span>
      </div>
    )
  if (kind === 'none' || broken)
    return (
      <div className={cx('grid place-items-center shade-5 text-text-sub-2', className)}>
        <span className="flex flex-col items-center gap-1 text-[11px]">
          <Icon name="image" className="size-5 opacity-60" />
          {broken ? 'Can’t load' : 'No media'}
        </span>
      </div>
    )
  if (kind === 'youtube' || kind === 'vimeo') {
    const e = embedOf(src)!
    return (
      <div className={cx('relative grid place-items-center overflow-hidden bg-[#111] text-white', className)}>
        {e.thumb && <img src={e.thumb} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-80" />}
        <span className="relative grid size-8 place-items-center rounded-full bg-white/90 text-[#111]">▶</span>
        <span className="absolute bottom-1 left-1.5 rounded bg-black/60 px-1 text-[10px]">{kind === 'youtube' ? 'YouTube' : 'Vimeo'}</span>
      </div>
    )
  }
  return kind === 'video' ? (
    <div className={cx('relative overflow-hidden bg-black', className)}>
      <video src={`${src}#t=0.5`} muted preload="metadata" playsInline className="size-full object-cover" onError={() => setBroken(true)} />
      <span className="absolute bottom-1 left-1.5 rounded bg-black/60 px-1 text-[10px] text-white">Video</span>
    </div>
  ) : (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setBroken(true)}
      className={cx('checker bg-[length:16px_16px]', fit === 'cover' ? 'object-cover' : 'object-contain', className)}
    />
  )
}

/** The media at full size, with its details, in a dialog. */
export function MediaPreview({ src, onClose, title }: { src: string; onClose: () => void; title?: string }) {
  const [info, setInfo] = useState('')
  const kind = mediaKindOf(src)
  const e = embedOf(src)
  return (
    <Modal title={title ?? mediaName(src)} onClose={onClose} wide="xl">
      <div className="grid place-items-center rounded-[12px] checker bg-[length:20px_20px]">
        {e ? (
          <div className="relative aspect-video w-full">
            <iframe src={e.embed} title={title ?? 'Video'} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="absolute inset-0 size-full border-0" />
          </div>
        ) : kind === 'video' ? (
          <video src={src} controls autoPlay muted playsInline className="max-h-[72vh] w-full bg-black" onLoadedMetadata={(x) => setInfo(`${x.currentTarget.videoWidth} × ${x.currentTarget.videoHeight} · ${fmtDuration(x.currentTarget.duration)}`)} />
        ) : (
          <img src={src} alt="" className="max-h-[72vh] max-w-full object-contain" onLoad={(x) => setInfo(`${x.currentTarget.naturalWidth} × ${x.currentTarget.naturalHeight} pixels`)} />
        )}
      </div>
      <p className="mt-3 mb-0 text-[12px] text-text-sub-1">
        {KIND_LABEL[kind]}
        {info && ` · ${info}`}
        {isExternal(src) && (
          <>
            {' · '}
            <a href={src} target="_blank" rel="noreferrer" className="underline">
              Open the link
            </a>
          </>
        )}
      </p>
    </Modal>
  )
}

/* Media library access --------------------------------------------------------------------------------------------- */

export function useMediaList() {
  const [list, setList] = useState<MediaFile[] | null>(null)
  const reload = () => api.media().then(setList, () => setList([]))
  useEffect(() => void reload(), [])
  return { list, reload }
}

export const ACCEPT = '.jpg,.jpeg,.png,.webp,.gif,.avif,.svg,.mp4,.m4v,.webm'
export const ACCEPT_VIDEO = '.mp4,.m4v,.webm'
export const ACCEPT_IMAGE = '.jpg,.jpeg,.png,.webp,.gif,.avif,.svg'

export async function uploadFiles(files: FileList | File[]) {
  const done: MediaFile[] = []
  for (const f of Array.from(files)) {
    try {
      done.push(await api.upload(f))
    } catch (e) {
      toast(`${f.name}: ${(e as Error).message}`, 'error')
    }
  }
  if (done.length) toast(`Uploaded ${done.length} file${done.length > 1 ? 's' : ''}`)
  return done
}

/* Checking a media link -------------------------------------------------------------------------------------------- */

type Probe = { kind: 'image' | 'video'; width: number; height: number; duration?: number }

function probeImage(url: string, ms = 12000): Promise<Probe | null> {
  return new Promise((resolve) => {
    const img = new Image()
    const t = window.setTimeout(() => resolve(null), ms)
    img.onload = () => {
      window.clearTimeout(t)
      resolve(img.naturalWidth ? { kind: 'image', width: img.naturalWidth, height: img.naturalHeight } : null)
    }
    img.onerror = () => {
      window.clearTimeout(t)
      resolve(null)
    }
    img.referrerPolicy = 'no-referrer'
    img.src = url
  })
}

function probeVideo(url: string, ms = 15000): Promise<Probe | null> {
  return new Promise((resolve) => {
    const v = document.createElement('video')
    const t = window.setTimeout(() => {
      v.removeAttribute('src')
      resolve(null)
    }, ms)
    v.muted = true
    v.preload = 'metadata'
    v.onloadedmetadata = () => {
      window.clearTimeout(t)
      resolve({ kind: 'video', width: v.videoWidth, height: v.videoHeight, duration: v.duration })
      v.removeAttribute('src')
      v.load()
    }
    v.onerror = () => {
      window.clearTimeout(t)
      resolve(null)
    }
    v.src = url
  })
}

/** Video sites that are recognised but can't be played on the site (YouTube and Vimeo are handled by `embedOf`). */
const VIDEO_PLATFORMS: Array<[RegExp, string]> = [
  [/(^|\.)(dailymotion\.com|dai\.ly)$/, 'Dailymotion'],
  [/(^|\.)loom\.com$/, 'Loom'],
  [/(^|\.)(wistia\.com|wistia\.net|wi\.st)$/, 'Wistia'],
  [/(^|\.)streamable\.com$/, 'Streamable'],
  [/(^|\.)twitch\.tv$/, 'Twitch'],
]

export type LinkCheck = { ok: true; src: string; kind: MediaKind; detail: string; warning?: string } | { ok: false; error: string }

/**
 * Checks a pasted link before it is used: is it a web address, what kind of media is it, and can the browser actually
 * load it from here. YouTube and Vimeo links become their embedded players where the spot supports them; other
 * websites are never embedded.
 */
export async function checkMediaLink(raw: string, opts: { allowEmbed?: boolean; want?: 'image' | 'video' | 'any' }): Promise<LinkCheck> {
  const text = raw.trim()
  if (!text) return { ok: false, error: 'Paste a link first.' }
  let u: URL
  try {
    u = new URL(text)
  } catch {
    return { ok: false, error: 'That isn’t a complete web address. It should start with https:// — copy the link straight from your browser’s address bar.' }
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return { ok: false, error: 'Only web links (starting with https://) can be used.' }
  const warning = u.protocol === 'http:' ? 'This link isn’t secure (http, not https). Some browsers block insecure media on secure sites, so it may not appear for every visitor. Use an https link if there is one.' : undefined
  const embed = embedOf(text)
  if (embed) {
    const name = embed.provider === 'youtube' ? 'YouTube' : 'Vimeo'
    if (opts.want === 'image') return { ok: false, error: `This spot shows an image, and this is a ${name} video. Choose an image instead.` }
    if (!opts.allowEmbed)
      return {
        ok: false,
        error: `This spot on the website plays video files directly, so it can’t show a ${name} player. Use a direct link to a video file (ending in .mp4 or .webm), or upload the video. ${name} links can be used in sections you add yourself and in case-study films.`,
      }
    return { ok: true, src: text, kind: embed.provider, detail: `${name} video. It plays in ${name}’s own player on the website.`, warning }
  }
  const host = u.hostname.replace(/^www\./, '')
  const platform = VIDEO_PLATFORMS.find(([re]) => re.test(host))?.[1]
  if (platform)
    return {
      ok: false,
      error: `${platform} links aren’t supported: ${platform} doesn’t let its videos play inside other websites the way the site needs. Use ${opts.allowEmbed ? 'a YouTube or Vimeo link, ' : ''}a direct link to an MP4 or WebM file, or download the video and upload it.`,
    }
  if (/(^|\.)drive\.google\.com$|(^|\.)docs\.google\.com$/.test(host))
    return { ok: false, error: 'Google Drive links open a Drive page rather than the file itself, so they can’t be shown on the website. Download the file and upload it here instead.' }
  if (/(^|\.)(instagram|facebook|pinterest|tiktok|x|twitter|linkedin)\.com$/.test(host))
    return { ok: false, error: `This is a link to a ${host} page, not to an image or video file. Social sites don’t allow their media to be shown elsewhere. Download the image or video and upload it instead.` }
  const looksVideo = isVideoSrc(u.pathname)
  const looksImage = isImageSrc(u.pathname)
  let probe: Probe | null = null
  if (looksVideo) probe = await probeVideo(text)
  else if (looksImage) probe = await probeImage(text)
  else probe = (await probeImage(text)) ?? (await probeVideo(text, 10000))
  if (!probe) {
    if (/(^|\.)dropbox\.com$/.test(host) && !u.searchParams.has('raw'))
      return { ok: false, error: 'Dropbox share links open a Dropbox page. Change the end of the link from “dl=0” to “raw=1” so it points at the file itself, then check it again.' }
    return {
      ok: false,
      error: looksImage || looksVideo
        ? 'The file at this link couldn’t be loaded. The link may be broken or private, or the website hosting it may not allow its files to be shown on other sites. Check the link opens in your browser, or download the file and upload it instead.'
        : 'This link doesn’t lead to an image or video file the website can show. It may be a web page rather than the file itself. Open the link: if you see a whole page, right-click the image and choose “Copy image address”, then paste that here.',
    }
  }
  if (opts.want === 'image' && probe.kind === 'video') return { ok: false, error: 'This spot shows an image, and this link is a video. Choose an image instead.' }
  if (opts.want === 'video' && probe.kind === 'image') return { ok: false, error: 'This spot plays a video, and this link is an image. Choose a video instead.' }
  // A link without a recognisable ending can't be identified as video by the site: say so rather than fail later.
  if (probe.kind === 'video' && !looksVideo)
    return { ok: false, error: 'This link plays as a video here, but its address doesn’t end in .mp4 or .webm, so the website can’t tell it is a video. Use a link that ends in the file name, or upload the video.' }
  const detail = probe.kind === 'image' ? `Image · ${probe.width} × ${probe.height} pixels` : `Video · ${probe.width} × ${probe.height}${probe.duration ? ` · ${fmtDuration(probe.duration)}` : ''}`
  return { ok: true, src: text, kind: probe.kind, detail, warning }
}

/* Adding and replacing media --------------------------------------------------------------------------------------- */

/**
 * Choose media for a spot: from the library, by uploading a file, or from a link. `want` limits it to images or
 * videos where the spot can only show one of them.
 */
export function AddMediaDialog({
  title,
  value,
  want = 'any',
  allowEmbed,
  onPick,
  onClose,
  tab: firstTab = 'library',
}: {
  title: string
  value?: string
  want?: 'image' | 'video' | 'any'
  allowEmbed?: boolean
  onPick: (src: string) => void
  onClose: () => void
  tab?: 'library' | 'upload' | 'link'
}) {
  const [tab, setTab] = useState<'library' | 'upload' | 'link'>(firstTab)
  const tabs = [
    { id: 'library' as const, label: 'Media Library', icon: 'grid' },
    { id: 'upload' as const, label: 'Upload File', icon: 'upload' },
    { id: 'link' as const, label: 'Add Media Link', icon: 'link' },
  ]
  return (
    <Modal title={title} onClose={onClose} wide>
      <div role="tablist" className="mb-5 flex flex-wrap gap-1 rounded-full shade-5 p-1 sm:w-fit">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} type="button" onClick={() => setTab(t.id)} className={cx('flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px]', tab === t.id ? 'bg-card font-medium shadow-sm' : 'text-text-sub-1 hover:text-text-main')}>
            <Icon name={t.icon} />
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'library' && <LibraryTab value={value} want={want} onPick={onPick} />}
      {tab === 'upload' && <UploadTab want={want} onPick={onPick} />}
      {tab === 'link' && <LinkTab want={want} allowEmbed={allowEmbed} onPick={onPick} />}
    </Modal>
  )
}

function LibraryTab({ value, want, onPick }: { value?: string; want: 'image' | 'video' | 'any'; onPick: (src: string) => void }) {
  const { list } = useMediaList()
  const [q, setQ] = useState('')
  const [type, setType] = useState<'all' | 'image' | 'video'>(want === 'any' ? 'all' : want)
  const shown = useMemo(
    () => (list ?? []).filter((m) => !m.type.startsWith('audio') && (type === 'all' || (type === 'video') === m.type.startsWith('video')) && m.path.toLowerCase().includes(q.toLowerCase())).slice(0, 300),
    [list, q, type],
  )
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by file name…" className={cx(inputCls, 'max-w-[320px]')} autoFocus />
        {want === 'any' && (
          <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className={cx(inputCls, '!w-auto')} aria-label="Show">
            <option value="all">Images and videos</option>
            <option value="image">Images only</option>
            <option value="video">Videos only</option>
          </select>
        )}
        <span className="text-[12px] text-text-sub-2">{list ? `${shown.length} shown` : ''}</span>
      </div>
      {!list ? (
        <p className="mt-6 text-[13px] text-text-sub-1">Loading the library…</p>
      ) : !shown.length ? (
        <div className="mt-4">
          <Empty title="Nothing matches">Try another search, or upload a file.</Empty>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {shown.map((m) => (
            <button key={m.path} type="button" onClick={() => onPick(m.path)} title={`Use ${mediaName(m.path)}`} className={cx('cursor-pointer overflow-hidden rounded-[12px] border text-left transition-colors hover:border-indigo', m.path === value ? 'border-indigo ring-2 ring-indigo/20' : 'edge-10')}>
              <Thumb src={m.path} className="aspect-[4/3] w-full" />
              <span className="block truncate px-2 py-1.5 text-[11.5px] text-text-sub-1">{mediaName(m.path)}</span>
            </button>
          ))}
        </div>
      )}
    </>
  )
}

const UPLOAD_LIMIT = 200 * 1024 * 1024

/** Why a file can't be uploaded to a spot, or '' when it can. Checked before anything is sent. */
export function uploadProblem(f: File, want: 'image' | 'video' | 'any') {
  const ext = (f.name.match(/\.[^.]+$/)?.[0] ?? '').toLowerCase()
  const accept = (want === 'image' ? ACCEPT_IMAGE : want === 'video' ? `${ACCEPT_VIDEO},.gif` : ACCEPT).split(',')
  if (!accept.includes(ext)) {
    if (want === 'video' && /^\.(mov|avi|mkv|wmv|flv|3gp)$/.test(ext)) return `${ext.slice(1).toUpperCase()} videos don’t play in every browser. Export the video as MP4 (H.264) and upload that.`
    return `${ext ? ext.slice(1).toUpperCase() : 'This'} files can’t be used here. Choose ${want === 'video' ? 'an MP4 or WebM video' : want === 'image' ? 'a JPG, PNG, WebP, GIF, AVIF or SVG image' : 'an image or an MP4/WebM video'}.`
  }
  if (f.size > UPLOAD_LIMIT) return `This file is ${fmtSize(f.size)}; the limit is 200 MB. Export a smaller version (for the web, 1920 pixels wide is plenty).`
  return ''
}

/** Where uploads are kept, in plain words, shown wherever files are uploaded. Fetched once per admin session. */
let storageInfo: Promise<MediaStorage | null> | null = null
export function useStorageInfo() {
  const [info, setInfo] = useState<MediaStorage | null>(null)
  useEffect(() => {
    storageInfo ??= api.storage().catch(() => null)
    void storageInfo.then(setInfo)
  }, [])
  return info
}

function UploadTab({ want, onPick }: { want: 'image' | 'video' | 'any'; onPick: (src: string) => void }) {
  const file = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [over, setOver] = useState(false)
  const storage = useStorageInfo()
  const accept = want === 'image' ? ACCEPT_IMAGE : want === 'video' ? `${ACCEPT_VIDEO},.gif` : ACCEPT
  const busy = progress !== null
  const take = async (files: FileList | null) => {
    const f = files?.[0]
    if (!f || busy) return
    const problem = uploadProblem(f, want)
    setError(problem)
    if (problem) return
    setProgress(0)
    try {
      const up = await api.uploadWithProgress(f, setProgress)
      toast(`Uploaded ${f.name}`)
      onPick(up.path)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setProgress(null)
      if (file.current) file.current.value = ''
    }
  }
  return (
    <div className="space-y-3">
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
        className={cx('grid place-items-center rounded-[16px] border-2 border-dashed px-6 py-14 text-center transition-colors', over ? 'border-indigo bg-indigo/5' : 'edge-20')}
      >
        <Icon name="upload" className="size-8 text-text-sub-2" />
        <p className="mt-3 mb-1 text-[14px] font-medium">{busy ? `Uploading… ${Math.round((progress ?? 0) * 100)}%` : 'Drag a file here, or choose one from your computer'}</p>
        {busy ? (
          <div className="mt-2 h-1.5 w-full max-w-[320px] overflow-hidden rounded-full shade-10" role="progressbar" aria-label="Upload progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((progress ?? 0) * 100)}>
            <div className="h-full rounded-full bg-indigo transition-[width]" style={{ width: `${(progress ?? 0) * 100}%` }} />
          </div>
        ) : (
          <p className="m-0 text-[12px] text-text-sub-2">{want === 'video' ? 'MP4 (H.264), M4V or WebM' : want === 'image' ? 'JPG, PNG, WebP, GIF, AVIF or SVG' : 'JPG, PNG, WebP, GIF, AVIF, SVG, MP4 or WebM'} · up to 200 MB. It is added to the Media Library too.</p>
        )}
        <input ref={file} type="file" accept={accept} className="hidden" onChange={(e) => void take(e.target.files)} />
        <Btn tone="primary" className="mt-5" disabled={busy} onClick={() => file.current?.click()}>
          Choose File
        </Btn>
      </div>
      {error && (
        <p role="alert" className="m-0 rounded-[12px] bg-[#e22020]/10 px-4 py-3 text-[13px] leading-[1.5] text-[#b01818] dark:text-[#ff8a8a]">
          {error}
        </p>
      )}
      {storage && !storage.persistent && <p className="m-0 rounded-[10px] bg-[#E08A00]/12 px-3 py-2 text-[12px] leading-[1.5] text-[#8a5200] dark:text-[#ffb547]">{storage.note}</p>}
    </div>
  )
}

function LinkTab({ want, allowEmbed, onPick }: { want: 'image' | 'video' | 'any'; allowEmbed?: boolean; onPick: (src: string) => void }) {
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState<LinkCheck | null>(null)
  const check = async () => {
    setBusy(true)
    setRes(null)
    setRes(await checkMediaLink(url, { allowEmbed, want }))
    setBusy(false)
  }
  const what = want === 'image' ? 'an image (ending in .jpg, .png, .webp…)' : want === 'video' ? 'a video file (ending in .mp4 or .webm)' : 'an image (.jpg, .png, .webp…) or a video file (.mp4, .webm)'
  return (
    <div className="max-w-[720px]">
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          void check()
        }}
      >
        <input
          autoFocus
          value={url}
          onChange={(e) => {
            setUrl(e.target.value)
            setRes(null)
          }}
          placeholder="https://…"
          className={cx(inputCls, 'min-w-0 flex-1')}
          aria-label="Media link"
        />
        <Btn type="submit" tone="primary" disabled={busy || !url.trim()}>
          {busy ? 'Checking…' : 'Check Link'}
        </Btn>
      </form>
      <p className="mt-2 mb-0 text-[12px] leading-[1.5] text-text-sub-2">
        Paste a direct link to {what}
        {allowEmbed && want !== 'image' ? ', or a YouTube or Vimeo link' : ''}. The media stays on the other website: if it is moved or deleted there, it disappears here too.
      </p>
      {res && !res.ok && (
        <p role="alert" className="mt-4 mb-0 rounded-[12px] bg-[#e22020]/10 px-4 py-3 text-[13px] leading-[1.5] text-[#b01818] dark:text-[#ff8a8a]">
          {res.error}
        </p>
      )}
      {res && res.ok && (
        <div className="mt-4 space-y-3">
          {res.kind === 'youtube' || res.kind === 'vimeo' ? (
            <div className="relative aspect-video w-full overflow-hidden rounded-[12px] bg-black">
              <iframe src={embedOf(res.src)!.embed} title="Video preview" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="absolute inset-0 size-full border-0" />
            </div>
          ) : res.kind === 'video' ? (
            <video src={res.src} controls muted playsInline className="max-h-[340px] w-full rounded-[12px] bg-black" />
          ) : (
            <div className="grid place-items-center rounded-[12px] checker bg-[length:16px_16px]">
              <img src={res.src} alt="" referrerPolicy="no-referrer" className="max-h-[340px] max-w-full object-contain" />
            </div>
          )}
          <p className="m-0 text-[12px] text-text-sub-1">✓ {res.detail}</p>
          {res.warning && <p className="m-0 rounded-[10px] bg-[#E08A00]/12 px-3 py-2 text-[12px] text-[#8a5200] dark:text-[#ffb547]">{res.warning}</p>}
          <Btn tone="primary" onClick={() => onPick(res.src)}>
            Use This Media
          </Btn>
        </div>
      )}
    </div>
  )
}

/** Kept for screens that only choose from the library (e.g. "Replace everywhere"). */
export function MediaPicker({ value, onPick, onClose, kind }: { value?: string; onPick: (path: string) => void; onClose: () => void; kind?: 'image' | 'video' }) {
  return <AddMediaDialog title="Choose media" value={value} want={kind ?? 'any'} onPick={onPick} onClose={onClose} />
}

/* The media field -------------------------------------------------------------------------------------------------- */

/**
 * One image or video on the site: a preview you can open larger, what it is, and plain actions — Add, Replace, Remove.
 * Removing leaves the spot empty (the site then shows nothing there, never a placeholder), and can be undone with
 * Restore: `restore` is a previously removed value kept with the content, `original` is what the site was built with.
 */
export function MediaField({
  value,
  onChange,
  original,
  restore,
  allowEmbed,
  want,
  label,
}: {
  value: string
  onChange: (v: string) => void
  original?: string
  restore?: string
  allowEmbed?: boolean
  want?: 'image' | 'video' | 'any'
  label?: string
}) {
  const [adding, setAdding] = useState(false)
  const [zoom, setZoom] = useState(false)
  const [meta, setMeta] = useState('')
  const [lastRemoved, setLastRemoved] = useState('')
  useEffect(() => setMeta(''), [value])
  const reference = value || restore || lastRemoved || original || ''
  const kindWanted = want ?? (reference ? (isVideoSrc(reference) || embedOf(reference) ? 'video' : 'image') : 'any')
  const noun = kindWanted === 'video' ? 'Video' : kindWanted === 'image' ? 'Image' : 'Media'
  const kind = mediaKindOf(value)
  const back = lastRemoved || restore || ''
  const remove = () => {
    setLastRemoved(value)
    onChange('')
    toast(`${noun} removed from this section. It will be gone from the website once you publish.`, 'ok', { label: 'Undo', run: () => onChange(value) })
  }
  return (
    <div className="rounded-[14px] border edge-10 bg-page/40 p-3">
      {label && <p className="m-0 mb-2 text-[12.5px] font-medium text-text-main">{label}</p>}
      {value ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <button type="button" onClick={() => setZoom(true)} title="Preview larger" className="group relative w-full shrink-0 cursor-zoom-in overflow-hidden rounded-[10px] border edge-10 sm:w-[168px]">
            <Thumb src={value} className="aspect-[4/3] w-full" />
            <span className="absolute inset-0 grid place-items-center bg-black/0 text-[12px] font-medium text-white opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100">Preview larger</span>
            {kind === 'image' && <img src={value} alt="" className="hidden" onLoad={(e) => setMeta(`${e.currentTarget.naturalWidth} × ${e.currentTarget.naturalHeight}`)} />}
            {kind === 'video' && <video src={value} preload="metadata" muted className="hidden" onLoadedMetadata={(e) => setMeta(`${e.currentTarget.videoWidth} × ${e.currentTarget.videoHeight} · ${fmtDuration(e.currentTarget.duration)}`)} />}
          </button>
          <div className="min-w-0 flex-1">
            <p className="m-0 truncate text-[13px] font-medium text-text-main" title={value}>
              {mediaName(value)}
            </p>
            <p className="m-0 mt-0.5 text-[12px] text-text-sub-2">
              {KIND_LABEL[kind]}
              {meta && ` · ${meta}`}
              {isExternal(value) && ' · linked from another website'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Btn size="sm" onClick={() => setAdding(true)}>
                <Icon name="restore" className="size-3.5" />
                Replace {noun}
              </Btn>
              <Btn size="sm" tone="ghost" onClick={remove}>
                <Icon name="trash" className="size-3.5" />
                Remove {noun}
              </Btn>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="grid aspect-[4/3] w-full shrink-0 place-items-center rounded-[10px] border border-dashed edge-20 text-text-sub-2 sm:w-[168px]">
            <Icon name={kindWanted === 'video' ? 'video' : 'image'} className="size-6 opacity-60" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="m-0 text-[13px] font-medium text-text-main">No {noun.toLowerCase()} here</p>
            <p className="m-0 mt-0.5 text-[12px] leading-[1.45] text-text-sub-2">Visitors won’t see {kindWanted === 'video' ? 'a video' : kindWanted === 'image' ? 'an image' : 'any media'} in this spot. Add one, or leave it empty.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Btn size="sm" tone="primary" onClick={() => setAdding(true)}>
                <Icon name="plus" className="size-3.5" />
                Add {noun}
              </Btn>
              {back && (
                <Btn size="sm" onClick={() => onChange(back)} title={mediaName(back)}>
                  <Icon name="restore" className="size-3.5" />
                  Restore removed {noun.toLowerCase()}
                </Btn>
              )}
              {original && original !== back && (
                <Btn size="sm" tone="ghost" onClick={() => onChange(original)} title={mediaName(original)}>
                  Restore original
                </Btn>
              )}
            </div>
          </div>
        </div>
      )}
      {value && original !== undefined && value !== original && original && (
        <p className="m-0 mt-2 text-[11.5px] text-text-sub-2">
          Changed from the original.{' '}
          <button type="button" className="cursor-pointer underline hover:text-text-main" onClick={() => onChange(original)}>
            Restore original
          </button>
        </p>
      )}
      {adding && (
        <AddMediaDialog
          title={value ? `Replace ${noun}` : `Add ${noun}`}
          value={value}
          want={kindWanted}
          allowEmbed={allowEmbed}
          onClose={() => setAdding(false)}
          onPick={(p) => {
            onChange(p)
            setAdding(false)
            toast(`${noun} ${value ? 'replaced' : 'added'}. Save or publish when you’re ready.`)
          }}
        />
      )}
      {zoom && value && <MediaPreview src={value} onClose={() => setZoom(false)} />}
    </div>
  )
}
