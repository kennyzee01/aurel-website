import { useEffect, useRef, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import { ArtMotion, BusinessArt, IdeaArt, ProductArt, SpaceArt, SystemArt } from '../src/components/WorkArt'

/*
  Aurel Studio — the five bento drawings as Instagram motion pieces. A frame for exporting video, separate from the
  website: it renders the website's own drawings (WorkArt.tsx) untouched, and moves their existing parts.

  Every frame is a pure function of time: `window.__seek(t)` lays out the whole frame for second t, so
  render.mjs can step through it frame by frame. Open /motion/?scene=01&play to watch one live.
  Each piece starts and ends on the same empty sheet, so it loops without a seam.
*/

/* Time ------------------------------------------------------------------------------------------------------- */

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const eOut = (p: number) => 1 - Math.pow(1 - p, 3)
const eIn = (p: number) => p * p * p
const eInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
const eExpo = (p: number) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p))
const eBack = (p: number, c = 1.35) => (p <= 0 ? 0 : 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2))

/* The drawing's own elements ---------------------------------------------------------------------------------- */

const NS = 'http://www.w3.org/2000/svg'
type St = { x?: number; y?: number; s?: number; o?: number }

/** Move an element rigidly (translate and uniform scale only, so no geometry is ever distorted). */
function put(el: Element, { x = 0, y = 0, s = 1, o = 1 }: St) {
  const st = (el as SVGElement).style
  st.transform = `translate(${x.toFixed(3)}px, ${y.toFixed(3)}px) scale(${s.toFixed(4)})`
  st.opacity = String(clamp(o))
}
const fade = (el: Element, o: number) => ((el as SVGElement).style.opacity = String(clamp(o)))
function origin(el: Element, o = '50% 50%') {
  const st = (el as SVGElement).style
  st.transformBox = 'fill-box'
  st.transformOrigin = o
}
/** Gather sibling elements into one group, so they can move together (or carry SMIL motion of their own). */
function wrap(nodes: Element[]) {
  const g = document.createElementNS(NS, 'g')
  nodes[0].parentNode!.insertBefore(g, nodes[0])
  nodes.forEach((n) => g.appendChild(n))
  return g
}
function defsOf(svg: SVGSVGElement) {
  let d = svg.querySelector(':scope > defs')
  if (!d) {
    d = document.createElementNS(NS, 'defs')
    svg.prepend(d)
  }
  return d
}
let uid = 0
/**
 * Draw a line on: a mask holding a solid copy of the geometry is stroked progressively, so a dashed or thin line
 * appears exactly as drawn, just from one end to the other. Returns a setter for progress (0..1).
 */
function drawer(geom: Element, target: Element = geom, width = 8) {
  const svg = (geom as SVGGraphicsElement).ownerSVGElement!
  const id = `draw-${uid++}`
  const mask = document.createElementNS(NS, 'mask')
  mask.id = id
  mask.setAttribute('maskUnits', 'userSpaceOnUse')
  for (const [k, v] of Object.entries({ x: -3000, y: -3000, width: 6000, height: 6000 })) mask.setAttribute(k, String(v))
  const c = geom.cloneNode(false) as SVGGeometryElement
  for (const a of ['class', 'mask', 'stroke-dasharray', 'stroke-opacity', 'opacity', 'style', 'clip-path']) c.removeAttribute(a)
  c.setAttribute('stroke', '#fff')
  c.setAttribute('fill', 'none')
  c.setAttribute('stroke-width', String(width))
  c.setAttribute('vector-effect', 'none')
  c.setAttribute('stroke-linecap', 'butt')
  mask.appendChild(c)
  defsOf(svg).appendChild(mask)
  target.setAttribute('mask', `url(#${id})`)
  const len = c.getTotalLength()
  c.style.strokeDasharray = `${len} ${len}`
  return (p: number) => {
    c.style.visibility = p <= 0 ? 'hidden' : 'visible'
    c.style.strokeDashoffset = String(len * (1 - clamp(p)))
  }
}
/** A rectangular wipe (a clip in drawing units), for reveals such as walls rising. */
function clipRect(svg: SVGSVGElement, target: Element) {
  const id = `clip-${uid++}`
  const cp = document.createElementNS(NS, 'clipPath')
  cp.id = id
  const r = document.createElementNS(NS, 'rect')
  cp.appendChild(r)
  defsOf(svg).appendChild(cp)
  target.setAttribute('clip-path', `url(#${id})`)
  return (x: number, y: number, w: number, h: number) => {
    r.setAttribute('x', String(x))
    r.setAttribute('y', String(y))
    r.setAttribute('width', String(w))
    r.setAttribute('height', String(h))
  }
}
/** The drawing's SMIL clock (the travelling pieces), held still and set by hand each frame. */
function smil(svg: SVGSVGElement) {
  svg.pauseAnimations()
  return (s: number) => svg.setCurrentTime(Math.max(0, s))
}
function kids(svg: Element, expect: number, name: string) {
  const k = [...svg.children].filter((c) => c.tagName !== 'defs')
  if (k.length !== expect) console.warn(`[motion] ${name}: expected ${expect} parts, found ${k.length}. Has WorkArt.tsx changed?`)
  return k
}

