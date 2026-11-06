import { isPreview } from './boot'

/** A fixed strip across the bottom of the site while an admin is previewing the draft, so it is never mistaken for the live site. */
export function PreviewBar() {
  if (!isPreview()) return null
  return (
    <div role="status" className="fixed inset-x-0 bottom-0 z-[200] flex items-center justify-center gap-4 bg-[#06B211] px-4 py-2.5 font-mono text-[12px] tracking-[0.08em] text-[#000010] uppercase">
      <span>Draft preview · not public</span>
      <a href="/admin" className="underline underline-offset-4">
        Back to admin
      </a>
    </div>
  )
}
