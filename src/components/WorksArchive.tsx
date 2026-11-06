import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { DISCIPLINES } from '../content/projects'
import { coverOf, imagesOf, type WorkImage, type WorkItem } from '../content/works'

/*
  The Works archive: an editorial gallery of single works and collections (content/works.ts), and a full-screen
  viewer for them. The gallery flows in columns so every piece keeps its own proportions; tall screens sit on a
  quiet mat so they never tower over the column. A collection shows as one piece (its cover, or its first screens
  side by side) and opens as a sequence with arrows and a counter.
*/

const PORTRAIT = 1.3
const tall = (i: WorkImage) => i.height / i.width > PORTRAIT
const ratio = (i: WorkImage) => `${i.width} / ${i.height}`

/** One image, or a clearly labelled placeholder when it has no file yet. */
function Picture({ image, eager = false, className = '', fit = 'cover', title }: { image: WorkImage; eager?: boolean; className?: string; fit?: 'cover' | 'contain'; title?: string }) {
  if (!image.src)
    return (
      <span
        role="img"
        aria-label={image.alt}
        className={`flex flex-col items-center justify-center gap-2 border border-dashed border-fg/20 bg-tint-2 text-center ${className}`}
        style={{ aspectRatio: ratio(image) }}
      >
        <span className="font-mono text-[10.5px] tracking-[0.2em] text-text-sub-2 uppercase">Placeholder</span>
        {title && <span className="px-6 text-[13px] text-text-sub-1">{title} — image to come</span>}
      </span>
    )
  return (
    <img
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className={`block ${fit === 'contain' ? 'object-contain' : 'object-cover'} ${className}`}
      style={{ background: image.bg }}
    />
  )
}

/** A work as it sits in the gallery: its image (or a collection's first screens), then a quiet caption. */
function Piece({ w, n, eager, onOpen }: { w: WorkItem; n: number; eager: boolean; onOpen: () => void }) {
  const images = imagesOf(w)
  const cover = coverOf(w)
  const group = w.type === 'group'
  // A collection of screens without its own cover shows its first three side by side.
  const trio = group && !w.cover && images.length > 1 && images.every(tall)
  const accent = DISCIPLINES[w.division].accent
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-label={`Open ${w.title}${group ? `, a collection of ${images.length} images` : ''}`}
      className="group block w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-indigo"
    >
      <span className="relative block overflow-hidden rounded-[6px]">
        {trio ? (
          <span className="flex aspect-[4/3] items-center justify-center gap-[4%] bg-tint-2 px-[8%]">
            {images.slice(0, 3).map((im, i) => (
              <Picture
                key={im.src ?? i}
                image={im}
                eager={eager}
                className="h-[78%] w-auto rounded-[4px] shadow-[0_18px_40px_-24px_rgba(0,0,16,0.45)] transition-transform duration-700 ease-[cubic-bezier(0.2,0,0,1)] group-hover:-translate-y-1"
              />
            ))}
          </span>
        ) : tall(cover) && cover.src ? (
          <span className="flex aspect-[4/5] items-center justify-center bg-tint-2">
            <Picture image={cover} eager={eager} className="h-[84%] w-auto rounded-[4px] shadow-[0_18px_40px_-24px_rgba(0,0,16,0.45)] transition-transform duration-700 ease-[cubic-bezier(0.2,0,0,1)] group-hover:-translate-y-1" />
          </span>
        ) : (
          <Picture image={cover} eager={eager} title={w.title} className="h-auto w-full transition-transform duration-700 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.015]" />
        )}
      </span>
      <span className="mt-4 flex items-baseline gap-3">
        <span className="flex shrink-0 items-center gap-1.5 font-mono text-[10.5px] leading-none text-text-sub-2">
          <span aria-hidden className="size-1.5 rounded-full" style={{ background: accent }} />
          {String(n).padStart(2, '0')}
        </span>
        <span className="min-w-0 text-[15px] leading-[1.35] font-medium tracking-[-0.01em] text-text-main">{w.title}</span>
        {group && <span className="ml-auto shrink-0 font-mono text-[10.5px] leading-none text-text-sub-2">{images.length} images</span>}
      </span>
    </button>
  )
}