/* Scenes ------------------------------------------------------------------------------------------------------- */

type Scene = {
  n: string
  title: string
  sub: string
  Art: ComponentType
  cls?: string
  /** Length in seconds. */
  D: number
  /** How large the drawing sits in its stage (1 = fitted), and how far it is nudged down, in px. */
  zoom?: number
  dy?: number
  setup: (art: HTMLElement) => (t: number) => void
}

/**
 * 01 A product. The screen splits into its three layers, which slide out towards us one after another; the guides
 * and the component tray arrive; the lavender button travels from the tray into the interface; a pointer comes in
 * and presses it, and the touch ripples. At the end the layers fold back into the screen.
 */
function product(art: HTMLElement) {
  const svg = art.querySelector('svg')!
  const k = kids(svg, 11, 'product')
  const device = [k[0], k[1], k[2]]
  const [guides, tray, from, trace, to] = [k[3], k[7], k[8], k[9], k[10]]
  const layers = [k[4], k[5], k[6]]
  const btn = k[6].querySelector('.pa-btn')!
  const rings = [...k[6].querySelectorAll('.pa-ring')]
  const cursor = k[6].lastElementChild!
  // Where each layer sits when folded flat against the screen (its distance back along y, projected).
  const off = [18, 36, 54].map((d) => [d * Math.cos(Math.PI / 6), -d * 0.5])
  const drawTrace = drawer(trace, trace, 6)
  ;[...rings, from, to].forEach((e) => origin(e))
  const parts = [...tray.children]
  return (t: number) => {
    const fold = eInOut(prog(t, 5.95, 6.6))
    const out = 1 - eIn(prog(t, 6.3, 6.9))
    const dv = eOut(prog(t, 0.45, 1.3))
    device.forEach((d) => put(d, { y: (1 - dv) * 16, o: dv * out }))
    layers.forEach((l, i) => {
      const a = 1.35 + i * 0.24
      const v = eExpo(prog(t, a, a + 0.9)) * (1 - fold)
      put(l, { x: off[i][0] * (1 - v), y: off[i][1] * (1 - v), o: prog(t, a - 0.05, a + 0.2) * out })
    })
    put(guides, { o: eOut(prog(t, 2.3, 2.9)) * (1 - fold) })
    parts.forEach((p, i) => {
      const v = eOut(prog(t, 2.15 + i * 0.07, 2.7 + i * 0.07))
      put(p, { y: (1 - v) * -12, o: v * out })
    })
    put(from, { s: eBack(prog(t, 2.9, 3.2)), o: (t > 2.9 ? 1 : 0) * out })
    drawTrace(eInOut(prog(t, 3.05, 3.75)) * (1 - prog(t, 5.95, 6.35)))
    put(to, { s: eBack(prog(t, 3.7, 4.0)), o: (t > 3.7 ? 1 : 0) * out })
    const c = eOut(prog(t, 3.75, 4.3))
    put(cursor, { x: (1 - c) * 24 + fold * 10, y: (1 - c) * 28 + fold * 12, o: c * (1 - prog(t, 5.8, 6.1)) })
    const press = Math.sin(prog(t, 4.35, 4.65) * Math.PI)
    put(btn, { y: press * 1.4 })
    rings.forEach((r, i) => {
      const start = 4.45 + i * 0.22
      if (t < start || t > 6.1) return put(r, { o: 0 })
      const q = ((t - start) % 1.35) / 1.35
      put(r, { s: 0.55 + q * 1.1, o: (1 - q) * (1 - prog(t, 5.7, 6.0)) })
    })
  }
}

