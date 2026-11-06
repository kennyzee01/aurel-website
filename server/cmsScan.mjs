/*
  The inline-content inventory: runs the CMS text plugin over the site's source files in collect mode and returns every
  editable entry (key, original text, kind, file, group, line). The admin builds its page editors from this, so every
  heading, paragraph, label, alt text and image path on the site is listed with its current value. Results are cached
  per file and refreshed when a file changes.
*/
import { transformAsync } from '@babel/core'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { EXCLUDE, INCLUDE, makeCmsPlugin } from './cmsText.mjs'

/**
 * For a page built from `<S id="…">` sections, records which section each entry belongs to (`entry.section`), so the
 * admin can show a page's content section by section in the order the site displays it. An entry belongs to a
 * section when it is written inside that section's `<S>`, or inside a top-level constant or component that the
 * section uses (directly or through another one). Entries outside every section (the page's title, description and
 * closing call to action) are left without one.
 */
function assignSections(source, entries) {
  if (!source.includes('<S id="')) return
  const lines = source.split(/\r?\n/)
  const ranges = []
  lines.forEach((l, i) => {
    const m = l.match(/<S id="([^"]+)"/)
    if (m) ranges.push({ id: m[1], start: i + 1, end: lines.length })
    if (/<\/PageSections>/.test(l) && ranges.length) ranges[ranges.length - 1].end = i
  })
  ranges.forEach((r, i) => {
    if (ranges[i + 1]) r.end = ranges[i + 1].start - 1
  })
  if (!ranges.length) return
  // Top-level declarations (functions and constants written at the start of a line) and the lines they span.
  const decls = []
  lines.forEach((l, i) => {
    const m = l.match(/^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function|const|let)\s+([A-Za-z_$][\w$]*)/)
    if (m) decls.push({ name: m[1], start: i + 1, end: lines.length })
  })
  decls.forEach((d, i) => {
    if (decls[i + 1]) d.end = decls[i + 1].start - 1
  })
  const textOf = (a, b) => lines.slice(a - 1, b).join('\n')
  const names = new Set(decls.map((d) => d.name))
  const refs = (text) => new Set((text.match(/[A-Za-z_$][\w$]*/g) || []).filter((w) => names.has(w)))
  // The page component itself holds every section: it is not "used by" any of them.
  const holders = new Set(decls.filter((d) => ranges.some((r) => r.start >= d.start && r.start <= d.end)).map((d) => d.name))
  const declRefs = new Map(decls.map((d) => [d.name, refs(textOf(d.start, d.end))]))
  const owner = new Map()
  for (const r of ranges) {
    const queue = [...refs(textOf(r.start, r.end))]
    while (queue.length) {
      const n = queue.shift()
      if (holders.has(n) || owner.has(n)) continue
      owner.set(n, r.id)
      for (const x of declRefs.get(n) || []) queue.push(x)
    }
  }
  for (const e of entries) {
    const inside = ranges.find((r) => e.line >= r.start && e.line <= r.end)
    if (inside) {
      e.section = inside.id
      continue
    }
    const d = decls.find((x) => e.line >= x.start && e.line <= x.end)
    if (d && owner.has(d.name)) e.section = owner.get(d.name)
  }
}

export function createTextScanner(root) {
  const cache = new Map()
  const srcDir = path.join(root, 'src')

  async function files(dir, out = []) {
    for (const e of await fs.readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name)
      if (e.isDirectory()) await files(full, out)
      else if (/\.tsx?$/.test(e.name) && INCLUDE.test(full) && !EXCLUDE.test(full)) out.push(full)
    }
    return out
  }

  return async function scan() {
    const all = []
    for (const file of await files(srcDir)) {
      const st = await fs.stat(file)
      let hit = cache.get(file)
      if (!hit || hit.mtime !== st.mtimeMs) {
        const collect = []
        const source = await fs.readFile(file, 'utf8')
        await transformAsync(source, {
          filename: file,
          babelrc: false,
          configFile: false,
          code: false,
          parserOpts: { plugins: ['typescript', 'jsx'] },
          plugins: [makeCmsPlugin({ collect })],
        })
        assignSections(source, collect)
        hit = { mtime: st.mtimeMs, entries: collect }
        cache.set(file, hit)
      }
      all.push(...hit.entries)
    }
    return all
  }
}
