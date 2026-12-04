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

## Projects: one record each

Every project is one record, whichever template its case study uses: Savora and the Engineering projects live in
`projects` (`src/content/projects.ts`), the Studio case studies in `studioCases` (`src/content/studio`). Nothing is
duplicated: `src/content/portfolio.ts` reads both into one ordered list, and every public listing reads from it.

| Field / collection | Meaning |
| --- | --- |
| `featuredWork` | Slugs in the homepage's Featured Work, in order (both divisions; each division shows its own). |
| `portfolioOrder` | Display order of the case-study listings (division pages, homepage showcases, "other projects"). |
| `_caseStudy: false` | The project's case study is not listed and its page is not served. Featured Work is unaffected. |
| `_status: 'hidden'` | The project is off the public site entirely. |
| `video` | The project's **Film** for Featured Work (video, GIF or YouTube/Vimeo, with poster and playback settings). Independent of the cover. |
| `gallery` | Extra images/GIFs/videos shown at the end of the case study. |
| `presentation` | Optional `{src, alt, w, h}`: one finished image of the whole design (a board or presentation), shown whole on the case-study page after the opening. Set when a project is started from an image; edited under **Cover & Film › Project presentation**. Never used as the cover (`card`/`image`) or the film. |
| `portfolioPanels` | The six homepage gallery videos (name, video, poster, light preview encodings). Admin: **Project Videos › Homepage gallery** (`/admin/videos?tab=gallery`). |

Content published before this change kept featured work in a `featured` slug list plus `_featured` flags;
`migrateDoc` (`src/cms/registry.ts`) converts it on load, in the order the homepage showed it.

In the admin: **Projects** (list, Featured Work, editor at `/admin/projects/edit/<slug>`). **New Project** starts
either with the details (name + division) or **from an image**: choose an image, check the preview, name it (prefilled
from the file name) and pick a division; the image is uploaded first and only then is the hidden project created with it
as its `presentation`, and the draft saved at once. A failed upload creates nothing; a name already in use is refused,
so later assets always go to the same record. The Case Study tab also edits the **Opening pictures** (`hero.main`,
`hero.second`, `hero.backdrop`) and **Look** (theme colours incl. `onDark`, heading typeface `theme.display`). The earlier per-collection
screens (`/admin/projects/<projects|studioCases>/<slug>`) still work for editing every detail.

## Portfolio filters

Projects › **Filters** (collection `portfolioFilters`, seed `src/content/filters.ts`): each division's filters after
"All", used by the Studio and Engineering pages' Selected Work and both homepage showcases (no other list exists).
Add, rename, reorder and delete per division; put projects under filters in each project's Overview › Filters (only its
division's filters are offered). Projects store filter **ids** in `categories`, so a rename keeps them; a new filter's
id is a slug of its first name. Deleting a filter takes it off its projects (which stay published) after a dialog that
names them. Engineering projects saved with the old `Electrical` / `Mechanical` categories are converted on load
(`migrateDoc`) from their services. When filters don't fit, the pill row scrolls sideways (touch, trackpad, mouse
wheel) with faded edges and keeps the chosen one in view; when they fit it is unchanged.

## Draft → preview → publish

- **Autosave**: every change is kept in this browser at once (`localStorage` `aurel-cms-unsaved`) and written to
  `cms/draft.json` 1.5 s after the last edit, when you leave a screen, hide the tab or sign out. The top bar shows
  Saving… / ✓ Saved / ● Unsaved changes / Save failed (with Try again); Saved only once the server has it. A browser
  copy left by a closed tab is restored on the next visit if the server draft hasn't changed since, otherwise the
  newer server draft wins and you're told.
- **Save draft** writes `cms/draft.json` now. It is never served to the public.
- **Status** (Overview, `src/admin/contentStatus.ts`): the draft is compared with `published.json` per unit:
  each project, each page (its inline text + settings), each list collection. States: Published, Draft (never
  published), Unpublished (hidden), plus Changes pending; `meta.touched` records when each unit last changed.
- **Publish** opens a checklist of units with changes: publish all, or only the ticked ones (the server's
  `/publish` takes a merged `{doc}`; unticked units stay drafts). **Revert** copies a unit back from the published
  version; **Preview** shows the draft at desktop or phone width in the admin.
- **Preview** opens the site with `?cms-preview=1`; with an admin session in the tab it loads the draft and shows a
  "Draft preview" bar. Other visitors adding the parameter still see the published site. A hidden project's own page
  opens in preview (read from the draft) so it can be checked before going live; listings leave it out, as the site will.
- **Safety**: the admin never saves or publishes before the draft has loaded, and a draft that fails to load (anything
  but "no draft yet") stops the admin instead of starting from an empty document, so a network error can't empty the
  draft. On Windows, `writeJson` retries the final rename briefly when another process holds the file.
- **Publish** copies the draft to `public/cms/published.json` (a static file the site loads before it starts) and keeps
  a copy in `cms/history/` (last 30).