/**
 * 02 A space. The floor is laid and its tiles drawn; the walls rise from it; light comes through the window and
 * spreads across the floor; the bench and plinth arrive, and the sphere drops onto the plinth and settles. The light
 * moves slowly while it holds. At the end the sphere lifts away and the room fades.
 */
function space(art: HTMLElement) {
  const svg = art.querySelector('svg')!
  const k = kids(svg, 16, 'space')
  const [floor, tiles, light, bench, plinth, orb, dims, dimText] = [k[0], k[1], k[2], k[11], k[12], k[13], k[14], k[15]]
  const walls = wrap(k.slice(3, 11))
  const wipe = clipRect(svg, walls)
  const tileLines = [...tiles.querySelectorAll('line')]
  const drawTiles = tileLines.map((l) => drawer(l, l, 4))
  const drawDims = [...dims.querySelectorAll('line')].map((l) => drawer(l, l, 4))
  return (t: number) => {
    const out = 1 - eIn(prog(t, 6.25, 6.9))
    const f = eOut(prog(t, 0.45, 1.2))
    put(floor, { y: (1 - f) * 14, o: f * out })
    put(tiles, { y: (1 - f) * 14, o: out })
    drawTiles.forEach((d, i) => d(eInOut(prog(t, 0.9 + i * 0.05, 1.5 + i * 0.05))))
    // Walls: wiped up from the floor line.
    const w = eInOut(prog(t, 1.25, 2.15))
    wipe(-200, 52 - w * 130, 400, 400)
    put(walls, { o: out })
    const l = eOut(prog(t, 2.2, 3.3))
    const drift = eInOut(prog(t, 3.3, 6.2))
    put(light, { x: (1 - l) * 12 - drift * 3.5, y: (1 - l) * -7 + drift * 1.2, o: l * (1 - eIn(prog(t, 5.9, 6.4))) })
    const b = eOut(prog(t, 2.45, 3.0))
    put(bench, { y: (1 - b) * 10, o: b * out })
    const p = eOut(prog(t, 2.65, 3.25))
    put(plinth, { y: (1 - p) * 12, o: p * out })
    const drop = eBack(prog(t, 3.2, 3.9), 1.1)
    const lift = eInOut(prog(t, 5.95, 6.6))
    put(orb, { y: (1 - drop) * -58 - lift * 44, o: prog(t, 3.2, 3.35) * (1 - prog(t, 6.2, 6.6)) })
    drawDims.forEach((d, i) => d(eInOut(prog(t, 3.8 + i * 0.1, 4.4 + i * 0.1))))
    put(dims, { o: out })
    fade(dimText, prog(t, 4.3, 4.7) * out)
  }
}

/**
 * 03 A system. The machine is assembled module by module, in the order work flows through it: hopper, sensor, track,
 * gate, lanes, controller, bins. The wiring is drawn in; the gate's sensor wakes; then the line runs, sorting
 * lavender from white. At the end the pieces stop and the modules lift away in reverse.
 */
