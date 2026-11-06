import { Button } from '../components/Button'
import { Enter, Words, enter } from '../components/Motion'
import { ProjectCard, text, wrap } from '../components/PageKit'
import { findProject } from '../content/projects'
import type { Block } from './doc'
import { embedOf, isVideoSrc } from './media'

/*
  Content blocks added from the admin. Each is drawn with the site's own type scale, colours (theme tokens, so light and
  dark both work) and entrance language (Motion.tsx), so an added section sits with the built ones rather than looking
  bolted on.
*/

type Media = { src?: string; alt?: string; caption?: string }
type Item = { title?: string; text?: string }
type Metric = { figure?: string; label?: string; note?: string }

const str = (v: unknown) => (typeof v === 'string' ? v : '')
const arr = <T,>(v: unknown) => (Array.isArray(v) ? (v as T[]) : [])
function MediaView({ m, className = '' }: { m: Media; className?: string }) {
  const src = str(m.src)
  // No media chosen (or removed in the admin): the section simply goes without it.
  if (!src) return null
  const embed = embedOf(src)
  return (
    <figure className={`m-0 ${className}`}>
      {embed ? (
        <div className="relative aspect-video overflow-hidden rounded-[20px] bg-black md:rounded-[24px]">
          <iframe
            src={embed.embed}
            title={str(m.alt) || str(m.caption) || 'Video'}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 size-full border-0"
          />
        </div>
      ) : isVideoSrc(src) ? (
        <video src={src} controls playsInline preload="metadata" className="block h-auto w-full rounded-[20px] bg-black md:rounded-[24px]" />
      ) : (
        <img src={src} alt={str(m.alt)} loading="lazy" decoding="async" className="block h-auto w-full rounded-[20px] md:rounded-[24px]" />
      )}
      {m.caption && <figcaption className={`mt-3 ${text.small}`}>{m.caption}</figcaption>}
    </figure>
  )
}

function Head({ b }: { b: Block }) {
  const eyebrow = str(b.eyebrow)
  const heading = str(b.heading)
  if (!eyebrow && !heading) return null
  return (
    <>
      {eyebrow && (
        <p className={`hero-rise ${text.mono} text-text-sub-1`} style={enter(0)}>
          {eyebrow}
        </p>
      )}
      {heading && (
        <h2 className={`${eyebrow ? 'mt-8' : ''} max-w-[22ch] ${text.h2}`}>
          <Words start={90} step={40}>
            {heading}
          </Words>
        </h2>
      )}
    </>
  )
}

function Body({ value, className = '' }: { value: string; className?: string }) {
  if (!value) return null
  return (
    <div className={`space-y-5 ${text.body} ${className}`}>
      {value.split(/\n{2,}/).map((p, i) => (
        <p key={i} className="m-0 whitespace-pre-line">
          {p}
        </p>
      ))}
    </div>
  )
}

export function BlockView({ block: b }: { block: Block }) {
  const tone = str(b.background) === 'page' ? 'bg-page' : str(b.background) === 'tint' ? 'bg-tint' : 'bg-surface'
  const body = (() => {
    switch (b.type) {
      case 'heading':
        return <Head b={b} />
      case 'richText':
        return (
          <>
            <Head b={b} />
            <Body value={str(b.body)} className="mt-8 max-w-[44rem]" />
          </>
        )
      case 'image':
      case 'video':
        return (
          <>
            <Head b={b} />
            <MediaView m={{ src: str(b.src), alt: str(b.alt), caption: str(b.caption) }} className="mt-10 hero-rise" />
          </>
        )
      case 'gallery':
        return (
          <>
            <Head b={b} />
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {arr<Media>(b.items).map((m, i) => (
                <MediaView key={i} m={m} className="hero-rise" />
              ))}
            </div>
          </>
        )
      case 'metrics':
        return (
          <>
            <Head b={b} />
            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
              {arr<Metric>(b.items).map((m, i) => (
                <div key={i} className="hero-rise flex flex-col-reverse border-t border-fg/15 pt-4" style={enter(i * 80)}>
                  <dt className="mt-2 text-[14px] leading-[1.35] text-text-sub-1">
                    {m.label}
                    {m.note && <span className="mt-0.5 block text-[12px] text-text-sub-2">{m.note}</span>}
                  </dt>
                  <dd className="m-0 text-[clamp(2.5rem,1.9rem+2vw,3.5rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-text-main">{m.figure}</dd>
                </div>
              ))}
            </dl>
          </>
        )
      case 'testimonial':
        return (
          <figure className="m-0 mx-auto max-w-[44rem] text-center">
            <blockquote className="m-0 text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] leading-[1.25] font-medium tracking-[-0.03em] text-text-main">
              <Words start={0} step={30}>
                {str(b.quote)}
              </Words>
            </blockquote>
            <figcaption className={`hero-rise mt-8 ${text.small}`} style={enter(500)}>
              <span className="text-text-main">{str(b.name)}</span>
              {b.role ? ` · ${str(b.role)}` : ''}
            </figcaption>
          </figure>
        )
      case 'cta':
        return (
          <div className="flex flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <Head b={b} />
              <Body value={str(b.body)} className="mt-6 max-w-[36rem]" />
            </div>
            {str(b.buttonLabel) && (
              <div className="hero-pop" style={enter(500)}>
                <Button href={str(b.buttonHref) || '/start'} label={str(b.buttonLabel)} variant="dark" flat borderClassName="border-fg" arrow={false} className="px-7 py-[18px]" labelClassName="text-[16px]" />
              </div>
            )}
          </div>
        )
      case 'projects': {
        const projects = arr<string>(b.projects).map(findProject).filter((p) => !!p)
        return (
          <>
            <Head b={b} />
            <div className="mt-12 grid gap-x-6 gap-y-14 md:grid-cols-2">
              {projects.map((p) => (
                <ProjectCard key={p.slug} p={p} sizes="(min-width: 768px) 50vw, 100vw" />
              ))}
            </div>
          </>
        )
      }
      case 'features':
        return (
          <>
            <Head b={b} />
            <ol className="m-0 mt-12 grid list-none gap-x-10 gap-y-10 p-0 md:grid-cols-2 lg:grid-cols-3">
              {arr<Item>(b.items).map((it, i) => (
                <li key={i} className="hero-rise border-t border-fg/10 pt-6" style={enter(i * 80)}>
                  <span className="font-mono text-[11px] tracking-[0.12em] text-text-sub-2">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className={`mt-4 ${text.h3}`}>{it.title}</h3>
                  {it.text && <p className={`mt-4 ${text.small}`}>{it.text}</p>}
                </li>
              ))}
            </ol>
          </>
        )
      case 'twoColumn':
        return (
          <div className={`grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16 ${b.flip ? 'lg:[&>*:first-child]:order-2' : ''}`}>
            <div>
              <Head b={b} />
              <Body value={str(b.body)} className="mt-8" />
            </div>
            <MediaView m={{ src: str(b.src), alt: str(b.alt), caption: str(b.caption) }} className="hero-rise" />
          </div>
        )
      case 'fullMedia':
        return <MediaView m={{ src: str(b.src), alt: str(b.alt), caption: str(b.caption) }} className="hero-art-in" />
      default:
        return null
    }
  })()
  if (b.type === 'fullMedia')
    return (
      <Enter as="section" className={`${tone} py-16 md:py-24`}>
        <div className={wrap}>{body}</div>
      </Enter>
    )
  return (
    <Enter as="section" className={`${tone} py-24 md:py-32`}>
      <div className={wrap}>{body}</div>
    </Enter>
  )
}
