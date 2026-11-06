import { useEffect } from 'react'

/** Sets the document title and meta description while a page is shown, and restores them afterwards. */
export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    const meta = document.querySelector('meta[name="description"]')
    const prevTitle = document.title
    const prevDesc = meta?.getAttribute('content')
    document.title = title
    meta?.setAttribute('content', description)
    return () => {
      document.title = prevTitle
      if (meta && prevDesc) meta.setAttribute('content', prevDesc)
    }
  }, [title, description])
}