function system(art: HTMLElement) {
  const svg = art.querySelector('svg')!
  const k = kids(svg, 30, 'system')
  const pieces = wrap(k.slice(20, 24))
  const clock = smil(svg)
  // The sensor light and its beam blink inside wrappers that move with their modules.
  const led = k[11]
  const beam = k[6]
  const slot = [...k]
  slot[11] = wrap([led])
  slot[6] = wrap([beam])
  const groups = [[2, 3], [4, 5, 6], [7, 8], [10, 11, 12], [13, 14], [15, 16], [17, 18, 19], [24, 25, 26], [27, 28, 29]].map((ix) => ix.map((i) => slot[i]))
  const wires = [...k[9].querySelectorAll('path')].map((p) => drawer(p, p, 5))
  return (t: number) => {
    const out = 1 - eIn(prog(t, 6.45, 6.95))
    const pl = eOut(prog(t, 0.4, 1.05))
    put(k[0], { y: (1 - pl) * 12, o: pl * out })
    put(k[1], { y: (1 - pl) * 12, o: pl * out })
    groups.forEach((g, i) => {
      const a = 0.95 + i * 0.17
      const v = eOut(prog(t, a, a + 0.55))
      const lift = eInOut(prog(t, 5.95 + (groups.length - i) * 0.04, 6.45 + (groups.length - i) * 0.04))
      g.forEach((e) => put(e, { y: (1 - v) * -34 - lift * 26, o: v * (1 - lift) }))
    })
    wires.forEach((d, i) => d(eInOut(prog(t, 2.75 + i * 0.15, 3.35 + i * 0.15)) * (1 - prog(t, 5.9, 6.2))))
    // The gate's sensor: wakes at 3.2, then blinks once a second while the line runs.
    const running = t > 3.2 && t < 5.95
    fade(led, running ? ((t - 3.2) % 1 < 0.62 ? 1 : 0.35) : 1)
    fade(beam, running ? ((t - 3.25) % 1 < 0.5 ? 1 : 0.45) : 0)
    fade(pieces, prog(t, 3.3, 3.6) * (1 - prog(t, 5.8, 6.1)))
    clock(t - 3.3 + 8)
  }
}

/**
 * 04 A business. The platform settles, and the ring road is drawn around it; the workshop goes up, its roof one tooth
 * at a time; the shop goes up and its awning unrolls stripe by stripe; the takings stack up coin by coin; the
 * customers arrive. Then the loop runs: parcels out, coins back. At the end it all fades back down.
 */
