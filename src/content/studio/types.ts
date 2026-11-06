/*
  The data behind an Aurel Studio case study (components/studio/StudioCaseStudy.tsx).

  A case study is a hero plus an ordered list of sections. Every section is optional and each kind has its own
  layout, taken from the Savora case study's visual language. Write only what the project's own material supports:
  leave a section out rather than fill it in.

  Text: in titles, *asterisks* mark the words set in the project's accent colour.
  Images live in public/assets/studio/<slug>/<name>-<width>.webp (see `Pic`).
*/

/**
 * An image exported at one or more widths: /assets/studio/<slug>/<name>-<w>.webp. `w`/`h` are the largest export.
 * `src`, when set (from the admin: a library file or a link), is used instead of the exported widths. A Pic with
 * neither a name nor a src has been removed, and is not shown.
 */
export type Pic = { name: string; w: number; h: number; widths: number[]; alt: string; src?: string }

/** The address of a Pic at its largest (or the given) width, or '' when it has been removed. */
export const picSrc = (slug: string, pic: Pic | undefined, width?: number) => {
  if (!pic) return ''
  if (pic.src) return pic.src
  if (!pic.name || !pic.widths?.length) return ''
  return `/assets/studio/${slug}/${pic.name}-${width ?? pic.widths[pic.widths.length - 1]}.webp`
}

/** The project's colours, applied to the page as CSS variables. */
export type Theme = {
  /** Text and rules. */
  ink: string
  /** Emphasis: highlighted words, numbers, markers. */
  accent: string
  /** Text on the accent colour. */
  onAccent: string
  /** Dark sections. */
  deep: string
  /** Pale background for alternating sections. */
  soft: string
  /** A second pale tint. */
  tint: string
}

export type Note = { title: string; text: string }
export type Mark = Note & { x: number; y: number }

export type Section =
  | {
      kind: 'overview'
      label: string
      title: string
      body: string[]
      facts: Array<[string, string]>
      /** Up to three screens laid out over a coloured field. */
      visual?: { screens: Pic[]; caption: string; bg?: string }
    }
  | {
      kind: 'statement'
      label: string
      /** Two lines; the second is set in the accent colour. */
      lines: [string, string]
      body: string
      points?: Note[]
      images?: Pic[]
      caption?: string
      /** A closing line, *accent* allowed. */
      closing?: string
    }
  | { kind: 'priorities'; label: string; title: string; intro?: string; items: Note[]; note?: string; tone?: 'soft' | 'white' | 'tint' }
  | {
      kind: 'research'
      label: string
      title: string
      body: string
      /** Survey questions with their published results. */
      questions: Array<{ q: string; results: Array<[string, number]>; note?: string }>
      note?: string
      /** What the research concluded, in the project's own words. */
      insights?: string[]
      /** Interview questions, shown as a compact list. */
      asked?: { intro: string; list: string[] }
    }
  | {
      kind: 'table'
      label: string
      title: string
      body?: string
      /** e.g. a competitive analysis: one row per competitor, one column per feature. Booleans render as marks. */
      columns: string[]
      rows: Array<{ name: string; cells: Array<boolean | string> }>
      note?: string
      tone?: 'soft' | 'white' | 'tint'
    }
  | {
      kind: 'personas'
      label: string
      title: string
      body?: string
      personas: Array<{ name: string; meta: string; image?: Pic; background: string; goals: string[]; pains: string[] }>
      /** Says / Thinks / Does / Feels, one column per persona. */
      empathy?: { names: string[]; rows: Array<{ label: string; cells: string[][] }> }
      note?: string
    }
  | {
      kind: 'process'
      label: string
      title: string
      body: string
      steps?: Note[]
      /** Artefacts from the process: sketches, flows, wireframes. */
      figures: Array<{ image: Pic; caption: string; span?: 'wide' | 'half' | 'narrow'; device?: boolean }>
      /** A wireframe and the finished screen it became, side by side. */
      compare?: {
        before: Pic
        after: Pic
        caption: string
        /** Labels over each image. Default: Wireframe / Final design. */
        labels?: [string, string]
        /** The "before" is a finished device render rather than a wireframe. */
        device?: boolean
      }
    }
  | {
      kind: 'journey'
      label: string
      title: string
      body: string
      /** Each step: text on one side, one or two device renders on the other. Background tints step through `tints`. */
      steps: Array<{ eyebrow: string; title: string; text: string; screens: Pic[]; notes?: Note[] }>
      tints?: string[]
    }
  | {
      kind: 'annotated'
      label: string
      title: string
      body: string
      image: Pic
      marks: Mark[]
      /** Supporting screens beside the annotated one. */
      side?: Pic[]
      caption?: string
      tone?: 'soft' | 'white' | 'tint'
    }
  | { kind: 'gallery'; label: string; title: string; body?: string; images: Pic[]; caption?: string; layout: 'phones' | 'editorial'; tone?: 'soft' | 'white' | 'tint' | 'deep' }
  | {
      kind: 'system'
      label: string
      title: string
      body: string
      colours: Array<{ name: string; hex: string; role: string }>
      colourNote?: string
      type?: { family: string; text: string; stack?: string }
      /** A logo shown large on a pale field, for projects whose identity was part of the work. */
      logo?: { image: Pic; text: string }
      applications?: Array<{ image: Pic; label: string }>
    }
  | {
      kind: 'video'
      label: string
      title: string
      body: string
      /** The film, when supplied. Until then the section shows a labelled VIDEO_PENDING frame. */
      video?: { src: string; poster: string; label: string; duration?: string }
      /** Stable id for the pending asset, e.g. GROUBY_PROTOTYPE_VIDEO. */
      asset: string
      still?: Pic
    }
  | {
      kind: 'outcome'
      label: string
      title: string
      body: string
      items: Note[]
      note?: string
      image?: Pic
      reflection?: { title: string; body: string; list: string[] }
    }

export type StudioCase = {
  slug: string
  /** The project name, e.g. "Grouby". */
  name: string
  /** Shown in the browser tab and share cards. */
  meta: { title: string; description: string }
  theme: Theme
  /** Typeface the project's own screens are set in, loaded for the specimen only when available on Google Fonts. */
  hero: {
    /** e.g. "Case study 02". */
    number: string
    title: string
    lead: string
    intro: string
    facts: Array<[string, string]>
    /** Main device render, and an optional second one set behind it. */
    main: Pic
    second?: Pic
  }
  attribution: string
  sections: Section[]
  closing: { title: string; body: string }
  /** Category label used on related-project cards. */
  category: string
  /** Card image for related-project carousels. */
  card: Pic
}
