/*
  Renders the Aurel Studio bento motion pieces (motion/main.tsx) to video.

    node motion/render.mjs                 all five, both sizes, plus GIFs, contact sheet and the collection
    node motion/render.mjs 02 04           only those scenes
    node motion/render.mjs --keep-frames   keep the PNG frames

  No extra dependencies: it starts Vite (already in the project), drives the installed Chrome over the DevTools
  protocol (Node's built-in WebSocket), and encodes with ffmpeg (must be on PATH). Each frame is laid out by the
  page for an exact time (window.__seek), captured at 2x device pixels, so nothing depends on real-time playback.
*/
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'exports', 'aurel-bento-instagram')
const FPS = 30
/** Near-lossless H.264 tuned for flat artwork: sharp lines and type, in the 4:2:0 format Instagram expects. */
const X264 = ['-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'animation', '-crf', '8', '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart']
const NAMES = { '01': 'a-product', '02': 'a-space', '03': 'a-system', '04': 'a-business', '05': 'an-idea' }
const SIZES = [
  { key: 'main', w: 540, h: 675, crop: '1080:1350', dir: OUT },
  // The shorter cut. H.264 in the 4:2:0 format every player (and Instagram) expects needs even dimensions, so
  // 1080 x 1035 is delivered as 1080 x 1036.
  { key: 'short', w: 540, h: 518, crop: '1080:1036', dir: join(OUT, 'alt-1080x1036') },
]
const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p))

const args = process.argv.slice(2)
const keep = args.includes('--keep-frames')
const only = args.filter((a) => /^\d\d$/.test(a))
const scenes = Object.keys(NAMES).filter((n) => !only.length || only.includes(n))

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
function ff(...a) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a], { stdio: 'inherit' })
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${a.join(' ')}`)
}

/* A minimal DevTools-protocol client. */
async function connect(port) {
  let list
  for (let i = 0; i < 100 && !list; i++) {
    try {
      list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
    } catch {
      await sleep(100)
    }
  }
  const page = list.find((t) => t.type === 'page')
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((r, j) => ((ws.onopen = r), (ws.onerror = j)))
  let id = 0
  const pending = new Map()
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pending.has(m.id)) {
      const { r, j } = pending.get(m.id)
      pending.delete(m.id)
      m.error ? j(new Error(m.error.message)) : r(m.result)
    }
  }
  const send = (method, params = {}) => new Promise((r, j) => (pending.set(++id, { r, j }), ws.send(JSON.stringify({ id, method, params }))))
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value
  return { send, evaluate, close: () => ws.close() }
}

async function main() {
  if (!CHROME) throw new Error('Chrome not found: set CHROME_PATH')
  mkdirSync(OUT, { recursive: true })
  SIZES.forEach((s) => mkdirSync(s.dir, { recursive: true }))
  mkdirSync(join(OUT, 'gif'), { recursive: true })

  const vite = await createServer({ root: ROOT, logLevel: 'error', server: { port: 5191, strictPort: false } })
  await vite.listen()
  const base = vite.resolvedUrls.local[0].replace(/\/$/, '')

  const port = 9341
  const profile = mkdtempSync(join(tmpdir(), 'aurel-motion-'))
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--hide-scrollbars', '--mute-audio', '--no-first-run', '--force-color-profile=srgb', 'about:blank'], { stdio: 'ignore' })
  const cdp = await connect(port)
  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')

  const frameRoot = join(OUT, '.frames')
  try {
    for (const size of SIZES) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: size.w, height: size.h, deviceScaleFactor: 2, mobile: false })
      for (const n of scenes) {
        const file = `${n}-${NAMES[n]}`
        const dir = join(frameRoot, size.key, n)
        rmSync(dir, { recursive: true, force: true })
        mkdirSync(dir, { recursive: true })
        await cdp.send('Page.navigate', { url: `${base}/motion/?scene=${n}${size.key === 'short' ? '&short' : ''}` })
        await sleep(300)
        for (let i = 0; i < 200 && !(await cdp.evaluate('window.__ready === true').catch(() => false)); i++) await sleep(100)
        const D = await cdp.evaluate('window.__duration')
        const total = Math.round(D * FPS)
        process.stdout.write(`${size.key} ${file}: ${total} frames `)
        for (let f = 0; f < total; f++) {
          await cdp.evaluate(`(window.__seek(${f / FPS}), new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))`)
          const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true })
          writeFileSync(join(dir, `f${String(f).padStart(4, '0')}.png`), Buffer.from(data, 'base64'))
          if (f % 30 === 0) process.stdout.write('.')
        }
        const mp4 = join(size.dir, `${file}.mp4`)
        ff('-framerate', String(FPS), '-i', join(dir, 'f%04d.png'), '-vf', `crop=${size.crop}`, ...X264, mp4)
        if (size.key === 'main') {
          ff('-framerate', String(FPS), '-i', join(dir, 'f%04d.png'), '-vf', `crop=${size.crop},fps=25,split[a][b];[a]palettegen=max_colors=256:stats_mode=full:reserve_transparent=0[p];[b][p]paletteuse=dither=none:diff_mode=rectangle`, '-loop', '0', join(OUT, 'gif', `${file}.gif`))
          // The held, finished composition, for the contact sheet.
          ff('-i', join(dir, `f${String(Math.round((D - 1.6) * FPS)).padStart(4, '0')}.png`), '-vf', `crop=${size.crop}`, join(frameRoot, `still-${n}.png`))
        }
        console.log(' done')
      }
    }

    if (scenes.length === 5) {
      // Contact sheet: the five finished frames side by side.
      const stills = scenes.flatMap((n) => ['-i', join(frameRoot, `still-${n}.png`)])
      const scaled = scenes.map((_, i) => `[${i}]scale=432:540:flags=lanczos,pad=456:564:12:12:color=0xE6E6EC[s${i}]`).join(';')
      ff(...stills, '-filter_complex', `${scaled};${scenes.map((_, i) => `[s${i}]`).join('')}hstack=5,pad=iw+24:ih+24:12:12:color=0xE4E4EA`, join(OUT, 'contact-sheet.png'))
      // The collection: the five in order. Each starts and ends on the empty sheet, so they join without a seam.
      const list = join(frameRoot, 'concat.txt')
      writeFileSync(list, scenes.map((n) => `file '${join(OUT, `${n}-${NAMES[n]}.mp4`).replace(/\\/g, '/')}'`).join('\n'))
      ff('-f', 'concat', '-safe', '0', '-i', list, ...X264, join(OUT, '06-the-collection.mp4'))
    }
  } finally {
    cdp.close()
    chrome.kill()
    await vite.close()
    if (!keep) rmSync(frameRoot, { recursive: true, force: true })
    await sleep(500)
    rmSync(profile, { recursive: true, force: true, maxRetries: 5 })
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