function business(art: HTMLElement) {
  const svg = art.querySelector('svg')!
  const k = kids(svg, 29, 'business')
  const clock = smil(svg)
  const movers = [15, 16, 21, 22, 23, 24, 25].map((i) => wrap([k[i]]))
  const road = wrap([k[1], k[2]])
  const drawRoad = drawer(road.lastElementChild!, road, 18)
  origin(k[0])
  const figures = [k[26], k[27], k[28]]
  figures.forEach((f) => origin(f, '50% 100%'))
  const coins = [k[17], k[18], k[19], k[20]]
  return (t: number) => {
    const out = 1 - eIn(prog(t, 6.35, 6.95))
    const d = eOut(prog(t, 0.4, 1.2))
    put(k[0], { s: 0.94 + d * 0.06, y: (1 - d) * 10, o: d * out })
    drawRoad(eInOut(prog(t, 0.95, 2.0)))
    put(road, { o: out })
    const ws = eOut(prog(t, 1.45, 2.0))
    ;[k[3], k[7]].forEach((e) => put(e, { y: (1 - ws) * 16, o: ws * out }))
    ;[k[4], k[5], k[6]].forEach((e, i) => {
      const v = eBack(prog(t, 1.8 + i * 0.12, 2.2 + i * 0.12))
      put(e, { y: (1 - v) * -12, o: prog(t, 1.8 + i * 0.12, 1.95 + i * 0.12) * out })
    })
    const sh = eOut(prog(t, 1.7, 2.25))
    ;[k[8], k[9], k[10]].forEach((e) => put(e, { y: (1 - sh) * 16, o: sh * out }))
    ;[k[11], k[12], k[13], k[14]].forEach((e, i) => {
      const v = eOut(prog(t, 2.2 + i * 0.09, 2.5 + i * 0.09))
      put(e, { y: (1 - v) * -6, o: v * out })
    })
    coins.forEach((c, i) => {
      const v = eBack(prog(t, 2.45 + i * 0.16, 2.85 + i * 0.16), 1.1)
      const up = eInOut(prog(t, 6.0 + (3 - i) * 0.05, 6.45 + (3 - i) * 0.05))
      put(c, { y: (1 - v) * -36 - up * 18, o: prog(t, 2.45 + i * 0.16, 2.55 + i * 0.16) * (1 - up) })
    })
    figures.forEach((f, i) => {
      const v = eBack(prog(t, 3.0 + i * 0.12, 3.45 + i * 0.12))
      const gone = eIn(prog(t, 6.0 + i * 0.06, 6.35 + i * 0.06))
      put(f, { s: Math.max(0.001, v * (1 - gone)), o: prog(t, 3.0 + i * 0.12, 3.1 + i * 0.12) })
    })
    movers.forEach((m) => fade(m, prog(t, 3.5, 3.8) * (1 - prog(t, 5.85, 6.15))))
    clock(t - 3.5 + 12)
  }
}

/**
 * 05 An Idea. One thought, followed: a sheet is laid down and a quick sketch drawn on it; a pencil rolls in; the
 * thought appears above it. The thread runs on, and at each stop the form gets more real: a scatter of points, then
 * the structure drawn edge by edge, then the solid thing, its lavender block set down last. The thread keeps
 * running while it holds; at the end everything fades back to the empty sheet.
 */
