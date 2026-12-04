/*
  Builds the lighting walkthrough videos for the Aurel Engineering page (05 On-site execution).

    node render/build-walkthrough.mjs            render the frames in Blender (Eevee, 1280), then compose and encode
    node render/build-walkthrough.mjs --compose  only compose, from frames already in render/out/walkthrough
    node render/build-walkthrough.mjs --engine cycles --samples 256 --width 1920
                                                 any other options go to render/walkthrough.py (see render/README.md)

  Joins the seven shots of render/walkthrough.py with cross-dissolves and writes, to
  public/assets/engineering/walkthrough/:
    walkthrough-1280.mp4   the full walkthrough, 1280 x 720 (desktop)
    walkthrough-854.mp4    the same, 854 x 480 (phones)
    preview-640.mp4        the opening overview as a short silent loop, for the card
    poster.jpg             a still of the whole plan lit
  Needs Blender (BLENDER_PATH or the default Windows install) and ffmpeg on PATH. No npm dependencies.
  Keep SHOTS and FADE in step with render/walkthrough.py and the chapter times in EngineeringPage.tsx.
*/
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const fi = process.argv.indexOf('--frames')
const FRAMES = fi > -1 ? resolve(process.argv[fi + 1]) : join(ROOT, 'render', 'out', 'walkthrough')
const OUT = join(ROOT, 'public', 'assets', 'engineering', 'walkthrough')
const FPS = 24
const FADE = 0.75
/** Shot folders and lengths in frames, as rendered by walkthrough.py. */
const SHOTS = [
  ['0-overview', 132],
  ['1-living', 108],
  ['2-dining', 96],
  ['3-bedroom', 96],
  ['4-kitchen', 96],
  ['5-hall', 96],
  ['6-closing', 120],
]
const BLENDER = [process.env.BLENDER_PATH, 'C:/Program Files/Blender Foundation/Blender 2.83/blender.exe', 'blender'].find((p) => p && (p === 'blender' || existsSync(p)))

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: 'inherit' })
  if (r.status !== 0) throw new Error(`${cmd} failed`)
}
const ff = (...a) => run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a])

if (!process.argv.includes('--compose')) {
  const extra = process.argv.slice(2).filter((x, i, all) => x !== '--frames' && all[i - 1] !== '--frames')
  const defaults = extra.length ? [] : ['--samples', '40', '--width', '1280']
  run(BLENDER, ['--background', '--factory-startup', '--python', join(ROOT, 'render', 'walkthrough.py'), '--', FRAMES, ...defaults, ...extra])
}
mkdirSync(OUT, { recursive: true })

// Cross-dissolve chain: each shot starts FADE seconds before the previous one ends.
const inputs = SHOTS.flatMap(([dir]) => ['-framerate', String(FPS), '-i', join(FRAMES, dir, '%04d.png')])
let offset = 0
let last = '[0:v]'
const chain = []
const starts = [0]
SHOTS.slice(1).forEach(([, frames], i) => {
  offset += SHOTS[i][1] / FPS - FADE
  starts.push(+offset.toFixed(2))
  const out = `[v${i + 1}]`
  chain.push(`${last}[${i + 1}:v]xfade=transition=fade:duration=${FADE}:offset=${offset.toFixed(3)}${out}`)
  last = out
})
const total = offset + SHOTS[SHOTS.length - 1][1] / FPS
// A short fade up from black at the start and down at the end.
chain.push(`${last}scale=1280:720:flags=lanczos,fade=t=in:st=0:d=0.5,fade=t=out:st=${(total - 0.6).toFixed(2)}:d=0.6,format=yuv420p[v]`)
const x264 = ['-c:v', 'libx264', '-preset', 'slow', '-tune', 'film', '-movflags', '+faststart', '-r', String(FPS)]

ff(...inputs, '-filter_complex', chain.join(';'), '-map', '[v]', ...x264, '-crf', '19', join(OUT, 'walkthrough-1280.mp4'))
ff('-i', join(OUT, 'walkthrough-1280.mp4'), '-vf', 'scale=854:480:flags=lanczos', ...x264, '-crf', '23', join(OUT, 'walkthrough-854.mp4'))
// The card's loop: the overview, lights coming on, fading in and out so the loop has no jump.
const pv = SHOTS[0][1] / FPS
ff('-framerate', String(FPS), '-i', join(FRAMES, SHOTS[0][0], '%04d.png'), '-vf', `scale=640:360:flags=lanczos,fade=t=in:st=0:d=0.4,fade=t=out:st=${(pv - 0.5).toFixed(2)}:d=0.5,format=yuv420p`, ...x264, '-crf', '24', join(OUT, 'preview-640.mp4'))
ff('-i', join(FRAMES, SHOTS[SHOTS.length - 1][0], String(SHOTS[SHOTS.length - 1][1]).padStart(4, '0') + '.png'), '-vf', 'scale=1280:-2:flags=lanczos', '-q:v', '3', join(OUT, 'poster.jpg'))
console.log(`Walkthrough ${total.toFixed(2)} s. Shot start times (s): ${starts.join(', ')}`)
