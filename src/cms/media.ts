/*
  Media sources, shared by the site and the admin. A media value is either a path to a file the site serves
  (/assets/…, /uploads/…), a direct link to an image or video hosted elsewhere (https://…/photo.jpg), or a YouTube or
  Vimeo link, which is shown with the platform's own player. An empty value means "no media": the site leaves the
  element out rather than showing a placeholder.
*/

export type Embed = { provider: 'youtube' | 'vimeo'; id: string; embed: string; thumb?: string }

const VIDEO_EXT = /\.(mp4|webm|mov|m4v|ogv)(\?.*)?(#.*)?$/i
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif|svg)(\?.*)?(#.*)?$/i

export const isVideoSrc = (src: string) => VIDEO_EXT.test(src)
export const isImageSrc = (src: string) => IMAGE_EXT.test(src)
export const isExternal = (src: string) => /^https?:\/\//i.test(src)

/** A YouTube or Vimeo link as an embeddable player, or null for any other address. */
export function embedOf(src: string): Embed | null {
  let u: URL
  try {
    u = new URL(src)
  } catch {
    return null
  }
  const host = u.hostname.replace(/^(www|m)\./, '')
  let yt = ''
  if (host === 'youtu.be') yt = u.pathname.slice(1).split('/')[0]
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (u.pathname === '/watch') yt = u.searchParams.get('v') ?? ''
    else {
      const m = u.pathname.match(/^\/(embed|shorts|live|v)\/([\w-]{6,})/)
      if (m) yt = m[2]
    }
  }
  if (yt && /^[\w-]{6,}$/.test(yt)) return { provider: 'youtube', id: yt, embed: `https://www.youtube-nocookie.com/embed/${yt}`, thumb: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const m = u.pathname.match(/(?:^|\/)(\d{5,})(?:\/|$)/)
    if (m) return { provider: 'vimeo', id: m[1], embed: `https://player.vimeo.com/video/${m[1]}` }
  }
  return null
}

/**
 * A YouTube or Vimeo player address with the given playback. Autoplay is only honoured muted by browsers, so an
 * autoplaying embed is always muted.
 */
export function embedUrl(e: Embed, pb: { autoplay?: boolean; loop?: boolean; muted?: boolean; controls?: boolean }) {
  const muted = pb.muted || pb.autoplay
  const q = new URLSearchParams()
  if (e.provider === 'youtube') {
    q.set('rel', '0')
    q.set('playsinline', '1')
    if (pb.autoplay) q.set('autoplay', '1')
    if (muted) q.set('mute', '1')
    if (pb.loop) {
      q.set('loop', '1')
      q.set('playlist', e.id)
    }
    if (pb.controls === false) q.set('controls', '0')
  } else {
    if (pb.autoplay) q.set('autoplay', '1')
    if (muted) q.set('muted', '1')
    if (pb.loop) q.set('loop', '1')
    if (pb.controls === false) q.set('controls', '0')
  }
  return `${e.embed}?${q}`
}
