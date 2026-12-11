import type { SanityImage } from '@/sanity/types'

/**
 * A box a photograph fills with object-fit: cover, under a media condition
 * (every box but the last has one). Its width is in vw. Its height is in vh
 * when it follows the screen's height (an estimate that errs tall: the CDN
 * never serves more than the file's own pixels), or `aspect` (width / height)
 * when the box keeps a shape of its own.
 */
export type CoverBox = { media?: string; vw: number } & ({ vh: number } | { aspect: number })

/** Width / height of the photograph as cropped in the Studio. The asset id
 *  carries its pixel size (`image-<hash>-2048x1367-jpg`). */
function photoAspect(image: SanityImage): number | null {
  const ref = (image as { asset?: { _ref?: string } }).asset?._ref
  const match = ref?.match(/-(\d+)x(\d+)-[a-z]+$/)
  if (!match) return null
  const c = image.crop
  const w = Number(match[1]) * (1 - (c?.left ?? 0) - (c?.right ?? 0))
  const h = Number(match[2]) * (1 - (c?.top ?? 0) - (c?.bottom ?? 0))
  return w > 0 && h > 0 ? w / h : null
}

/**
 * `sizes` for a photograph that covers its box: the width it is drawn at.
 *
 * Cover scales a photograph until it fills the box, so in a box relatively
 * taller than itself (a landscape photograph on a phone, most of all) it is
 * drawn at the box's height × its own width / height: wider than the box.
 * A `sizes` that names only the box's width then gets a file too small for it.
 *
 * Each box therefore asks for the larger of its own width and its height ×
 * the photograph's width / height. Written as media queries rather than
 * max(), which Safari ignores in `sizes` before 26.4: max(W vw, K vh) is
 * `(max-aspect-ratio: K/W) K vh, W vw`, since K vh ≥ W vw exactly when the
 * screen's width / height ≤ K / W.
 */
export function coverSizes(image: SanityImage, boxes: CoverBox[]): string {
  const a = photoAspect(image)
  const when = (media: string | undefined, length: string) => (media ? `${media} ${length}` : length)
  return boxes
    .flatMap(({ media, vw, ...box }) => {
      // No pixel size in the asset id: the box's width alone.
      if (!a) return [when(media, `${vw}vw`)]
      if ('aspect' in box) return [when(media, `${Math.ceil(vw * Math.max(1, a / box.aspect))}vw`)]
      const k = Math.ceil(box.vh * a)
      const tall = `(max-aspect-ratio: ${k}/${vw})`
      return [`${media ? `${media} and ${tall}` : tall} ${k}vh`, when(media, `${vw}vw`)]
    })
    .join(', ')
}
