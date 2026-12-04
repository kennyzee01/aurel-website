import { useEffect, useRef, type CSSProperties } from 'react'
import { embedOf, embedUrl, isVideoSrc } from '../cms/media'
import type { Playback } from '../content/media'

/**
 * One piece of project media, whatever it is: an image or GIF (<img>), a video file (<video> with the given playback),
 * or a YouTube/Vimeo link (the platform's player). Nothing is rendered for an empty `src`.
 *
 * Autoplay follows the browser's rules: video starts muted (unmuted autoplay is refused by browsers, so a film set to
 * play with sound starts muted rather than not at all), never with reduced motion, and only while on screen.
 */
export function MediaView({
  src,
  poster,
  alt = '',
  pb,
  title,
  className = '',
  style,
  fit = 'cover',
  decorative = false,
}: {
  src: string
  poster?: string
  alt?: string
  pb: Required<Playback>
  title?: string
  className?: string
  style?: CSSProperties
  fit?: 'cover' | 'contain'
  /** Part of a moving or draggable surface: no pointer events, hidden from screen readers. */
  decorative?: boolean
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const autoplay = pb.autoplay && !reduced
  useEffect(() => {
    const v = ref.current
    if (!v || !autoplay) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        v.play().catch(() => {
          // Refused with sound: play muted instead.
          v.muted = true
          void v.play().catch(() => undefined)
        })
      } else if (!v.paused) v.pause()
    })
    io.observe(v)
    return () => io.disconnect()
  }, [autoplay, src])
  if (!src) return null
  const embed = embedOf(src)
  const objectFit = fit === 'contain' ? 'object-contain' : 'object-cover'
  if (embed)
    return (
      <iframe
        src={embedUrl(embed, { ...pb, autoplay })}
        title={title || alt || 'Video'}
        loading="lazy"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        aria-hidden={decorative || undefined}
        tabIndex={decorative ? -1 : undefined}
        className={`border-0 ${decorative ? 'pointer-events-none' : ''} ${className}`}
        style={style}
      />
    )
  if (isVideoSrc(src))
    return (
      <video
        ref={ref}
        src={src}
        poster={poster || undefined}
        muted={pb.muted || autoplay}
        loop={pb.loop}
        controls={pb.controls && !decorative}
        playsInline
        preload={autoplay ? 'auto' : 'metadata'}
        aria-label={decorative ? undefined : title || alt || undefined}
        aria-hidden={decorative || undefined}
        className={`${objectFit} ${decorative ? 'pointer-events-none' : ''} ${className}`}
        style={style}
      />
    )
  return <img src={src} alt={decorative ? '' : alt} loading="lazy" decoding="async" draggable={false} className={`${objectFit} ${className}`} style={style} />
}

export const isEmbed = (src: string) => !!embedOf(src)
