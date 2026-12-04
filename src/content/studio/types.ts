/*
  The data behind an Aurel Studio case study (components/studio/StudioCaseStudy.tsx).

  A case study is a hero plus an ordered list of sections. Every section is optional and each kind has its own
  layout, taken from the Savora case study's visual language. Write only what the project's own material supports:
  leave a section out rather than fill it in.

  Text: in titles, *asterisks* mark the words set in the project's accent colour.
  Images live in public/assets/studio/<slug>/<name>-<width>.webp (see `Pic`).
*/

import type { FilmMedia, GalleryItem } from '../media'
import type { Category, ProjectStage } from '../projects'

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
  /** The accent as text on dark grounds, when the accent itself is too dark there (e.g. a burgundy). */
  onDark?: string
  /**
   * The case study's display typeface for headings (a Google Fonts family): the product's own where its design system
   * names one. `weight` for the headings, `tracking` for their letter-spacing (serifs want less tightening).
   */
  display?: { family: string; weight?: number; tracking?: string; italic?: boolean }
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
      /** Play the project's Film (`video`, set in the admin's Film field) here while `video` above is empty. */
      useFilm?: boolean
      still?: Pic
    }
  | {
      /**
       * A free section added in the admin's case-study builder: a heading, text and any images, GIFs or videos. Every
       * part is optional; a story with none of them is not shown.
       */
      kind: 'story'
      label: string
      title: string
      body?: string
      media?: GalleryItem[]
      tone?: 'soft' | 'white' | 'tint'
    }
  | {
      /**
       * A visual moment between the explanations, with as little text as possible (a label and a short title, both
       * optional): `bleed` one picture edge to edge, `stage` one picture on a coloured stage, `pair` two side by side,
       * `trio` three in a row (phone screens), `cluster` three phones overlapping, rising out of the section's lower
       * edge, `laptop` a desktop capture in a laptop with an optional second (phone) screen beside it. Pictures are the case study's own (by name) or any image, GIF or video
       * added in the admin (by address).
       */
      kind: 'showcase'
      /** `feature`: one photograph beside a label, title and short text (`flip` puts the photograph on the right). */
      layout: 'bleed' | 'stage' | 'pair' | 'trio' | 'cluster' | 'laptop' | 'feature'
      flip?: boolean
      /** Where a cropped photograph keeps its subject: `top`, `bottom` (default the centre). */
      focus?: 'top' | 'bottom'
      tone?: 'white' | 'soft' | 'tint' | 'deep' | 'accent'
      label?: string
      title?: string
      body?: string
      caption?: string
      shots: Array<Pic | GalleryItem>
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
    /**
     * How the page opens. `split` (the default): the words beside the device on an accent panel. `stage`: an oversized
     * title over the device on the project's deep colour. `cinema`: `backdrop` full-bleed, the title over it.
     */
    /** `photo`: the split opening with `backdrop` (a photograph of the product in use) filling the right column. */
    layout?: 'split' | 'stage' | 'cinema' | 'scene' | 'photo'
    /** The full-bleed picture of a `cinema` or `scene` opening: a product moment or photograph. */
    backdrop?: Pic
    /** The `scene` opening's phones: two or three real screens, the middle one in front. */
    screens?: Pic[]
  }
  /**
   * The invitation at the end: start a similar project. Left out, it is written from the category; `service` is the
   * Start a project service it opens with (e.g. product-design); `hide` leaves it out.
   */
  cta?: { title?: string; body?: string; service?: string; hide?: boolean }
  attribution: string
  sections: Section[]
  closing: { title: string; body: string }
  /** Category label used on related-project cards. */
  category: string
  /**
   * The Studio filters it appears under (Website / Product / Development). Left out, it is read from `category`:
   * Website for "Website …", otherwise Product.
   */
  categories?: Category[]
  /** The live website, when the project is online: the case study links to it ("View Live Website"). */
  liveUrl?: string
  /** Still being developed, e.g. live but unfinished (see `ProjectStage`). Left out when the project is complete. */
  stage?: ProjectStage
  /** Card image for related-project carousels. */
  card: Pic
  /** The one-line summary on project cards. Defaults to the description in `meta`. */
  summary?: string
  /** The project's film, played in the homepage's Featured Work. */
  video?: FilmMedia
  /** More images and videos, shown at the end of the case study. */
  gallery?: GalleryItem[]
  /**
   * The project presentation: one finished image of the whole design (a board or presentation), uploaded when the
   * project was started from an image. Shown whole on the case-study page, after the opening. Not the cover or the film.
   */
  presentation?: Presentation
}

/** A project's presentation image (see `StudioCase.presentation`). */
export type Presentation = { src: string; alt?: string; w?: number; h?: number; _removed_src?: string }