function idea(art: HTMLElement) {
  const svg = art.querySelectorAll('svg')[1] as SVGSVGElement
  const k = kids(svg, 5, 'idea')
  const stages = k.slice(0, 4).map((s) => ({ el: s.firstElementChild!, label: s.lastElementChild! }))
  const thread = k[4] as SVGPathElement
  // Lengths along the thread where it reaches each stage, measured on its own segments.
  const segs = (thread.getAttribute('d') ?? '').split(/(?=[QC])/)
  const probe = document.createElementNS(NS, 'path')
  svg.appendChild(probe)
  const at = segs.map((_, i) => {
    probe.setAttribute('d', segs.slice(0, i + 1).join(' '))
    return probe.getTotalLength()
  })
  probe.remove()
  const total = at[at.length - 1]
  const drawThread = drawer(thread, thread, 6)

  const [n1, n2, n3, n4] = stages.map((s) => [...s.el.children])
  const sketch = [...n1[1].querySelectorAll('path')].map((p) => drawer(p, p, 4))
  const sparkRings = n1[5]
  origin(sparkRings)
  origin(n1[6])
  n2.slice(2).forEach((d) => origin(d))
  n3.slice(25).forEach((d) => origin(d))
  const edges = n3.slice(1, 25).map((l) => drawer(l, l, 4))

  // Thread progress (as length along it) at time t: three runs, each landing on the next stage.
  const runs: [number, number, number, number][] = [
    [2.45, 3.05, 0, at[1]],
    [3.65, 4.4, at[1], at[2]],
    [4.95, 5.45, at[2], total],
  ]
  return (t: number) => {
    const out = (i: number) => 1 - eIn(prog(t, 7.0 + i * 0.09, 7.55 + i * 0.09))
    // 01 Notion
    const sh = eOut(prog(t, 0.45, 1.1))
    put(n1[0], { y: (1 - sh) * 10, o: sh * out(0) })
    sketch.forEach((d, i) => d(eInOut(prog(t, 1.0 + i * 0.12, 1.75 + i * 0.12))))
    put(n1[1], { y: (1 - sh) * 10, o: out(0) })
    const pen = eOut(prog(t, 1.45, 2.1))
    ;[n1[2], n1[3]].forEach((e) => put(e, { x: (1 - pen) * 26, y: (1 - pen) * 15, o: pen * out(0) }))
    put(n1[4], { o: prog(t, 1.95, 2.25) * out(0) })
    put(n1[6], { s: eBack(prog(t, 2.05, 2.4)), o: (t > 2.05 ? 1 : 0) * out(0) })
    const breathe = t > 2.9 ? 1 + 0.08 * Math.sin((t - 2.9) * 2.4) : 1
    put(sparkRings, { s: (0.2 + 0.8 * eOut(prog(t, 2.15, 2.85))) * breathe, o: prog(t, 2.15, 2.4) * out(0) })
    // 02 Points
    put(n2[0], { o: prog(t, 2.8, 3.2) * out(1) })
    n2.slice(2).forEach((d, i) => put(d, { s: eBack(prog(t, 2.9 + i * 0.045, 3.2 + i * 0.045)), o: (t > 2.9 + i * 0.045 ? 1 : 0) * out(1) }))
    put(n2[1], { o: prog(t, 3.35, 3.8) * out(1) })
    // 03 Structure
    put(n3[0], { o: prog(t, 4.05, 4.4) * out(2) })
    edges.forEach((d, i) => d(eOut(prog(t, 4.15 + i * 0.022, 4.5 + i * 0.022))))
    n3.slice(1, 25).forEach((e) => fade(e, out(2)))
    n3.slice(25).forEach((d, i) => put(d, { s: eBack(prog(t, 4.6 + i * 0.02, 4.85 + i * 0.02)), o: (t > 4.6 + i * 0.02 ? 1 : 0) * out(2) }))
    // 04 Form
    const pl = eOut(prog(t, 5.15, 5.6))
    put(n4[0], { y: (1 - pl) * 8, o: pl * out(3) })
    const lo = eOut(prog(t, 5.35, 5.8))
    put(n4[1], { y: (1 - lo) * 14, o: lo * out(3) })
    const hi = eBack(prog(t, 5.65, 6.1), 1.2)
    put(n4[2], { y: (1 - hi) * -30, o: prog(t, 5.65, 5.8) * out(3) })
    // Labels
    ;[0.8, 2.85, 4.1, 5.2].forEach((a, i) => {
      const v = eOut(prog(t, a, a + 0.5))
      put(stages[i].label, { y: (1 - v) * 4, o: v * out(i) })
    })
    // The thread: drawn in three runs, then it keeps moving while the piece holds.
    let len = 0
    for (const [a, b, l0, l1] of runs) len = t >= b ? l1 : t > a ? l0 + (l1 - l0) * eInOut(prog(t, a, b)) : len
    drawThread(len / total)
    thread.style.strokeDashoffset = String(-Math.max(0, t - 5.45) * 12)
    fade(thread, 1 - eIn(prog(t, 6.9, 7.4)))
  }
}

const SCENES: Record<string, Scene> = {
  '01': { n: '01', title: 'A product', sub: 'An interface, pulled apart into what it is made of.', Art: ProductArt, D: 7, zoom: 1.08, dy: 10, setup: product },
  '02': { n: '02', title: 'A space', sub: 'A room shaped by its light.', Art: SpaceArt, D: 7, setup: space },
  '03': { n: '03', title: 'A system', sub: 'Every piece read, and sent where it belongs.', Art: SystemArt, D: 7, zoom: 1.1, dy: 18, setup: system },
  '04': { n: '04', title: 'A business', sub: 'Making, serving, and what comes back around.', Art: BusinessArt, D: 7, zoom: 1.1, dy: 6, setup: business },
  '05': { n: '05', title: 'An Idea', sub: 'From a note on paper to something real.', Art: IdeaArt, cls: 'idea', D: 8, setup: idea },
}

