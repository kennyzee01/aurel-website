import { useState, type CSSProperties, type ReactNode } from 'react'

/*
  Devices for presenting real product screens: a phone, a laptop and a cluster of phones. Everything is drawn in CSS and
  sized in container units (cqw), so a frame keeps its proportions at any width and the screen inside is never
  stretched: the screen image sets the device's height.
*/

/**
 * A bare phone screen: a capture at a phone screen's proportions (390×844 is 2.16; long scrolled pages are taller),
 * which needs a phone around it. Assets that already include a flat phone frame (the 480×982 sets, 2.05) and angled
 * renders (`hero-*`, under 2) are finished devices and must not get a second one; persona photos and wireframes are
 * not screens.
 */
export const isScreen = (pic: { w: number; h: number; name?: string }) => {
  const r = pic.h / pic.w
  return r > 2.08 && r < 3.1 && !/^(hero|persona|wire|photo)/.test(pic.name ?? '')
}

export type Tilt = 'left' | 'right' | 'back'
const TURN: Record<Tilt, string> = {
  left: 'perspective(2400px) rotateY(16deg) rotateX(4deg) rotateZ(-2deg)',
  right: 'perspective(2400px) rotateY(-16deg) rotateX(4deg) rotateZ(2deg)',
  back: 'perspective(2400px) rotateX(22deg) rotateZ(-8deg)',
}

/**
 * A phone around a screen: a titanium rim, the black bezel, the island and the side buttons. `tilt` turns it in space;
 * `crop` shows a long capture (a whole scrolled page) as its first phone-screenful.
 */
export function Phone({ children, tilt, crop = false, bare = false, className = '', style }: { children: ReactNode; tilt?: Tilt; crop?: boolean; bare?: boolean; className?: string; style?: CSSProperties }) {
  // An asset that is already a device: only placed, turned and shadowed.
  if (bare)
    return (
      <div className={`relative drop-shadow-[0_30px_40px_rgba(0,0,0,0.3)] ${className}`} style={{ transform: tilt && TURN[tilt], ...style }}>
        {children}
      </div>
    )
  return (
    <div className={`relative [container-type:inline-size] ${className}`} style={{ transform: tilt && TURN[tilt], ...style }}>
      <div className="relative rounded-[16.5cqw] bg-[linear-gradient(145deg,#4a4d52,#1c1d20_28%,#2c2e32_60%,#5c5f65)] p-[0.9cqw] shadow-[0_1px_2px_rgba(0,0,0,0.25),0_24px_48px_-16px_rgba(0,0,0,0.38),0_64px_110px_-36px_rgba(0,0,0,0.35)]">
        <div className="rounded-[15.6cqw] bg-[#0b0b0c] p-[3.3cqw]">
          <div className={`relative overflow-hidden rounded-[12.6cqw] bg-white ${crop ? 'aspect-[390/844] [&_img]:size-full [&_img]:object-cover [&_img]:object-top' : ''}`}>
            {children}
            <span aria-hidden className="absolute top-[2.6cqw] left-1/2 h-[7.8cqw] w-[28cqw] -translate-x-1/2 rounded-full bg-[#0b0b0c]" />
            <span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.14),rgba(255,255,255,0)_32%)]" />
          </div>
        </div>
      </div>
      <span aria-hidden className="absolute top-[19%] -left-[0.9cqw] h-[6%] w-[1cqw] rounded-l-[1cqw] bg-[#3a3c40]" />
      <span aria-hidden className="absolute top-[28%] -left-[0.9cqw] h-[9%] w-[1cqw] rounded-l-[1cqw] bg-[#3a3c40]" />
      <span aria-hidden className="absolute top-[39%] -left-[0.9cqw] h-[9%] w-[1cqw] rounded-l-[1cqw] bg-[#3a3c40]" />
      <span aria-hidden className="absolute top-[30%] -right-[0.9cqw] h-[13%] w-[1cqw] rounded-r-[1cqw] bg-[#3a3c40]" />
    </div>
  )
}

