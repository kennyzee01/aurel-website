# Aurel CMS

The admin lives at **/admin**. Development sign-in: `Admin` / `Admin` (override with `CMS_USERNAME` / `CMS_PASSWORD`
in `web/.env.local`). **This is not production authentication.**

## How content works

| Layer | Where | What it does |
| --- | --- | --- |
| Presentation | `src/pages`, `src/sections`, `src/components` | The site's design, layout, animation, theme and sound. Unchanged by the CMS. |
| Content (seed) | the strings in those components, and `src/content/*` | What the site shows when nothing is published. Also the CMS's starting content. |
| Inline content | `server/cmsText.mjs` | At build time every heading, paragraph, label, alt text and image/link path in the components becomes `__cms(key, original)`. ~620 entries. |
| Structured content | `src/cms/registry.ts` | Projects, Studio case studies, works, featured work, explorations, testimonials, metrics, hero messages, intro cards, site settings (nav, footer, social, email, SEO). |
| Page structure | `src/cms/pages.ts`, `src/cms/Sections.tsx`, `src/cms/Blocks.tsx` | Each page's sections (order, visibility) and added content blocks. |
| Document | `src/cms/doc.ts` | One JSON document holds every edit: `text`, `data`, `pages`, `meta`. |
| Persistence & API | `server/cms.mjs` (mounted at `/api/cms` by `vite.config.ts`) | Drafts, publishing, history, media, sign-in. |
| Admin | `src/admin` | The editing interface. |

## Draft → preview → publish

- **Save draft** writes `cms/draft.json`. It is never served to the public.
- **Preview** opens the site with `?cms-preview=1`; with an admin session in the tab it loads the draft and shows a
  "Draft preview" bar. Other visitors adding the parameter still see the published site.
- **Publish** copies the draft to `public/cms/published.json` (a static file the site loads before it starts) and keeps
  a copy in `cms/history/` (last 30).
- **Discard** resets the draft to the published version.
- **Unpublish**: projects and case studies carry `_status: 'hidden'`; pages carry `pages[id].status = 'hidden'`. Hidden
  items are left out of the public site after the next publish; their content is kept.
- With no `published.json` the site renders its built-in content exactly as before.

## Media

`/api/cms/media` lists `public/assets` and `public/uploads`. Uploads (JPG, PNG, WebP, SVG — scripts refused —, MP4,
WebM) go to `public/uploads`. Original assets in `public/assets` are never overwritten, renamed or deleted: "Replace
everywhere" points the content at another file instead.

## What works only in development (today)

The API runs inside the Vite dev and preview servers (`npm run dev`, `npm run preview`). A static deployment serves
`public/cms/published.json` fine, but **publishing from a deployed site needs the same API running on a server**.

## Moving to a production backend

1. **Auth**: replace `auth` in `server/cms.mjs` (same `Bearer` token interface) with real accounts, hashed passwords,
   server sessions and roles.
2. **Storage**: replace the file reads/writes in `server/cms.mjs` with a database (the document is plain JSON; one row
   per draft/published version works). Keep `GET /cms/published.json` (or point `src/cms/boot.ts` at an API URL).
3. **Media**: replace `public/uploads` with object storage (S3, R2…) and store full URLs; existing `/assets/...` paths
   keep working.
4. **Hosting**: `server/cms.mjs` exports a Node `(req, res)` handler; mount it in any Node server or wrap it as a
   serverless function, as `api/au.ts` does for AU.
5. Existing content needs no re-entry: the seed is the code, and every edit is in the JSON document.
