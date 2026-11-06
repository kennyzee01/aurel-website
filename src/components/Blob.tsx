type Shape = '10' | '11' | '12' | '13' | '14' | '15a' | '15b'
type Tone = 'white' | 'lavender' | 'dark'

type ShapeSpec = {
  box: [number, number]
  inner: [number, number]
  transform: string
  /** Bleed around the inner box so the blur filter isn't cut off (top right bottom left). */
  inset: string
}

// Geometry copied from the Figma vectors (Vector 10–15).
const SHAPES: Record<Shape, ShapeSpec> = {
  '10': { box: [403.195, 425.448], inner: [376, 400], transform: 'rotate(4.03deg)', inset: '-14.65% -15.63% -14.62% -15.48%' },
  '11': { box: [548.513, 548.86], inner: [376, 400], transform: 'rotate(44.41deg)', inset: '-14.65% -15.63% -14.62% -15.48%' },
  '12': { box: [1347.92, 448.143], inner: [1326.186, 355.774], transform: 'rotate(4.03deg)', inset: '-16.36% -4.41% -16.36% -4.39%' },
  '13': { box: [579.38, 557.743], inner: [323.125, 484.578], transform: 'rotate(50.44deg)', inset: '-6.36% -14.92% -12.01% -18.01%' },
  '14': { box: [495.645, 575.145], inner: [323.125, 484.578], transform: 'rotate(155.38deg) scaleY(-1)', inset: '-6.36% -14.92% -12.01% -18.01%' },
  '15a': { box: [2142, 199], inner: [199, 2142], transform: 'rotate(-90deg) scaleY(-1)', inset: '-2.05% -29.25% -2.72% -29.25%' },
  '15b': { box: [2299.465, 213.986], inner: [213.986, 2299.465], transform: 'rotate(-90deg) scaleY(-1)', inset: '-1.91% -27.2% -2.53% -27.2%' },
}

type BlobProps = {
  shape: Shape
  tone: Tone
  left?: number | '50%'
  right?: number
  top?: number
  bottom?: number
  className?: string
}

/**
 * Soft blurred background shape. Purely decorative.
 * Anchored to the nearest section edges, so the composition holds at any width.
 */
export function Blob({ shape, tone, left, right, top, bottom, className = '' }: BlobProps) {
  const s = SHAPES[shape]
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute flex items-center justify-center ${className}`}
      style={{ left, right, top, bottom, width: s.box[0], height: s.box[1], translate: left === '50%' ? '-50% 0' : undefined }}
    >
      <div className="relative flex-none" style={{ width: s.inner[0], height: s.inner[1], transform: s.transform }}>
        <div className="absolute" style={{ inset: s.inset }}>
          <img alt="" src={`/assets/blobs/${tone}-${shape}.svg`} className="block size-full max-w-none" />
        </div>
      </div>
    </div>
  )
}

type BlobSetProps = {
  tone: Tone
  /** Distance of the bottom-left sweep (shape 12) from the section's bottom edge, from Figma. */
  bottom: number
  /** Shapes to leave out (some sections omit one). */
  omit?: Shape[]
  className?: string
}

/**
 * The standard five-blob arrangement repeated across most sections:
 * a bottom-left sweep (12), two bottom-right (11, 10), one top-right (13), one left (14).
 * Right-hand shapes are anchored to the right edge so they stay visible on narrow screens.
 */
export function BlobSet({ tone, bottom, omit = [], className }: BlobSetProps) {
  const show = (s: Shape) => !omit.includes(s)
  return (
    <>
      {show('12') && <Blob shape="12" tone={tone} left={-64.83} bottom={bottom} className={className} />}
      {show('11') && <Blob shape="11" tone={tone} right={-117.51} bottom={bottom - 116.72} className={className} />}
      {show('13') && <Blob shape="13" tone={tone} right={-196.38} top={0} className={className} />}
      {show('14') && <Blob shape="14" tone={tone} left={-237.18} top={172.12} className={className} />}
      {show('10') && <Blob shape="10" tone={tone} right={-218.2} bottom={bottom + 6.69} className={className} />}
    </>
  )
}