/** The gallery: flowing columns, generous space, every piece at its own proportions. */
export function WorksGallery({ works }: { works: WorkItem[] }) {
  const [open, setOpen] = useState<WorkItem | null>(null)
  return (
    <>
      <ul className="list-none columns-1 gap-x-10 p-0 sm:columns-2 lg:columns-3 lg:gap-x-14">
        {works.map((w, i) => (
          <li key={w.id} className="cs-enter mb-16 break-inside-avoid md:mb-20" style={{ '--d': `${Math.min(i, 6) * 80}ms` } as CSSProperties}>
            <Piece w={w} n={i + 1} eager={i < 3} onOpen={() => setOpen(w)} />
          </li>
        ))}
      </ul>
      {open && <WorkViewer work={open} onClose={() => setOpen(null)} />}
    </>
  )
}

/**
 * Full-screen viewer: the image centred at its own proportions, the title and (for a collection) a counter above it.
 * Close with the button, a click outside the image, or Escape; arrows (buttons, keys or a swipe) move through a
 * collection. The page underneath keeps its scroll position and filter, and focus returns to the piece that opened it.
 */
function WorkViewer({ work, onClose }: { work: WorkItem; onClose: () => void }) {
  const images = imagesOf(work)
  const many = images.length > 1
  const [at, setAt] = useState(0)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const touch = useRef<number | null>(null)
  const go = useCallback((d: number) => setAt((a) => (a + d + images.length) % images.length), [images.length])
  const image = images[at]
  const accent = DISCIPLINES[work.division].accent

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' && many) go(1)
      else if (e.key === 'ArrowLeft' && many) go(-1)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      root.style.overflow = prev
      opener?.focus?.({ preventScroll: true })
    }
  }, [go, many, onClose])

  // Load the neighbours ahead, so moving through a collection is instant.
  useEffect(() => {
    if (!many) return
    ;[images[(at + 1) % images.length], images[(at - 1 + images.length) % images.length]].forEach((im) => {
      if (im.src) new Image().src = im.src
    })
  }, [at, images, many])

  const round =
    'flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-white/40 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
  const stop = (e: React.SyntheticEvent) => e.stopPropagation()

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${work.title}${many ? `, image ${at + 1} of ${images.length}` : ''}`}
      className="lb-in fixed inset-0 z-[100] flex flex-col bg-[#05050f]/95 text-white"
      onClick={onClose}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null || !many) return
        const dx = e.changedTouches[0].clientX - touch.current
        touch.current = null
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
      }}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
        <p className="m-0 flex min-w-0 items-center gap-3" onClick={stop}>
          <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ background: accent }} />
          <span className="truncate text-[14px] font-medium sm:text-[15px]">{work.title}</span>
          {many && (
            <span className="shrink-0 font-mono text-[11px] text-white/55" aria-live="polite">
              {at + 1} / {images.length}
            </span>
          )}
        </p>
        <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close" className={round}>
          <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
            <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-6 sm:px-20 sm:pb-10">
        <div key={at} className="lb-in flex size-full items-center justify-center">
          <span onClick={stop} className="contents">
            {image.src ? (
              <img src={image.src} alt={image.alt} draggable={false} onClick={stop} className="max-h-full max-w-full rounded-[4px] object-contain" style={{ background: image.bg, aspectRatio: ratio(image) }} />
            ) : (
              <span onClick={stop} className="block max-h-full w-full max-w-[56rem]">
                <Picture image={image} title={work.title} className="w-full rounded-[4px] border-white/25 bg-white/[0.04] [&_span]:text-white/60" />
              </span>
            )}
          </span>
        </div>
        {many && (
          <>
            <button type="button" onClick={(e) => (stop(e), go(-1))} aria-label="Previous image" className={`${round} absolute top-1/2 left-4 hidden -translate-y-1/2 sm:flex`}>
              <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
                <path d="m15 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button type="button" onClick={(e) => (stop(e), go(1))} aria-label="Next image" className={`${round} absolute top-1/2 right-4 hidden -translate-y-1/2 sm:flex`}>
              <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
                <path d="m9 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </>
        )}
      </div>
      {many && (
        <div className="flex justify-center gap-3 pb-5 sm:hidden">
          <button type="button" onClick={(e) => (stop(e), go(-1))} aria-label="Previous image" className={round}>
            <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
              <path d="m15 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" onClick={(e) => (stop(e), go(1))} aria-label="Next image" className={round}>
            <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
              <path d="m9 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
    </div>,
    document.body,
  )
}