- **Discard** resets the draft to the published version.
- **Unpublish**: projects and case studies carry `_status: 'hidden'`; pages carry `pages[id].status = 'hidden'`. Hidden
  items are left out of the public site after the next publish; their content is kept.
- With no `published.json` the site renders its built-in content exactly as before.

## Studio case-study art direction

Each Studio case study (`src/content/studio/*.ts`, edited in Projects › Case Study) chooses its own presentation:

- `hero.layout`: `split` (default: words beside the device on an accent panel), `stage` (oversized title over the
  devices on the deep colour: Grouby, SureSay, MediReach), `cinema` (`hero.backdrop` full-bleed: Homiez, Passpadi).
  Dark cinema heroes need an accent that reads on dark; AthletiQ and AG Luxury stay split for that reason.
- `kind: 'showcase'` sections: a visual breather with little or no text, `layout` bleed / stage / pair / trio,
  pictures by case-study name or any Media Library address. Untitled showcases take no section number.
- `cta`: the "Start a project" invitation after the closing (title, text, service, hide). Its button prefills
  /start with Aurel Studio and the service (from the category when unset). Savora's bespoke page has it too.
- Devices (`src/components/Device.tsx`): every bare phone screen (a capture at phone proportions; not `hero-*`,
  `persona-*`, `wire-*`, `photo-*` renders) is drawn inside a CSS phone wherever the template shows a screen, and
  admin-added gallery media is framed once it loads at phone proportions. Website openings (category "Website…") put
  the desktop capture in a laptop with `hero.second` as the phone. `scene` openings (Noma: Pexels Gion photo;
  Grouby: its produce photo) stand `hero.screens` in `hero.backdrop`; showcase `cluster` (Noma Inspire Me, on
  `tone: 'accent'`) and `laptop` layouts reuse the same devices.
- Already-framed assets (the 480×982 / 960×1963 sets with a flat iPhone frame: Grouby, SureSay, Homiez, MediReach,
  AthletiQ, Passpadi; ratio 2.05) are never wrapped again: `isScreen` starts at 2.08, and clusters place them `bare`.
- Photographed moments (`photo-*`): real Pexels photographs of hands, desks and rooms with the project's real screen
  perspective-mapped onto the device in the photo (`E:\aurel-studio-assets\work\compose.py`, sources and intermediates
  on E:). They appear as showcase `bleed` or the new `feature` layout (photograph beside label/title/text; `flip`,
  `focus`), and as AG Luxury's cinema opening. Regenerate them there if a screen changes.
- Live screens: on the 14 photographs listed in `src/content/studio/mockups.ts` the baked screen is only the fallback.
  `LiveScreen.tsx` draws the real screen image over the photo (CSS `matrix3d` onto the device's screen, clipped by
  `<photo>-mask.png`, lit by `-light.webp` / `-sheen.webp`), so the interface is rasterised at the display's
  resolution instead of being shrunk into a 2000 px photo and enlarged again. The assets and `mockups.ts` come from
  `../tools/mockups/live.py` + `gen.py` (outside this repo); rerun both if a photo or its screen changes. An image
  uploaded in the admin in place of one of these photos is shown as is, without the overlay.
- Noma's phone screens carry a baked iOS status bar (the app uses a SafeAreaView; the web captures had none).
  Originals are on `E:\aurel-studio-assets\originals\noma`. Watch and itinerary are taller (780×1796).
- Composites are cropped to the device's real screen proportions (iPhone 2.165, laptop 16:10), never stretched; the
  screen corners come from lines fitted to the photo's screen edges. Laptop screens use real 16:10 captures (Dreamfund:
  the live site at 1440×900; Newcly: its home page cut out of the Behance slide, without the contact page behind it).
- Opening layout `photo` ("Words beside a photograph"): the split opening with `hero.backdrop` filling the right side
  (Homiez, Grouby).
- Diagrams (IA and flows of Passpadi, SureSay, Grouby, Homiez) are redrawn as SVG in `src/content/studio/diagrams.ts`
  and drawn in place of the image named there; uploading a new image for that figure in the admin shows the image.
- "Other projects" shows published projects with a picture only; there are no placeholder cards.
- `theme.display` sets each case study's heading typeface (Google Fonts, the product's own where its design system
  names one); `theme.onDark` sets the accent on dark grounds.
Use only the project's real screens and photographs; don't add claims the record doesn't support. Stock photos must
be commercially licensed (Pexels/Unsplash licence) and credited in the seed's comment.

## Media

`/api/cms/media` lists `public/assets`, `public/media` and `public/uploads`. Uploads (JPG, PNG, WebP, GIF, AVIF, SVG —
scripts refused —, MP4, M4V, WebM; videos are checked to really be MP4/WebM) go to `public/uploads`. The site's own
files in `public/assets` and `public/media` are never overwritten, renamed or deleted: "Replace everywhere" points the
content at another file instead.

**Media storage sits behind `server/mediaStore.mjs`, and today it is the local disk.** An upload is a file in
`public/uploads`, so:

