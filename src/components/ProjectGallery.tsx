import { Reveal } from './CaseStudyKit'
import { SectionHead, wrap } from './PageKit'
import { Framed } from './Device'
import { MediaView, isEmbed } from './ProjectMedia'
import { GALLERY_PLAYBACK, playback, type GalleryItem } from '../content/media'

/** Alternating widths and offsets, as the case studies' editorial galleries lay out their figures. */
const SPANS = ['lg:col-span-7', 'lg:col-span-5 lg:mt-[18%]', 'lg:col-span-5', 'lg:col-span-7']

/** A gallery's figures: images, GIFs, videos and YouTube/Vimeo films, each with its caption. */
export function GalleryFigures({ items, captionClass = 'text-text-sub-1' }: { items: GalleryItem[]; captionClass?: string }) {
  const shown = items.filter((m) => m.src)
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
      {shown.map((m, i) => (
        <Reveal key={`${m.src}-${i}`} variant="clip" delay={(i % 3) * 120} className={shown.length === 1 ? 'sm:col-span-2 lg:col-span-12' : SPANS[i % 4]}>
          <figure className="m-0">
            {isEmbed(m.src) ? (
              <div className="relative aspect-video overflow-hidden bg-black">
                <MediaView src={m.src} alt={m.alt} title={m.caption} pb={playback(m, GALLERY_PLAYBACK)} className="absolute inset-0 size-full" />
              </div>
            ) : (
              <Framed>
                <MediaView src={m.src} poster={m.poster} alt={m.alt} title={m.caption} pb={playback(m, GALLERY_PLAYBACK)} className="block h-auto w-full" />
              </Framed>
            )}
            {m.caption && <figcaption className={`mt-4 max-w-[60ch] text-[13px] leading-[1.5] ${captionClass}`}>{m.caption}</figcaption>}
          </figure>
        </Reveal>
      ))}
    </div>
  )
}

/**
 * A project's gallery at the end of its case study (Savora, Engineering and the shared project template; the Studio
 * template draws its own in its colours). Left out entirely when the project has none.
 */
export function ProjectGallery({ items, title, n }: { items?: GalleryItem[]; title: string; n?: string }) {
  if (!items?.some((m) => m.src)) return null
  return (
    <section aria-labelledby="project-gallery" className="bg-surface">
      <div className={`${wrap} py-24 md:py-32`}>
        <SectionHead n={n} label="Gallery" title={title} id="project-gallery" />
        <div className="mt-14 lg:mt-20">
          <GalleryFigures items={items} />
        </div>
      </div>
    </section>
  )
}
