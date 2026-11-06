import type { CSSProperties } from 'react'

type AurelMarkProps = {
  width: number
  height: number
  color?: string
  className?: string
  style?: CSSProperties
  label?: string
}

/**
 * The Aurel "A" mark, filled with any colour.
 * Figma can't export the large/black copies of the mark, so this masks the
 * header logo (same shape and proportions) and fills it with `color`.
 */
export function AurelMark({ width, height, color = 'var(--c-mark)', className = '', style, label }: AurelMarkProps) {
  const mask = 'url(/assets/logo-mark.svg) center / 100% 100% no-repeat'
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`block ${className}`}
      style={{ width, height, backgroundColor: color, mask, WebkitMask: mask, ...style }}
    />
  )
}
