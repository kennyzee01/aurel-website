import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import { BlockView } from './Blocks'
import { cmsDoc } from './boot'

/** Marks one built-in section of a page for the CMS. Renders its children unchanged. */
export function S({ children }: { id: string; children: ReactNode }) {
  return <>{children}</>
}

/**
 * A page's sections, in the order and with the visibility published from the admin, with any added content blocks in
 * place. With nothing published (or a section the admin doesn't know about yet) it renders exactly as written.
 */
export function PageSections({ page, children }: { page: string; children: ReactNode }) {
  const built = new Map<string, ReactNode>()
  const order: string[] = []
  Children.forEach(children, (c) => {
    if (isValidElement(c) && c.type === S) {
      const id = (c as ReactElement<{ id: string }>).props.id
      built.set(id, c)
      order.push(id)
    }
  })
  const layout = cmsDoc().pages[page]?.sections
  if (!layout) return <>{children}</>
  const out: ReactNode[] = []
  const placed = new Set<string>()
  layout.forEach((entry, i) => {
    if (entry.block) {
      if (entry.enabled) out.push(<BlockView key={`b${i}`} block={entry.block} />)
      return
    }
    if (!built.has(entry.id)) return
    placed.add(entry.id)
    if (entry.enabled) out.push(<SectionSlot key={entry.id}>{built.get(entry.id)}</SectionSlot>)
  })
  // Sections added to the code since the layout was saved still appear, in their built position at the end.
  order.filter((id) => !placed.has(id)).forEach((id) => out.push(<SectionSlot key={id}>{built.get(id)}</SectionSlot>))
  return <>{out}</>
}

const SectionSlot = ({ children }: { children: ReactNode }) => <>{children}</>
