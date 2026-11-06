import { useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { cx } from './ui'

/*
  Admin navigation. Every screen has its own address under /admin, so the browser's back and forward buttons, reloads
  and bookmarks all work. List screens keep their search and filters in the address (?q=…&tab=…), and each screen's
  scroll position is remembered, so going back returns to exactly where you were.
*/

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

const SCROLL_KEY = 'aurel-admin-scroll'
const readScroll = (): Record<string, number> => {
  try {
    return JSON.parse(sessionStorage.getItem(SCROLL_KEY) || '{}')
  } catch {
    return {}
  }
}
const here = () => window.location.pathname.replace(/^\/admin\/?/, '') + window.location.search
function rememberScroll() {
  try {
    const all = readScroll()
    all[here()] = window.scrollY
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify(all))
  } catch {
    /* storage unavailable: positions are simply not kept */
  }
}
function restoreScroll() {
  const y = readScroll()[here()] ?? 0
  // After the new screen has rendered (twice: some screens lay out in a second pass).
  requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, y)))
}

if (typeof window !== 'undefined') {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  window.addEventListener('popstate', () => {
    emit()
    restoreScroll()
  })
  window.addEventListener('pagehide', rememberScroll)
}

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => void listeners.delete(cb)
}

/** The current admin path, without /admin/ and without the query: e.g. "pages/home/hero". */
export const useRoute = () => useSyncExternalStore(subscribe, () => window.location.pathname.replace(/^\/admin\/?/, '').split('/').filter(Boolean).map(decodeURIComponent).join('/'))
/** The current query string (search, filters, tabs). */
export const useQuery = () => new URLSearchParams(useSyncExternalStore(subscribe, () => window.location.search))

/** The current location, as `go` takes it ("media?q=logo"). */
export const currentLocation = here

/** Goes to an admin screen, e.g. go('pages/home'). `back` restores that screen's last scroll position. */
export function go(to: string, opts: { back?: boolean } = {}) {
  rememberScroll()
  const from = here()
  window.history.pushState({ from }, '', `/admin${to ? `/${to.replace(/^\//, '')}` : ''}`)
  emit()
  if (opts.back) restoreScroll()
  else window.scrollTo(0, 0)
}

/** Changes the current screen's query (search, filters) without adding a history step. */
export function setQuery(patch: Record<string, string | null>) {
  const q = new URLSearchParams(window.location.search)
  for (const [k, v] of Object.entries(patch)) {
    if (v === null || v === '') q.delete(k)
    else q.set(k, v)
  }
  const s = q.toString()
  window.history.replaceState(window.history.state, '', `${window.location.pathname}${s ? `?${s}` : ''}`)
  emit()
}

/**
 * Returns to a parent screen. When that is where you just came from, it is a real browser "back", so the search,
 * filters and scroll position you left there come back exactly; otherwise it opens the parent screen.
 */
export function goBack(to: string) {
  const from = (window.history.state as { from?: string } | null)?.from
  const bare = (s: string) => s.split('?')[0].replace(/\/$/, '')
  if (from !== undefined && bare(from) === bare(to)) window.history.back()
  else go(to, { back: true })
}

export function Link({ to, children, className, title }: { to: string; children: ReactNode; className?: string; title?: string }) {
  return (
    <a
      href={`/admin/${to}`}
      title={title}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        go(to)
      }}
    >
      {children}
    </a>
  )
}

/** The back button at the top-left of every screen below the main sections. */
export function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <a
      href={`/admin/${to}`}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        goBack(to)
      }}
      className="group mb-5 inline-flex min-h-9 items-center gap-2 rounded-[10px] py-1.5 pr-3 pl-2 text-[13px] font-medium text-text-sub-1 transition-colors hover:bg-fg/[0.05] hover:text-text-main focus-visible:outline-2 focus-visible:outline-indigo"
    >
      <svg viewBox="0 0 20 20" aria-hidden className="size-4 transition-transform group-hover:-translate-x-0.5">
        <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label}
    </a>
  )
}

/** Where you are, for screens two or more levels deep. The last item is the current screen (not a link). */
export function Breadcrumbs({ items }: { items: Array<{ label: string; to?: string }> }) {
  return (
    <nav aria-label="You are here" className="mb-2">
      <ol className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0 text-[12px] text-text-sub-2">
        {items.map((it, i) => (
          <li key={i} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {it.to && i < items.length - 1 ? (
              <Link to={it.to} className="truncate hover:text-text-main hover:underline">
                {it.label}
              </Link>
            ) : (
              <span className={cx('truncate', i === items.length - 1 && 'text-text-sub-1')} aria-current={i === items.length - 1 ? 'page' : undefined}>
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Sets the browser tab's title for the current screen. */
export function useScreenTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · Aurel Admin` : 'Aurel Admin'
  }, [title])
}
