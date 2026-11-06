import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

type ScaledArtProps = {
  /** Size of the composition in design px. */
  width: number
  height: number
  className?: string
  children: ReactNode
}

/**
 * Renders a fixed-size decorative composition (laid out in design px) and
 * scales it down to fit the available width, keeping its aspect ratio.
 * At full width (desktop) the scale is 1, so the Figma layout is untouched.
 */
export function ScaledArt({ width, height, className = '', children }: ScaledArtProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setScale(Math.min(1, el.getBoundingClientRect().width / width))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])

  return (
    <div ref={ref} aria-hidden className={`relative w-full overflow-hidden ${className}`} style={{ aspectRatio: `${width} / ${height}` }}>
      <div className="absolute top-0 left-0 origin-top-left" style={{ width, height, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  )
}
