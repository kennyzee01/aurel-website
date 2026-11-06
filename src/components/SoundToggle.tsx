import type { CSSProperties } from 'react'
import { toggleSound, useSoundEnabled } from '../audio'

/**
 * Sound on/off, beside the theme switch in the navigation. The same quiet circle as the theme switch, with a small
 * waveform that tells you its own state: four level bars that breathe when sound is on, and a flat line of dots when
 * it is off. Off until pressed; the choice is remembered (see audio.ts).
 */
export function SoundToggle({ className = '' }: { className?: string }) {
  const on = useSoundEnabled()
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Interface sound"
      title={on ? 'Sound on. Press to turn off' : 'Sound off. Press to turn on'}
      data-sound="off"
      data-on={on ? '' : undefined}
      onClick={toggleSound} // turning on plays its own confirmation; turning off is silent
      className={`sd group relative grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-fg/15 text-text-sub-1 transition-[background-color,border-color,color,scale] duration-300 hover:border-fg/35 hover:text-text-main focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo active:scale-[0.94] data-[on]:bg-fg/[0.07] data-[on]:text-text-main md:size-10 ${className}`}
    >
      <svg aria-hidden viewBox="0 0 22 16" className="h-4 w-[22px]" fill="currentColor">
        {[2.5, 7.5, 12.5, 17.5].map((x, i) => (
          <rect key={x} className="sd-bar" x={x - 1} y="7" width="2" height="2" rx="1" style={{ '--i': i } as CSSProperties} />
        ))}
      </svg>
    </button>
  )
}