/**
 * A laptop around a desktop capture: the lid with its bezel and camera, and the base. The screen keeps a 16:10 window
 * onto the capture, from the top, so a long page shows its first screenful.
 */
export function Laptop({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative [container-type:inline-size] ${className}`}>
      <div className="mx-[7cqw] rounded-t-[2.2cqw] bg-[linear-gradient(160deg,#3d3f44,#16171a_40%,#26282c)] p-[0.5cqw] shadow-[0_30px_60px_-24px_rgba(0,0,0,0.45)]">
        <div className="relative rounded-t-[1.8cqw] bg-[#0b0b0c] px-[1.6cqw] pt-[2.2cqw] pb-[1.6cqw]">
          <span aria-hidden className="absolute top-[0.75cqw] left-1/2 size-[0.7cqw] -translate-x-1/2 rounded-full bg-[#2a2c30]" />
          <div className="relative aspect-[16/10] overflow-hidden bg-white [&_img]:size-full [&_img]:object-cover [&_img]:object-top [&_video]:size-full [&_video]:object-cover [&_video]:object-top">
            {children}
          </div>
        </div>
      </div>
      <div aria-hidden className="relative h-[2.4cqw] rounded-b-[1.6cqw] bg-[linear-gradient(to_bottom,#d5d7db,#9a9da3_60%,#6d7075)] shadow-[0_24px_40px_-14px_rgba(0,0,0,0.5)]">
        <span className="absolute top-0 left-1/2 h-[0.9cqw] w-[16cqw] -translate-x-1/2 rounded-b-[1cqw] bg-[#8a8d92]" />
      </div>
    </div>
  )
}

/**
 * Three phones (or two) overlapping: the middle one in front, the others turned towards it and set back. `children` are
 * the screens, in order.
 */
export function PhoneCluster({ screens, bare = [], className = '' }: { screens: ReactNode[]; bare?: boolean[]; className?: string }) {
  const [a, b, c] = screens
  const [ba, bb, bc] = screens.length === 2 ? [bare[0], bare[1], false] : [bare[0], bare[1], bare[2]]
  if (screens.length === 1) return <Phone bare={ba} className={`mx-auto w-[46%] ${className}`}>{a}</Phone>
  if (screens.length === 2)
    return (
      <div className={`relative flex items-end justify-center ${className}`}>
        <Phone bare={ba} tilt="left" className="z-0 -mr-[8%] mb-[8%] w-[40%]">
          {a}
        </Phone>
        <Phone bare={bb} className="z-10 w-[44%]">{b}</Phone>
      </div>
    )
  return (
    <div className={`relative flex items-end justify-center ${className}`}>
      <Phone bare={ba} tilt="left" className="z-0 -mr-[7%] mb-[7%] w-[31%]">
        {a}
      </Phone>
      <Phone bare={bb} className="z-10 w-[36%]">{b}</Phone>
      <Phone bare={bc} tilt="right" className="z-0 -ml-[7%] mb-[7%] w-[31%]">
        {c}
      </Phone>
    </div>
  )
}

/**
 * Media added in the admin, whose size is only known once it loads: a capture at phone proportions is put in a phone at
 * a phone's width; anything else is shown as it is.
 */
export function Framed({ children, max = 340 }: { children: ReactNode; max?: number }) {
  const [screen, setScreen] = useState(false)
  const measure = (e: React.SyntheticEvent) => {
    const el = e.target as HTMLImageElement | HTMLVideoElement
    const w = 'naturalWidth' in el ? el.naturalWidth : el.videoWidth
    const h = 'naturalHeight' in el ? el.naturalHeight : el.videoHeight
    if (w && h && isScreen({ w, h })) setScreen(true)
  }
  if (screen)
    return (
      <Phone className="mx-auto w-full" style={{ maxWidth: max }}>
        {children}
      </Phone>
    )
  return (
    <div onLoadCapture={measure} onLoadedMetadataCapture={measure}>
      {children}
    </div>
  )
}
