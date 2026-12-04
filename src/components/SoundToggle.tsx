import { toggleSound, useSoundEnabled } from '../audio'

/**
 * The site's one sound control, beside the theme switch in the navigation: the same quiet circle, with a speaker that
 * shows sound waves when sound is on and a cross when it is off. On for a first visit; the visitor's choice is
 * remembered (see audio.ts) and covers every optional sound, including the homepage greeting (greeting.ts).
 */
export function SoundToggle({ className = '' }: { className?: string }) {
  const on = useSoundEnabled()
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Website sound"
      title={on ? 'Sound on. Press to turn off' : 'Sound off. Press to turn on'}
      data-sound="off"
      data-greeting-skip
      data-on={on ? '' : undefined}
      onClick={toggleSound} // turning on plays its own confirmation; turning off is silent
      className={`sd group relative grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-fg/15 text-text-sub-1 transition-[background-color,border-color,color,scale] duration-300 hover:border-fg/35 hover:text-text-main focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo active:scale-[0.94] data-[on]:text-text-main md:size-10 ${className}`}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-[22px] md:size-5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" fillOpacity={0.12} />
        <g className="sd-on">
          <path d="M15.5 9.2a4 4 0 0 1 0 5.6" />
          <path d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8" />
        </g>
        <g className="sd-off">
          <path d="m15.6 9.6 4.8 4.8M20.4 9.6l-4.8 4.8" />
        </g>
      </svg>
    </button>
  )
}
