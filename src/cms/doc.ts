/*
  The CMS document: one portable JSON file holding every edit to the site. It is the same shape whether it is the
  working draft (cms/draft.json, admin only) or the published version (public/cms/published.json, read by the site).

    text      inline content, by key (see server/cmsText.mjs): headings, paragraphs, labels, alt text, image paths
    data      structured collections (projects, Studio case studies, works, testimonials, site settings …), each the
              complete current list. Items may carry `_status: 'hidden'` to be unpublished without being deleted.
    pages     per page: whether it is published, its section order and visibility, and any added content blocks
    meta      timestamps

  Nothing in it is code or styling: the site's design, animations and behaviour stay in the components.
*/

export type BlockType =
  | 'heading'
  | 'richText'
  | 'image'
  | 'video'
  | 'gallery'
  | 'metrics'
  | 'testimonial'
  | 'cta'
  | 'projects'
  | 'features'
  | 'twoColumn'
  | 'fullMedia'

export type Block = { type: BlockType } & Record<string, unknown>

/** One entry of a page's section list: a built-in section of the page (by id), or a content block added in the admin. */
export type SectionEntry = { id: string; enabled: boolean; block?: Block }

export type PageState = {
  status?: 'published' | 'hidden'
  sections?: SectionEntry[]
  seo?: { title?: string; description?: string }
}

export type CmsDoc = {
  schema: 1
  text: Record<string, string>
  data: Record<string, unknown>
  pages: Record<string, PageState>
  /** `touched`: when each piece of content (admin/contentStatus.ts) last had a change saved. */
  meta: { updatedAt?: string; publishedAt?: string; publishedBy?: string; touched?: Record<string, string> }
}

export const emptyDoc = (): CmsDoc => ({ schema: 1, text: {}, data: {}, pages: {}, meta: {} })

export const isHidden = (item: unknown) => !!item && typeof item === 'object' && (item as { _status?: string })._status === 'hidden'