/* Frame -------------------------------------------------------------------------------------------------------- */

declare global {
  interface Window {
    __seek?: (t: number) => void
    __ready?: boolean
    __duration?: number
  }
}

function Frame({ scene, short }: { scene: Scene; short: boolean }) {
  const art = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const sub = useRef<HTMLParagraphElement>(null)
  const eyebrow = useRef<HTMLDivElement>(null) // the series label: constant, so the loop has no seam
  const brand = useRef<HTMLDivElement>(null)
  const { Art, D } = scene

  useEffect(() => {
    let raf = 0
    ;(async () => {
      await document.fonts.ready
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      const drive = scene.setup(art.current!)
      const seek = (t: number) => {
        drive(t)
        // Camera: a slow push in across the piece, and a slight settle on the way out.
        const push = eOut(prog(t, 0, D - 1.2))
        const z = scene.zoom ?? 1
        art.current!.style.transform = `translateY(${((scene.dy ?? 0) + (1 - push) * 6).toFixed(2)}px) scale(${(z * (1.045 - push * 0.045 - eIn(prog(t, D - 1, D)) * 0.012)).toFixed(4)})`
        // Type: the title rises out of its mask; the line and the eyebrow follow; all leave just before the loop.
        const tin = eExpo(prog(t, 0.35, 1.25))
        const tout = eIn(prog(t, D - 0.95, D - 0.45))
        title.current!.style.transform = `translateY(${((1 - tin) * 105 - tout * 105).toFixed(2)}%)`
        const s = eOut(prog(t, 0.7, 1.4)) * (1 - eIn(prog(t, D - 1.05, D - 0.55)))
        sub.current!.style.opacity = String(s)
        sub.current!.style.transform = `translateY(${((1 - eOut(prog(t, 0.7, 1.4))) * 8).toFixed(2)}px)`
        const b = eOut(prog(t, D - 2.7, D - 2.1)) * (1 - eIn(prog(t, D - 1.0, D - 0.55)))
        brand.current!.style.opacity = String(b)
        brand.current!.style.transform = `translateY(${((1 - eOut(prog(t, D - 2.7, D - 2.1))) * 6).toFixed(2)}px)`
      }
      window.__seek = seek
      window.__duration = D
      seek(0)
      window.__ready = true
      if (new URLSearchParams(location.search).has('play')) {
        const t0 = performance.now()
        const loop = () => {
          seek((((performance.now() - t0) / 1000) % D))
          raf = requestAnimationFrame(loop)
        }
        loop()
      }
    })()
    return () => cancelAnimationFrame(raf)
  }, [scene, D])

  return (
    <div className={`frame ${short ? 'short' : ''}`}>
      <span className="mark tl" />
      <span className="mark tr" />
      <span className="mark bl" />
      <span className="mark br" />
      <header className="top">
        <div ref={eyebrow} className="studio">
          What it could be
        </div>
        <div className="ticks">
          {Object.keys(SCENES).map((n) => (
            <i key={n} className={n === scene.n ? 'on' : ''} />
          ))}
          <span>{scene.n} / 05</span>
        </div>
      </header>
      <div className="stage">
        <div ref={art} className={`art ${scene.cls ?? ''}`}>
          <ArtMotion value>
            <Art />
          </ArtMotion>
        </div>
      </div>
      <footer className="foot">
        <div>
          <div className="mask">
            <h1 ref={title} className="title">
              {scene.title}
            </h1>
          </div>
          <p ref={sub} className="sub">
            {scene.sub}
          </p>
        </div>
        <div ref={brand} className="brand">
          <img src="/assets/logo-mark.svg" alt="" />
          Aurel Studio
        </div>
      </footer>
    </div>
  )
}

const q = new URLSearchParams(location.search)
const scene = SCENES[q.get('scene') ?? '01'] ?? SCENES['01']
createRoot(document.getElementById('root')!).render(<Frame scene={scene} short={q.has('short')} />)