- In local development it works immediately: upload (with progress), preview, use, replace, remove.
- For the public site to show an uploaded file, the file has to be deployed with the site (commit/upload
  `public/uploads` together with `public/cms/published.json`), because Vercel serves only what was deployed. The admin
  says so next to every upload (`GET /api/cms/media/storage`), rather than implying the file is stored for good.
- Uploading from a deployed admin does not work on Vercel: its filesystem is read-only and temporary, and the CMS API
  isn't deployed there. That needs an object store (Vercel Blob, S3, R2…) returning public `https://` URLs: add an
  implementation to `createMediaStore` in `server/mediaStore.mjs` (credentials from server environment variables
  only), select it with `MEDIA_STORAGE`, and report `persistent: true`. The admin and the site already accept any
  https media URL, so no editor or page changes.
- Media added as links (YouTube, Vimeo, or https video/image file URLs) needs no storage at all.

### Project Videos

`/admin/videos` is the one place for project videos (`/admin/home-videos`, the former "Homepage Project Videos"
screen, still opens it):

- **Project films** (default tab): every project's videos and where each plays: its Film (the project's Film field,
  in Featured Work and its case study's film section), a case-study film section's own video, and any homepage gallery
  slot linked to the project. Each links to where it is edited (the project's Cover & Film or Case Study tab).
- **Homepage gallery** (`?tab=gallery`): the six slots below.

Films are optional. A case study shows a film section only when there is a film: the section's own video, else the
project's Film; with neither the section is left out entirely (Studio template, Savora, Engineering studies and the
generic template, which gains a film section when its project has a Film). No "Film coming soon" placeholders anywhere.

#### Homepage gallery

`/admin/videos/<1–6>`: six slots, each edited and saved on its own (name, video by upload or link, poster, preview,
replace, remove/restore). On the homepage (`src/sections/PortfolioGallery.tsx`):

- Only panels near the viewport get a `<video>` (the drift loop computes each panel's zone); only on-screen panels
  play; the rest show their poster. `preload="metadata"` until a panel is on screen; nothing loads before.
- The row plays light silent encodings (`preview.mp4` 960 px, `preview.mobile` 640 px for phones, `preview.webm` where
  it is smaller); the expanded player (its own lazy chunk) plays the full `src` with sound.
- Reduced motion or the browser's data saver: posters only; the player still opens on click.
- YouTube/Vimeo slots show their poster (or YouTube's thumbnail) in the row and play in the platform's player.

### Studio: What we do film

Pages › Aurel Studio › Services › **Showcase film** (collection `studioFilm`, seed in `src/content/studioFilm.ts`, shown by
`src/sections/ServicesFilm.tsx`). One film for every service, in two versions: **desktop and laptop** (portrait 9:16,
from 1024 px wide) and **mobile and tablet** (landscape 16:9). Each version can be uploaded, linked (https video file),
previewed, replaced, removed and restored, with its own cover image; a replaced video starts without a cover.

- Only the version for the current screen is loaded, and only once the section is near the screen. The frame takes the
  file's own shape, so nothing is cropped or stretched. A removed version falls back to the other.
- It tries to play with sound. Where the browser refuses (most do until the visitor has clicked or pressed a key on the
  page), it plays muted and the visitor's first click or key press elsewhere turns the sound on. Reduced motion / data
  saver: it waits for the play button.
- Four icon controls (play/pause, back 10 s, forward 10 s, sound on/off) sit outside the picture on its right: a
  vertical rail beside the portrait film, a short row under the landscape one. No timeline, no border. A paused film
  stays paused when scrolled away and back.
- YouTube/Vimeo links are refused here (their players can't take the sound button).
- The supplied files in `public/media/studio/what-we-do/` are web encodes of the originals (H.264 ~1.45 Mbps two-pass,
  original AAC audio copied, faststart), about 22 MB each so they fit GitHub's 25 MB web-upload limit.

Prepare a video file for the site with `node scripts/encode-video.mjs <input> public/media/home/project-N` (needs
ffmpeg): it writes the full MP4 (H.264/AAC, faststart), the previews and a poster. An uploaded video without previews
plays its own file in the row; for the lightest homepage, encode it this way and set `preview` in the slot.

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

## Sound & audio (Site Settings)

- Collection `sound` (seed `src/content/sound.ts`): the homepage greeting's on/off, recording (`src`, original `name`)
  and `volume`. Played by `src/greeting.ts`, armed by the homepage Hero: once per page load that lands on `/`, ~0.9 s
  after the preloader releases the hero (`html[data-intro]` → go), only if visitor sound is on. If the browser blocks
  autoplay it waits for the first press/tap/key (never the sound switch itself), then gives up; it never retries on a
  timer. Not played in iframes (admin preview).
- Visitor preference: `src/audio.ts`, localStorage `aurel-sound` ('on' | 'off'); ON when nothing is saved. The
  navigation's SoundToggle is the only control.
- Uploads accept MP3, M4A, WAV, OGG (content-checked in `server/cms.mjs`), stored like every upload by
  `server/mediaStore.mjs` (local disk: not persistent on Vercel). The seed recording is `public/media/sound/greeting-hi.mp3`.
