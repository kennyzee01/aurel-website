/*
  Aurel CMS: inline content.

  Most of the site's words live directly in its components (headings, paragraphs, button labels, alt text, image paths).
  Rather than move hundreds of strings by hand, this Babel plugin makes each one editable where it stands: at build time
  every editable string in the site's page, section and component files is wrapped in `__cms(key, original)`. At run
  time `__cms` returns the published edit for that key if there is one, and the original text otherwise, so with nothing
  published the site renders exactly as written.

  What counts as content (anything else, such as class names, is left alone):
    - JSX text:                     <h1>We solve problems</h1>
    - content attributes:           alt, title, label, placeholder, caption, eyebrow, heading, subline, description,
                                    aria-label, and src / href / poster when they hold a path or URL
    - content object properties:    { title: '…', label: '…', quote: '…', src: '/assets/…' } (see PROPS)

  Keys are `file#hash` of the original text (with ~2, ~3 for repeats in one file), so they stay stable when code around
  them moves. If the original text itself is changed in code, its old edit simply no longer applies.

  The same plugin, run in "collect" mode by the CMS server, lists every entry (the admin's content inventory).
*/

export const INCLUDE = /[\\/]src[\\/](pages|sections|components)[\\/]/
// Drawings (their labels are part of the artwork), the admin itself and the CMS runtime are not instrumented.
export const EXCLUDE = /[\\/](admin|cms)[\\/]|Art\.tsx$|[\\/]iso\.tsx$|[\\/]Preloader\.tsx$|[\\/]au[\\/]|EngineeringPlanArt\.tsx$|StudioStack\.tsx$|[\\/]Motion\.tsx$/

