import type { CSSProperties } from 'react'

import { coverSizes } from '@/lib/cover-sizes'
import { urlForImage } from '@/sanity/image'
import type { SanityImage } from '@/sanity/types'

/** Widths offered to the browser; each photograph stops at its own size. */
const WIDTHS = [640, 960, 1280, 1600, 2048, 2560, 3200]

/** The opening fills the screen. A phone's screen is taller in shape than
 *  even the tall photograph, which is then drawn at the screen's height × its
 *  own width / height: wider than the screen. */
const SCREEN = [{ vw: 100, vh: 100 }]

/** Pixel size from the asset id (`image-<hash>-2048x1367-jpg`), as in sanity-image.tsx. */
function pixelWidth(image: SanityImage): number | null {
  const ref = (image as { asset?: { _ref?: string } }).asset?._ref
  const match = ref?.match(/-(\d+)x(\d+)-[a-z]+$/)
  return match ? Number(match[1]) : null
}

const share = (image: SanityImage) => 1 - (image.crop?.left ?? 0) - (image.crop?.right ?? 0)

/** Every width up to the photograph's own (after any crop in the Studio):
 *  Sanity never enlarges, so a bigger request would repeat the same file. */
function srcSet(image: SanityImage) {
  const native = pixelWidth(image)
  const max = native ? Math.round(native * share(image)) : 2048
  return [...WIDTHS.filter((w) => w < max), max]
    .map((w) => `${urlForImage(image).width(w).url()} ${w}w`)
    .join(', ')
}

/** The hotspot as an object-position, measured inside the crop. */
function focus(image: SanityImage) {
  const h = image.hotspot
  if (!h) return '50% 50%'
  const c = image.crop
  const x = (h.x - (c?.left ?? 0)) / share(image)
  const y = (h.y - (c?.top ?? 0)) / (1 - (c?.top ?? 0) - (c?.bottom ?? 0))
  const pct = (v: number) => `${Math.round(Math.min(1, Math.max(0, v)) * 1000) / 10}%`
  return `${pct(x)} ${pct(y)}`
}

/**
 * The opening photograph, edge to edge behind the logo. Screens wider than
 * tall get the wide photograph; phones and upright tablets get the tall one
 * when there is one (each downloads only its own), otherwise the wide one
 * cropped around its hotspot.
 *
 * The first one is the page's largest paint, so it is fetched first
 * (fetchpriority) and never lazily; later slides are only asked for once the
 * page has loaded. Until it arrives, its blurred thumbnail — a few hundred bytes
 * inside the HTML — shows in its place, so the first paint is the room rather
 * than a blank.
 */
export function HeroPhoto({ wide, tall, first = true }: { wide?: SanityImage | null; tall?: SanityImage | null; first?: boolean }) {
  const main = wide?.asset ? wide : tall?.asset ? tall : null
  if (!main) return null
  const phone = main === wide && tall?.asset ? tall : main

  const vars = {
    '--focus': focus(main),
    '--focus-tall': focus(phone),
    '--lqip': main.lqip ? `url("${main.lqip}")` : 'none',
    '--lqip-tall': phone.lqip ? `url("${phone.lqip}")` : 'none',
  } as CSSProperties

  return (
    <picture>
      {phone !== main ? <source media="(orientation: portrait)" srcSet={srcSet(phone)} sizes={coverSizes(phone, SCREEN)} /> : null}
      {/* A plain <img>: art direction needs <picture>, and Sanity's CDN already sizes and encodes each candidate. */}
      <img
        src={urlForImage(main).width(1600).url()}
        srcSet={srcSet(main)}
        // With a tall photograph, portrait screens show that one (the
        // <source>), never this. Safari still fetches a file of this one as a
        // slide mounts, before the <source> applies, so in portrait it asks
        // for the screen's width only.
        sizes={phone === main ? coverSizes(main, SCREEN) : `(orientation: portrait) 100vw, ${coverSizes(main, SCREEN)}`}
        alt={main.alt ?? ''}
        fetchPriority={first ? 'high' : 'auto'}
        decoding={first ? undefined : 'async'}
        style={vars}
        className="absolute inset-0 size-full bg-[image:var(--lqip)] bg-cover bg-[position:var(--focus)] object-cover object-(--focus) portrait:bg-[image:var(--lqip-tall)] portrait:bg-[position:var(--focus-tall)] portrait:object-(--focus-tall)"
      />
    </picture>
  )
}
