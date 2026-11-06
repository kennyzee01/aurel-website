import type { CSSProperties } from 'react'
import type { Artefact, BoardBreakdown as Board } from '../content/projects'
import { Reveal } from './CaseStudyKit'
import { text } from './PageKit'

/*
  A distribution board, taken apart on its own drawing: the complete board, then each circuit group with the rest of
  the sheet washed back, then everything together again. The pictures are crops of the plotted sheet (nothing is
  redrawn); callouts are numbered markers at % positions on the crop, each matched to a line of text.
*/

const n2 = (i: number) => String(i).padStart(2, '0')

/** A whole sheet, panned and zoomed onto `focus` (the same framing as the case study's details). */
function Focused({ a }: { a: Artefact }) {
  const f = a.focus ?? { x: 50, y: 50, zoom: 1 }
  const half = 50 / f.zoom
  const cx = Math.min(100 - half, Math.max(half, f.x))
  const cy = Math.min(100 - half, Math.max(half, f.y))
  return (
    <span className="relative block overflow-hidden rounded-[10px] border border-fg/[0.08] plan-glow bg-white" style={{ aspectRatio: `${a.width} / ${a.height}` }}>
      <img
        src={a.src}
        alt={a.alt}
        width={a.width}
        height={a.height}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="absolute inset-0 size-full max-w-none"
        style={{ transformOrigin: '0 0', transform: `scale(${f.zoom}) translate(${-(cx - half)}%, ${-(cy - half)}%)` }}
      />
    </span>
  )
}

export function BoardBreakdown({ board }: { board: Board }) {
  return (
    <div>
      <nav aria-label="Steps of the board breakdown" className="flex flex-wrap gap-2">
        {board.steps.map((s, i) => (
          <a
            key={s.id}
            href={`#board-${s.id}`}
            className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-fg/15 bg-card px-4 text-[14px] leading-none text-text-sub-1 transition-colors hover:border-fg/40 hover:text-text-main focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B211]"
          >
            <span aria-hidden className="font-mono text-[10px]" style={{ color: s.colour }}>
              {n2(i + 1)}
            </span>
            {s.label}
          </a>
        ))}
      </nav>

      <ol className="m-0 mt-12 list-none space-y-20 p-0 md:mt-16 md:space-y-28">
        {board.steps.map((s, i) => (
          <li key={s.id} id={`board-${s.id}`} className="scroll-mt-24">
            <Reveal className="grid gap-8 lg:grid-cols-12 lg:gap-x-10">
              <div className="min-w-0 lg:col-span-4">
                <p className={`m-0 flex items-center gap-3 ${text.mono} text-text-sub-2`}>
                  <span style={{ color: s.colour }}>{n2(i + 1)}</span>
                  <span aria-hidden className="h-px w-8" style={{ background: s.colour }} />
                  {s.label}
                </p>
                <h3 className="mt-5 mb-0 text-[clamp(1.5rem,1.2rem+1vw,2rem)] leading-[1.15] font-medium tracking-[-0.02em]">{s.heading}</h3>
                <p className="mt-4 mb-0 text-[15px] leading-[1.65] text-text-sub-1">{s.text}</p>
                {s.callouts && (
                  <ol className="mt-6 list-none border-t border-fg/10 p-0">
                    {s.callouts.map((c, k) => (
                      <li key={c.text} className="flex gap-3 border-b border-fg/10 py-3 text-[14px] leading-[1.5]">
                        <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full font-mono text-[10px] text-white" style={{ background: s.colour }}>
                          {k + 1}
                        </span>
                        {c.text}
                      </li>
                    ))}
                  </ol>
                )}
                {s.note && <p className="mt-6 mb-0 rounded-[10px] border border-dashed border-fg/20 bg-card p-4 text-[13px] leading-[1.55] text-text-sub-1">{s.note}</p>}
              </div>

              <div className="min-w-0 lg:col-span-8">
                <figure className="m-0">
                  <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0" tabIndex={0} role="group" aria-label={`${s.label}: ${board.source} (scroll sideways on small screens)`}>
                    <div className="relative min-w-[640px] overflow-hidden rounded-[16px] border border-fg/[0.08] plan-glow bg-white" style={{ aspectRatio: `${s.width ?? board.width} / ${s.height ?? board.height}` }}>
                      <img
                        src={`${s.base}-2400.webp`}
                        srcSet={`${s.base}-1200.webp 1200w, ${s.base}-2400.webp 2400w`}
                        sizes="(min-width: 1024px) 66vw, 640px"
                        alt={s.alt}
                        width={s.width ?? board.width}
                        height={s.height ?? board.height}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="absolute inset-0 size-full"
                      />
                      {s.callouts?.map((c, k) => (
                        <span
                          key={c.text}
                          aria-hidden
                          className="absolute grid size-7 -translate-1/2 place-items-center rounded-full border-2 border-white font-mono text-[11px] text-white shadow-[0_1px_4px_rgba(0,0,16,0.25)]"
                          style={{ left: `${c.x}%`, top: `${c.y}%`, background: s.colour } as CSSProperties}
                        >
                          {k + 1}
                        </span>
                      ))}
                    </div>
                  </div>
                  <figcaption className={`mt-3 ${text.mono} text-[10px] text-text-sub-2`}>{board.source}</figcaption>
                </figure>
                {s.detail && (
                  <figure className="m-0 mt-8 grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_14rem]">
                    <Focused a={s.detail} />
                    <figcaption className="text-[13px] leading-[1.55] text-text-sub-1">
                      <span className="font-medium text-text-main">{s.detail.title}.</span> {s.detail.caption}
                    </figcaption>
                  </figure>
                )}
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  )
}
