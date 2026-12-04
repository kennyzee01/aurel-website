#!/usr/bin/env node
/*
  Prepares a video for the web: the files the homepage Project Videos (sections/PortfolioGallery.tsx) play.

    node scripts/encode-video.mjs <input video> <output base, e.g. public/media/home/project-1>

  Writes, next to the output base:
    <base>.mp4              the full film for the expanded player: H.264 + AAC (when the source has sound), up to 1920 wide
    <base>-preview.mp4      the silent looping preview shown in the panel: H.264, 960 wide, 30 fps
    <base>-preview.webm     the same preview as VP9, smaller where the browser supports it
    <base>-preview-sm.mp4   a lighter preview for phones: H.264, 640 wide
    <base>.jpg              the poster: a frame one second in (first frames are often black), shown before (and
                            instead of) the video

  Every MP4 is "fast start" (its index at the front), so playback starts before the whole file has arrived.
  Needs ffmpeg and ffprobe on the PATH.
*/

import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

const [input, base] = process.argv.slice(2)
if (!input || !base) {
  console.error('Usage: node scripts/encode-video.mjs <input video> <output base>')
  process.exit(1)
}
mkdirSync(path.dirname(base), { recursive: true })

const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', input]).toString())
const hasAudio = probe.streams.some((s) => s.codec_type === 'audio')
const duration = Number(probe.streams.find((s) => s.codec_type === 'video')?.duration) || 10

const ff = (...args) => {
  console.log(`  ffmpeg … ${args.at(-1)}`)
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...(args[0] === '-ss' ? args.splice(0, 2) : []), '-i', input, ...args], { stdio: 'inherit' })
}
const only = process.env.ONLY?.split(',') // e.g. ONLY=full,poster re-makes just those files
// Never upscale; keep even dimensions for H.264.
const width = (w) => `scale='min(${w},iw)':-2:flags=lanczos`

console.log(`${input}${hasAudio ? ' (with sound)' : ' (silent)'}`)
const want = (k) => !only || only.includes(k)
// Bitrate caps keep long, detailed films small enough to deploy (GitHub's web upload takes files up to 25 MB).
if (want('full')) ff(
  '-vf', `${width(1920)},format=yuv420p`,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-maxrate', '4M', '-bufsize', '8M', '-profile:v', 'high',
  ...(hasAudio ? ['-c:a', 'aac', '-b:a', '128k'] : ['-an']),
  '-movflags', '+faststart', `${base}.mp4`,
)
if (want('preview')) ff(
  '-vf', `${width(960)},fps='min(30,source_fps)',format=yuv420p`,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-maxrate', '1.2M', '-bufsize', '2.4M', '-profile:v', 'high',
  '-an', '-movflags', '+faststart', `${base}-preview.mp4`,
)
if (want('webm')) ff(
  '-vf', `${width(960)},fps='min(30,source_fps)',format=yuv420p`,
  '-c:v', 'libvpx-vp9', '-crf', '38', '-b:v', '1M', '-deadline', 'good', '-cpu-used', '2', '-row-mt', '1',
  '-an', `${base}-preview.webm`,
)
if (want('mobile')) ff(
  '-vf', `${width(640)},fps='min(30,source_fps)',format=yuv420p`,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '29', '-maxrate', '900k', '-bufsize', '1.8M', '-profile:v', 'main',
  '-an', '-movflags', '+faststart', `${base}-preview-sm.mp4`,
)
if (want('poster')) ff('-ss', String(Math.min(1, duration / 4)), '-frames:v', '1', '-vf', `${width(1280)}`, '-q:v', '4', `${base}.jpg`)
