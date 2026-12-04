import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import type { LiveMockup } from '../../content/studio/mockups'

/*
  The product screen in a photographic mockup, drawn by the browser rather than baked into the photo.

  A baked screen can only be as sharp as the photo around it: shrunk into a 2000 px photograph and then enlarged again
  on a large or high-density display, an interface goes soft. Here the photo (which still carries a baked copy, as the
  fallback) is the background, and the real screen image is laid over it: mapped onto the phone or laptop with a
  perspective transform, clipped to the screen's outline in the photo (its corners, notch or island), and lit with the
  photo's own light and reflections. The browser draws it at the display's resolution, so text stays crisp at any size.

  It sits beside the photo's <img> and follows it: the same box, the same object-fit crop and position, so it works in
  every layout that shows the photo (full-bleed, beside text, cropped to a portrait). See content/studio/mockups.ts.
*/

type Pt = [number, number]

/** The 3x3 homography (row-major, h33 = 1) taking the four `src` points to the four `dst` points. */
function homography(src: Pt[], dst: Pt[]): number[] {
  const A: number[][] = []
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i]
    const [u, v] = dst[i]
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u])
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y, v])
  }
  // Gaussian elimination with partial pivoting on the 8x9 augmented matrix.
  for (let c = 0; c < 8; c++) {
    let p = c
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r
    ;[A[c], A[p]] = [A[p], A[c]]
    for (let r = 0; r < 8; r++) {
      if (r === c) continue
      const f = A[r][c] / A[c][c]
      for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k]
    }
  }
  return [...A.map((row, i) => row[8] / A[i][i]), 1]
}

/** The CSS matrix3d (column-major) for a 2D homography. */
const matrix3d = ([a, b, c, d, e, f, g, h]: number[]) => `matrix3d(${[a, d, 0, g, b, e, 0, h, 0, 0, 1, 0, c, f, 0, 1].join(',')})`

/** Parses one axis of a computed object-position ("50%", "0%", "12px") into a fraction of the free space. */
function pos(token: string | undefined, free: number) {
  if (!token) return 0.5
  if (token.endsWith('%')) return parseFloat(token) / 100
  const px = parseFloat(token)
  return free ? px / free : 0.5
}

type Layout = { box: CSSProperties; region: CSSProperties; ew: number; eh: number; transform: string }

export function LiveScreen({ img, base, spec, aspect }: { img: RefObject<HTMLImageElement | null>; base: string; spec: LiveMockup; aspect: number }) {
  const [layout, setLayout] = useState<Layout | null>(null)
  const [ready, setReady] = useState(false)
  const frame = useRef(0)

  const measure = useCallback(() => {
    const el = img.current
    if (!el || !el.offsetWidth || !el.offsetHeight) return setLayout(null)
    const bw = el.offsetWidth
    const bh = el.offsetHeight
    const cs = getComputedStyle(el)
    // The photo's drawn size inside its box, as object-fit draws it.
    let cw = bw
    let ch = bh
    if (cs.objectFit === 'cover' || cs.objectFit === 'contain') {
      const wider = bw / bh > aspect
      if ((cs.objectFit === 'cover') === wider) {
        cw = bw
        ch = bw / aspect
      } else {
        ch = bh
        cw = bh * aspect
      }
    }
    const [px, py] = cs.objectPosition.split(' ')
    const ox = (bw - cw) * pos(px, bw - cw)
    const oy = (bh - ch) * pos(py, bh - ch)
    const [bx, by, bwn, bhn] = spec.box
    const W = bwn * cw
    const H = bhn * ch
    const q = spec.quad.map(([x, y]) => [x * W, y * H] as Pt)
    // The screen element is sized to roughly its drawn size, so the browser rasterises the interface at about the
    // scale it is seen; the transform then only adds the perspective.
    const ew = (Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) + Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1])) / 2
    const eh = (ew * spec.screen[1]) / spec.screen[0]
    const H3 = homography(
      [
        [0, 0],
        [ew, 0],
        [ew, eh],
        [0, eh],
      ],
      q,
    )
    setLayout({
      box: { left: el.offsetLeft, top: el.offsetTop, width: bw, height: bh },
      region: { left: ox + bx * cw, top: oy + by * ch, width: W, height: H },
      ew,
      eh,
      transform: matrix3d(H3),
    })
  }, [img, spec, aspect])

  useEffect(() => {
    const el = img.current
    if (!el) return
    // The layer is placed against the photo's own parent: make that the positioning context (a static block, grid or
    // figure becoming relative changes nothing in its layout), so an entrance animation on it can't pull them apart.
    const parent = el.parentElement
    if (parent && getComputedStyle(parent).position === 'static') parent.style.position = 'relative'
    const run = () => {
      cancelAnimationFrame(frame.current)
      frame.current = requestAnimationFrame(measure)
    }
    run()
    const ro = new ResizeObserver(run)
    ro.observe(el)
    if (el.parentElement) ro.observe(el.parentElement)
    el.addEventListener('load', run)
    return () => {
      cancelAnimationFrame(frame.current)
      ro.disconnect()
      el.removeEventListener('load', run)
    }
  }, [img, measure])

  if (!layout) return null
  const mask = `url(${base}-mask.png)`
  return (
    <span aria-hidden className="pointer-events-none absolute block overflow-hidden" style={layout.box}>
      {/* On black, like the glass it covers: the screen's own antialiased edge then meets the bezel, not the photo. */}
      <span
        className="absolute block overflow-hidden transition-opacity duration-300"
        style={{ ...layout.region, opacity: ready ? 1 : 0, isolation: 'isolate', background: '#000', maskImage: mask, WebkitMaskImage: mask, maskSize: '100% 100%', WebkitMaskSize: '100% 100%', maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat' }}
      >
        <img
          src={`${base}-screen.webp`}
          alt=""
          decoding="async"
          draggable={false}
          onLoad={() => setReady(true)}
          className="absolute top-0 left-0 block max-w-none"
          style={{ width: layout.ew, height: layout.eh, transformOrigin: '0 0', transform: layout.transform }}
        />
        <img src={`${base}-light.webp`} alt="" className="absolute inset-0 block size-full max-w-none mix-blend-multiply" />
        {spec.sheen && <img src={`${base}-sheen.webp`} alt="" className="absolute inset-0 block size-full max-w-none mix-blend-screen" />}
      </span>
    </span>
  )
}
