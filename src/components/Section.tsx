import type { CSSProperties, ReactNode } from 'react'

type SectionProps = {
  id?: string
  /** Desktop section height in px, taken from the Figma frame. */
  height: number
  className?: string
  children: ReactNode
}

/**
 * Mobile-first section band.
 * - Below `xl` the content flows normally and the band grows to fit it.
 * - From `xl` up, the band takes its Figma height and centres a 1440px stage,
 *   so children can use exact Figma coordinates via `xl:` classes.
 */
export function Section({ id, height, className = '', children }: SectionProps) {
  return (
    <section
      id={id}
      className={`relative overflow-hidden xl:h-(--section-h) ${className}`}
      style={{ '--section-h': `${height}px` } as CSSProperties}
    >
      <div className="relative w-full xl:absolute xl:inset-y-0 xl:left-1/2 xl:w-[1440px] xl:-translate-x-1/2">{children}</div>
    </section>
  )
}
