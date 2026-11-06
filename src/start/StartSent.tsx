import { AuFace } from '../components/au/AuFace'
import { START_CONFIRMATION } from '../content/start'
import { setMode, startAnother, useStart } from './brief'
import { Arrow, cx, mono } from './ui'

/** Shown only after the server confirmed the enquiry was delivered (brief.ts › markSent). */
export function StartSent() {
  const { sent } = useStart()
  if (!sent) return null
  const channel = sent.method.toLowerCase()
  return (
    <div className="start-step pt-2 pb-10" role="status">
      <svg viewBox="0 0 64 64" aria-hidden className="size-16">
        <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="2" />
        <circle className="start-sent-ring" cx="32" cy="32" r="29" fill="none" stroke="var(--acc)" strokeWidth="2.5" strokeLinecap="round" pathLength={1} transform="rotate(-90 32 32)" />
        <path className="start-sent-tick" d="M22 33l7 7 13-15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
      </svg>
      <p className={cx(mono, 'mt-8 mb-0 text-text-sub-1')}>Enquiry received · {sent.reference}</p>
      <h2 className="mt-4 mb-0 text-[clamp(1.75rem,1.2rem+1.6vw,2.4rem)] leading-[1.12] font-semibold tracking-[-0.03em] text-balance text-text-main">{START_CONFIRMATION.headline}</h2>
      <p className="mt-4 mb-0 max-w-[46ch] text-[15.5px] leading-[1.6] text-text-sub-1">{START_CONFIRMATION.text}</p>
      <p className="mt-4 mb-0 text-[14px] text-text-sub-2">
        Thanks, {sent.name}. You chose to hear back by {channel}.
      </p>
      <div className="mt-9 flex flex-wrap gap-2.5 whitespace-nowrap max-sm:flex-col">
        <a href="/" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-btn px-5 text-[14.5px] font-medium text-btn-fg hover:opacity-90">
          Return to Aurel
        </a>
        <button type="button" onClick={() => setMode('au')} className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-fg/20 px-5 text-[14.5px] font-medium text-text-main hover:border-fg/40">
          <AuFace size={20} still /> Chat with AU
        </button>
        <a href="/works" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-fg/20 px-5 text-[14.5px] font-medium text-text-main hover:border-fg/40">
          Explore our work <Arrow />
        </a>
      </div>
      <button type="button" onClick={startAnother} className="mt-6 cursor-pointer p-0 text-[13px] text-text-sub-2 underline decoration-fg/25 underline-offset-4 hover:text-text-main">
        Start another project
      </button>
    </div>
  )
}
