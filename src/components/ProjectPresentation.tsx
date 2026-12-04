import type { Presentation } from '../content/studio/types'

/**
 * A project's presentation image (a finished board or presentation of the whole design), shown whole: never cropped,
 * at its own proportions, as wide as the page allows. Nothing is rendered without one.
 */
export function ProjectPresentation({ p, name, className = '' }: { p?: Presentation; name: string; className?: string }) {
  if (!p?.src) return null
  return (
    <figure className={`m-0 ${className}`}>
      <img
        src={p.src}
        alt={p.alt || `The ${name} project presentation.`}
        width={p.w}
        height={p.h}
        loading="lazy"
        decoding="async"
        className="mx-auto block h-auto w-full max-w-[1600px]"
      />
    </figure>
  )
}
