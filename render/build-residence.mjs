/*
  Builds the residence render used by the Aurel Engineering page (05 On-site execution).

    node render/build-residence.mjs                  render in Blender, then export the web images
    node render/build-residence.mjs --from file.png  only export, from an existing transparent render

  Needs Blender (BLENDER_PATH, or the default Windows install) and ffmpeg on PATH. No npm dependencies.
  Output: public/assets/engineering/residence-{1200,1600,2400}.webp, flattened onto white, with near-whites lifted to
  pure white so the image sits seamlessly on white pages and cards.
*/
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'public', 'assets', 'engineering')
const BLENDER = [process.env.BLENDER_PATH, 'C:/Program Files/Blender Foundation/Blender 2.83/blender.exe', '/Applications/Blender.app/Contents/MacOS/Blender', 'blender'].find((p) => p && (p === 'blender' || existsSync(p)))

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: 'inherit' })
  if (r.status !== 0) throw new Error(`${cmd} failed`)
}

const fromIdx = process.argv.indexOf('--from')
let png = fromIdx > -1 ? resolve(process.argv[fromIdx + 1]) : ''
if (!png) {
  png = join(mkdtempSync(join(tmpdir(), 'aurel-residence-')), 'residence.png')
  run(BLENDER, ['--background', '--factory-startup', '--python', join(ROOT, 'render', 'residence.py'), '--', png, '2400', '128'])
}

for (const w of [2400, 1600, 1200]) {
  run('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'lavfi', '-i', 'color=white:s=2400x1200',
    '-i', png,
    '-filter_complex', `[0][1]overlay=format=auto,format=rgb24,curves=all='0/0 0.5/0.5 0.92/0.975 0.965/1 1/1',scale=${w}:-1:flags=lanczos`,
    '-frames:v', '1', '-c:v', 'libwebp', '-quality', '88', '-compression_level', '6',
    join(OUT, `residence-${w}.webp`),
  ])
}
console.log('Wrote residence-{1200,1600,2400}.webp to', OUT)
