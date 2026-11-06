import { useId } from 'react'
import { playSound } from '../audio'
import { toggleTheme, useTheme } from '../theme'

/**
 * The theme switch: a sun that becomes a moon. The disc stays put while a second disc slides across it to cut the
 * crescent, and the eight rays fold in as it does (see `.tt-*` in index.css). A switch, not a menu: one press, and the
 * label says what the next press will do.
 */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const dark = useTheme() === 'dark'
  const mask = useId()
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      data-sound="off"
      data-on={dark ? '' : undefined}
      onClick={() => {
        toggleTheme()
        playSound(dark ? 'theme-light' : 'theme-dark')
      }}
      className={`tt group relative grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-fg/15 text-text-main transition-[background-color,border-color,scale] duration-300 hover:border-fg/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo active:scale-[0.94] data-[on]:bg-fg/[0.07] md:size-10 ${className}`}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-[22px] md:size-5" fill="none">
        <defs>
          <mask id={mask}>
            <rect width="24" height="24" fill="#fff" />
            <circle className="tt-cut" cx="12" cy="12" r="6.2" fill="#000" />
          </mask>
        </defs>
        <circle className="tt-disc" cx="12" cy="12" r="4.6" fill="currentColor" mask={`url(#${mask})`} />
        <g className="tt-rays" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="12" y1="2.6" x2="12" y2="4.6" transform={`rotate(${a} 12 12)`} />
          ))}
        </g>
      </svg>
    </button>
  )
}
