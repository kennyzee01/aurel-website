import type { AriaAttributes, CSSProperties, ElementType, ReactNode } from 'react'
import { useReveal } from './useReveal'

/** Shared building blocks for case-study pages. */

export const wrap = 'mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-10 xl:px-[100px]'

type Variant = 'up' | 'fade' | 'pop' | 'clip'

type RevealProps = {
  as?: 'div' | 'figure' | 'li' | 'p' | 'span' | 'ol' | 'dl' | 'header'
  delay?: number
  variant?: Variant
  className?: string
  style?: CSSProperties
  id?: string
  children?: ReactNode
} & AriaAttributes

/** Fades/slides its content in once, when it first scrolls into view. Shown immediately with reduced motion. */
export function Reveal({ as = 'div', delay = 0, variant = 'up', className = '', style, children, ...rest }: RevealProps) {
  const ref = useReveal<HTMLElement>()
  const Tag = as as ElementType
  return (
    <Tag ref={ref} data-variant={variant} className={`cs-reveal ${className}`} style={{ ...style, '--d': `${delay}ms` } as CSSProperties} {...rest}>
      {children}
    </Tag>
  )
}

type ImgProps = {
  /** Asset base name; files are `${base}${name}-${width}.webp`. Leave undefined to show the placeholder. */
  name?: string
  /** Available widths, smallest first. */
  widths: number[]
  alt: string
  /** Intrinsic size (any unit), used for the aspect ratio before the image loads. */
  width: number
  height: number
  sizes: string
  eager?: boolean
  className?: string
  /** Stable asset id, shown on the placeholder until the real image is connected. */
  asset?: string
  base?: string
}

/** Responsive WebP image. Falls back to a labelled placeholder of the same proportions if `name` is not set. */
export function Img({ name, widths, alt, width, height, sizes, eager = false, className = '', asset, base = '/assets/savora/' }: ImgProps) {
  if (!name) return <Placeholder asset={asset ?? 'IMAGE'} label={alt} ratio={`${width} / ${height}`} className={className} />
  const src = (w: number) => `${base}${name}-${w}.webp`
  return (
    <img
      src={src(widths[0])}
      srcSet={widths.map((w) => `${src(w)} ${w}w`).join(', ')}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className={className}
    />
  )
}

/** A deliberate stand-in for an image that is not available yet: keeps the layout and names the asset to supply. */
export function Placeholder({ asset, label, ratio, className = '' }: { asset: string; label: string; ratio: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={`${label} (image to come)`}
      className={`relative flex flex-col justify-between overflow-hidden bg-sv-blush p-4 text-sv-brown ${className}`}
      style={{ aspectRatio: ratio, backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 22px, rgba(255,255,255,0.35) 22px 44px)' }}
    >
      <span className="font-mono text-[10px] tracking-[0.18em] uppercase">{asset}</span>
      <span className="max-w-[28ch] text-[13px] leading-[1.4] text-sv-brown/70">{label}</span>
    </div>
  )
}

type PhoneProps = {
  /** Screen asset name (exported at 430 and 860px wide, 430 × 932 pt). */
  name?: string
  alt: string
  className?: string
  sizes?: string
  eager?: boolean
  asset?: string
  /** Overlays positioned over the screen, e.g. annotation markers. */
  children?: ReactNode
}

/** An iPhone-proportioned device frame. The exported screens already include the status bar and Dynamic Island. */
export function Phone({ name, alt, className = '', sizes = '(min-width: 1024px) 420px, 78vw', eager, asset, children }: PhoneProps) {
  return (
    <div className={`@container ${className}`}>
      <div className="rounded-[14.6cqw] bg-[#151313] p-[2.4cqw] shadow-[0_60px_100px_-50px_rgba(47,13,6,0.6),0_24px_40px_-30px_rgba(47,13,6,0.35)] ring-1 ring-black/20">
        <div className="relative">
          <Img name={name} widths={[430, 860]} width={430} height={932} alt={alt} sizes={sizes} eager={eager} asset={asset} className="block h-auto w-full rounded-[12.2cqw]" />
          {children}
        </div>
      </div>
    </div>
  )
}

/** A numbered annotation dot, placed in % over an image. Paired with a numbered note in the text. */
export function Marker({ n, x, y, delay = 0 }: { n: number | string; x: number; y: number; delay?: number }) {
  return (
    <Reveal
      as="span"
      variant="pop"
      delay={delay}
      aria-hidden
      className="absolute z-10 -mt-3.5 -ml-3.5 grid size-7 place-items-center rounded-full bg-sv-brown text-[12px] font-semibold text-white shadow-[0_0_0_5px_rgba(237,64,31,0.35)]"
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      {n}
    </Reveal>
  )
}

/** Small numbered section label, e.g. "04 — The core idea". */
export function SectionLabel({ n, children, light = false }: { n?: string; children: ReactNode; light?: boolean }) {
  return (
    <p className={`flex items-center gap-3 font-mono text-[11px] leading-none tracking-[0.2em] uppercase ${light ? 'text-white/70' : 'text-sv-brown/70'}`}>
      {n && <span className={light ? 'text-white' : 'text-sv-brown'}>{n}</span>}
      {n && <span aria-hidden className={`h-px w-8 ${light ? 'bg-white/40' : 'bg-sv-brown/30'}`} />}
      <span>{children}</span>
    </p>
  )
}

/** Editorial figure caption. */
export function Caption({ fig, children, light = false, className = '' }: { fig: string; children: ReactNode; light?: boolean; className?: string }) {
  return (
    <figcaption className={`flex gap-3 text-[13px] leading-[1.5] ${light ? 'text-white/65' : 'text-sv-brown/65'} ${className}`}>
      <span className={`shrink-0 font-mono text-[11px] leading-[1.75] tracking-[0.12em] uppercase ${light ? 'text-white' : 'text-sv-brown'}`}>Fig. {fig}</span>
      <span className="max-w-[60ch]">{children}</span>
    </figcaption>
  )
}