const ATTRS = new Set(['alt', 'title', 'label', 'placeholder', 'caption', 'eyebrow', 'heading', 'subline', 'description', 'aria-label', 'copy'])
const URL_ATTRS = new Set(['src', 'href', 'poster'])
export const PROPS = new Set([
  'title', 'label', 'text', 'body', 'caption', 'alt', 'src', 'href', 'poster', 'name', 'quote', 'role', 'company', 'note',
  'figure', 'lead', 'intro', 'description', 'summary', 'heading', 'eyebrow', 'copy', 'subline', 'detail', 'value', 'cta',
])
const URLISH = /^(\/|https?:|mailto:|tel:|#)/

export function hash(s) {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(36)
}

/** JSX text as React would render it (Babel's own whitespace rules). */
export function cleanJsxText(value) {
  const lines = value.split(/\r\n|\n|\r/)
  let lastNonEmpty = 0
  lines.forEach((l, i) => {
    if (/[^ \t]/.test(l)) lastNonEmpty = i
  })
  let str = ''
  lines.forEach((line, i) => {
    let t = line.replace(/\t/g, ' ')
    if (i !== 0) t = t.replace(/^[ ]+/, '')
    if (i !== lines.length - 1) t = t.replace(/[ ]+$/, '')
    if (t) {
      if (i !== lastNonEmpty) t += ' '
      str += t
    }
  })
  return str
}

export const relFile = (filename) => filename.replace(/\\/g, '/').replace(/^.*?\/src\//, 'src/')

const isContentText = (s) => /[A-Za-z0-9]/.test(s)

/** The nearest named block around a node, so the admin can group entries the way the page is built. */
function groupOf(path) {
  let p = path.parentPath
  while (p) {
    if (p.isJSXElement()) {
      const open = p.node.openingElement
      const name = open.name.type === 'JSXIdentifier' ? open.name.name : ''
      const attr = (n) => {
        const a = open.attributes.find((x) => x.type === 'JSXAttribute' && x.name.name === n)
        return a && a.value && a.value.type === 'StringLiteral' ? a.value.value : null
      }
      if (name === 'section' || name === 'footer' || name === 'header') return attr('aria-label') || attr('id') || attr('aria-labelledby') || name
      if (/^(PageHero|DivisionHero|SectionHead|Statement|Footer|Part|ProcessNarrative)$/.test(name)) return attr('label') || attr('eyebrow') || attr('title') || name
    }
    if (p.isFunctionDeclaration() && p.node.id && /^[A-Z]/.test(p.node.id.name)) return p.node.id.name
    if (p.isVariableDeclarator() && p.node.id.type === 'Identifier' && /^[A-Z_]+$/.test(p.node.id.name)) return p.node.id.name
    p = p.parentPath
  }
  return 'Page'
}

/** The visitor. Per-file helpers (keyFor, call, record) are attached by makeCmsPlugin. */
function cmsTextPlugin({ types: t }, options = {}) {
  return {
    name: 'aurel-cms-text',
    pre(file) {
      const filename = file.opts.filename || ''
      this.active = INCLUDE.test(filename) && !EXCLUDE.test(filename)
      this.file = relFile(filename)
      this.seen = new Map()
      this.used = false
    },
    visitor: {
      Program: {
        exit(path) {
          if (!this.used || options.collect) return
          path.unshiftContainer('body', t.importDeclaration([t.importSpecifier(t.identifier('__cms'), t.identifier('__cms'))], t.stringLiteral('/src/cms/text.ts')))
        },
      },
      JSXText(path) {
        if (!this.active) return
        const text = cleanJsxText(path.node.value)
        if (!isContentText(text)) return
        const lead = text.match(/^\s*/)[0]
        const tail = text.match(/\s*$/)[0]
        const core = text.trim()
        const key = this.keyFor(core)
        this.record(path, key, core, 'text')
        if (options.collect) return
        const nodes = []
        if (lead) nodes.push(t.jsxText(lead))
        nodes.push(t.jsxExpressionContainer(this.call(key, core)))
        if (tail) nodes.push(t.jsxExpressionContainer(t.stringLiteral(tail)))
        path.replaceWithMultiple(nodes)
      },
      JSXAttribute(path) {
        if (!this.active) return
        const name = path.node.name.type === 'JSXIdentifier' ? path.node.name.name : ''
        const v = path.node.value
        if (!v || v.type !== 'StringLiteral') return
        const s = v.value
        const ok = ATTRS.has(name) ? isContentText(s) : URL_ATTRS.has(name) && URLISH.test(s) && s !== '#'
        if (!ok) return
        const key = this.keyFor(s)
        this.record(path, key, s, URL_ATTRS.has(name) ? (name === 'href' ? 'link' : 'media') : 'attr', name)
        if (options.collect) return
        path.node.value = t.jsxExpressionContainer(this.call(key, s))
      },
      // Plain lists of sentences in a named constant (e.g. the statement's lines): `const LINES = ['…', '…']`.
      StringLiteral(path) {
        if (!this.active || !path.parentPath.isArrayExpression()) return
        const decl = path.parentPath.parentPath
        if (!decl || !decl.isVariableDeclarator() || decl.node.id.type !== 'Identifier') return
        const name = decl.node.id.name
        if (!/^[A-Z][A-Z0-9_]*$/.test(name) || /FILTER|CATEGOR|DIVISION|SHAPE|SIZE/.test(name)) return
        const s = path.node.value
        if (!(/\s/.test(s.trim()) && isContentText(s)) && !(URLISH.test(s) && s.length > 1)) return
        const key = this.keyFor(s)
        this.record(path, key, s, URLISH.test(s) ? 'media' : 'prop', name.toLowerCase())
        if (options.collect) return
        path.replaceWith(this.call(key, s))
        path.skip()
      },
      ObjectProperty(path) {
        if (!this.active) return
        const k = path.node.key
        const name = k.type === 'Identifier' ? k.name : k.type === 'StringLiteral' ? k.value : ''
        const v = path.node.value
        if (!PROPS.has(name) || v.type !== 'StringLiteral' || path.node.computed) return
        const s = v.value
        const urlish = name === 'src' || name === 'href' || name === 'poster'
        if (urlish ? !URLISH.test(s) || s === '#' : !isContentText(s)) return
        const key = this.keyFor(s)
        this.record(path, key, s, urlish ? (name === 'href' ? 'link' : 'media') : 'prop', name)
        if (options.collect) return
        path.node.value = this.call(key, s)
      },
    },
  }
}

/**
 * The Babel plugin. `options.collect` (an array) switches it to inventory mode: entries are pushed there and the code
 * is left untouched.
 */
export function makeCmsPlugin(options = {}) {
  return (api) => {
    const plugin = cmsTextPlugin(api, options)
    const pre = plugin.pre
    plugin.pre = function (file) {
      pre.call(this, file)
      const t = api.types
      this.keyFor = (text) => {
        const base = `${this.file}#${hash(text)}`
        const n = (this.seen.get(base) || 0) + 1
        this.seen.set(base, n)
        return n === 1 ? base : `${base}~${n}`
      }
      this.call = (key, text) => {
        this.used = true
        return t.callExpression(t.identifier('__cms'), [t.stringLiteral(key), t.stringLiteral(text)])
      }
      this.record = (path, key, text, kind, attr) => {
        if (!options.collect) return
        options.collect.push({ key, file: this.file, text, kind, attr: attr || null, line: path.node.loc ? path.node.loc.start.line : 0, group: groupOf(path) })
      }
    }
    return plugin
  }
}
