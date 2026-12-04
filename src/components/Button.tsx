type ButtonProps = {
  href: string
  label: string
  variant?: 'light' | 'dark'
  /** Label size in px (16 for the nav button, 20 elsewhere). */
  textSize?: 16 | 20
  /** Sizing and positioning classes. */
  className?: string
  /** Optional label size classes; overrides textSize (used by the hero for fluid sizing). */
  labelClassName?: string
  /** Optional icon size classes; defaults to 20px. */
  iconClassName?: string
  /**
   * Clean style: no drop or inner shadow, and padding comes from className
   * instead of the default 10px. Used by the header and hero buttons.
   */
  flat?: boolean
  /** Optional border colour class; overrides the variant's border colour. */
  borderClassName?: string
  /** Show the trailing arrow. Default true. */
  arrow?: boolean
  /** Another website: opens in a new tab, without giving it access to this page, and says so to screen readers. */
  external?: boolean
  onClick?: () => void
}

/** Pill button ("Buttons [1.0]" in Figma). Minimum 44px tall for touch. */
export function Button({
  href,
  label,
  variant = 'light',
  textSize = 20,
  className = '',
  labelClassName,
  iconClassName = 'size-5',
  flat = false,
  borderClassName,
  arrow = true,
  external = false,
  onClick,
}: ButtonProps) {
  const dark = variant === 'dark'
  const innerShadow = dark
    ? 'inset 1px -4px 6.2px 0 rgba(0,0,0,0.25)'
    : `inset 1px ${textSize === 16 ? -2 : -4}px 6.2px 0 rgba(212,116,236,0.12)`
  const border = borderClassName ?? (dark ? 'border-[#d0d0d0]' : 'border-fg')
  const surface = dark ? 'bg-btn text-btn-fg' : 'bg-card text-text-main'
  const look = flat ? '' : 'p-2.5 shadow-[1px_2px_8px_0_rgba(0,0,0,0.25)]'

  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      onClick={onClick}
      data-sound="press"
      className={`relative flex min-h-11 shrink-0 items-center justify-center gap-1 overflow-clip rounded-full border transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo ${look} ${border} ${surface} ${className}`}
    >
      <span className={`${flat ? '' : 'px-1'} leading-[1.4] font-medium whitespace-nowrap ${labelClassName ?? (textSize === 16 ? 'text-[16px]' : 'text-[18px] sm:text-[20px]')}`}>
        {label}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </span>
      {arrow && <img alt="" src={dark ? '/assets/arrow-white.svg' : '/assets/arrow-dark.svg'} className={`block shrink-0 dark:invert ${iconClassName}`} />}
      {!flat && <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ boxShadow: innerShadow }} />}
    </a>
  )
}
