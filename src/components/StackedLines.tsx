type StackedLinesProps = {
  /** Which three-line graphic: 443px, 782px or full-width (white). */
  variant: 'short' | 'medium' | 'full-white'
}

// Design width, and the cap used on narrow screens.
const SIZES = {
  short: 'min(443px, 75%)',
  medium: 'min(782px, 92%)',
  'full-white': '1479px',
} as const

/** Three horizontal rules near the top-left of the closing sections. */
export function StackedLines({ variant }: StackedLinesProps) {
  return (
    <div aria-hidden className="pointer-events-none absolute top-10 left-[-18px] h-[52px] md:top-[89px]" style={{ width: SIZES[variant] }}>
      <div className="absolute inset-[-1.92%_0_0_0]">
        <img alt="" src={`/assets/lines-${variant}.svg`} className="block size-full max-w-none" />
      </div>
    </div>
  )
}
