import { useState, type CSSProperties } from 'react'

/**
 * Interactive views of the residential electrical plan (public/assets/electrical-plan.png, 1774 × 887).
 * Nothing here is drawn or invented: the loupe only pans and zooms the real drawing, and the circuit layers are
 * the drawing's own colour-coded linework, extracted from it by colour (public/assets/engineering/plan-layer-*.png).
 */

export const PLAN = { src: '/assets/electrical-plan.png', width: 1774, height: 887 }

/** A point on the plan, in % of its width and height, and a zoom factor. */
export type Focus = { x: number; y: number; zoom: number }

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** Pans and zooms the plan so `focus` sits in the middle, without ever showing past the drawing's edges. */
export function PlanLoupe({ focus, label, className = '' }: { focus: Focus; label: string; className?: string }) {
  const half = 50 / focus.zoom
  const cx = clamp(focus.x, half, 100 - half)
  const cy = clamp(focus.y, half, 100 - half)
  return (
    <div className={`relative overflow-hidden rounded-[20px] border border-fg/[0.08] plan-glow bg-white ${className}`} style={{ aspectRatio: `${PLAN.width} / ${PLAN.height}` }}>
      <img
        src={PLAN.src}
        alt={label}
        width={PLAN.width}
        height={PLAN.height}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="absolute inset-0 size-full max-w-none transition-transform duration-[900ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
        style={{ transform: `scale(${focus.zoom}) translate(${50 - cx}%, ${50 - cy}%)` }}
      />
    </div>
  )
}

/** A drawing sheet shown through the loupe: path and pixel size. */
export type Sheet = { src: string; width: number; height: number }

/**
 * Like PlanLoupe, for any other drawing: the same frame (the plan's proportions, so views of different sheets line
 * up) showing `sheet` at `focus`. Zoom 1 fits the sheet's width to the frame; the view never shows past its edges.
 */
export function SheetLoupe({ sheet, focus, label, className = '' }: { sheet: Sheet; focus: Focus; label: string; className?: string }) {
  const a = sheet.width / sheet.height
  const frameH = PLAN.height / PLAN.width
  const z = Math.max(focus.zoom, a * frameH) // never smaller than the frame
  // Offsets in frame widths, then as % of the image's own box (width for x, height for y).
  const tx = clamp(0.5 - (focus.x / 100) * z, 1 - z, 0)
  const ty = clamp(frameH / 2 - ((focus.y / 100) * z) / a, frameH - z / a, 0)
  return (
    <div className={`relative overflow-hidden rounded-[20px] border border-fg/[0.08] plan-glow bg-white ${className}`} style={{ aspectRatio: `${PLAN.width} / ${PLAN.height}` }}>
      <img
        src={sheet.src}
        alt={label}
        width={sheet.width}
        height={sheet.height}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="absolute top-0 left-0 h-auto w-full max-w-none origin-top-left"
        style={{ transform: `translate(${(tx * 100).toFixed(3)}%, ${(ty * a * 100).toFixed(3)}%) scale(${z})` }}
      />
    </div>
  )
}

type Layer = 'all' | 'lighting' | 'socket' | 'ac' | 'board'

/** The legend entries, exactly as the drawing defines them. */
const LAYERS: Array<{ id: Layer; label: string; swatch?: string; note: string }> = [
  { id: 'all', label: 'Full drawing', note: 'The complete plan, as issued.' },
  { id: 'lighting', label: 'Lighting circuit', swatch: '#e22020', note: 'Red runs: the lighting circuits. Fittings and symbols drawn in red are highlighted with them.' },
  { id: 'socket', label: 'Socket circuit', swatch: '#1e50e6', note: 'Blue runs: the socket circuits. Exhaust fan symbols, also drawn in blue, are highlighted with them.' },
  { id: 'ac', label: 'AC circuit', swatch: '#12a028', note: 'Green runs: the dedicated AC circuits.' },
  { id: 'board', label: 'Distribution board', note: 'Every circuit starts at the distribution board (DB).' },
]

/** Where the "DB" box sits on the plan, in %. */
const BOARD = { x: 31.3, y: 77.8 }

/**
 * The plan with its circuits separable. Choosing a circuit fades the rest of the drawing back and lifts that
 * circuit's own linework, so the routing can be followed. On narrow screens the drawing keeps a readable width
 * and scrolls sideways.
 */
export function CircuitExplorer({ id = 'circuits' }: { id?: string }) {
  const [layer, setLayer] = useState<Layer>('all')
  const current = LAYERS.find((l) => l.id === layer)!
  const dim = layer !== 'all'

  return (
    <div>
      <div role="radiogroup" aria-label="Show a part of the drawing" className="flex flex-wrap gap-2">
        {LAYERS.map((l) => {
          const on = l.id === layer
          return (
            <button
              key={l.id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-controls={id}
              onClick={() => setLayer(l.id)}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border px-4 text-[14px] leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo ${
                on ? 'border-text-main bg-deep text-white' : 'border-fg/15 bg-surface text-text-sub-1 hover:border-fg/40 hover:text-text-main'
              }`}
            >
              {l.swatch ? (
                <span aria-hidden className="h-0 w-5 border-t-2 border-dashed" style={{ borderColor: l.swatch }} />
              ) : l.id === 'board' ? (
                <span aria-hidden className={`grid h-3.5 w-5 place-items-center rounded-[2px] border text-[7px] leading-none font-bold ${on ? 'border-white' : 'border-[#e22020] text-[#e22020]'}`}>
                  DB
                </span>
              ) : null}
              {l.label}
            </button>
          )
        })}
      </div>

      <div className="mt-6 -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0" tabIndex={0} role="group" aria-label="Electrical floor plan (scroll sideways on small screens)">
        <div id={id} className="relative min-w-[680px] overflow-hidden rounded-[16px] border border-fg/[0.08] plan-glow bg-white" style={{ aspectRatio: `${PLAN.width} / ${PLAN.height}` }}>
          <img
            src={PLAN.src}
            alt="Electrical floor plan of a home, with lighting, socket and AC circuits running from a distribution board, and a symbol legend."
            width={PLAN.width}
            height={PLAN.height}
            loading="lazy"
            decoding="async"
            draggable={false}
            className={`absolute inset-0 size-full transition-[opacity,filter] duration-500 ${dim ? 'opacity-25 grayscale' : ''}`}
          />
          {(['lighting', 'socket', 'ac'] as const).map((l) => (
            <img
              key={l}
              src={`/assets/engineering/plan-layer-${l}.png`}
              alt=""
              aria-hidden
              loading="lazy"
              decoding="async"
              draggable={false}
              className={`pointer-events-none absolute inset-0 size-full transition-opacity duration-500 ${layer === l ? 'opacity-100' : 'opacity-0'}`}
            />
          ))}
          <span
            aria-hidden
            className={`pointer-events-none absolute w-[7%] -translate-1/2 transition-opacity duration-500 ${layer === 'board' ? 'opacity-100' : 'opacity-0'}`}
            style={{ left: `${BOARD.x}%`, top: `${BOARD.y}%` } as CSSProperties}
          >
            <span className="plan-pulse block aspect-square w-full rounded-full border-2 border-[#e22020] bg-[#e22020]/10" />
          </span>
        </div>
      </div>
      <p aria-live="polite" className="mt-4 max-w-[48rem] text-[14px] leading-[1.55] text-text-sub-1">
        {current.note}
      </p>
    </div>
  )
}
