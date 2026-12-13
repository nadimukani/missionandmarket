import { useId } from 'react'

import { LineLink } from '@/components/ui'
import { hasRating, ratingWords, starFill } from '@/lib/rating'
import { NBSP } from '@/lib/text'
import type { GoogleRating as Rating } from '@/sanity/types'

/** A ten-point star in a 24 × 24 box: centre 12,13.2, outer radius 12.6, inner
 *  points at 0.42 of it, the first point straight up. */
const STAR =
  'M12.00 0.60L15.11 8.92L23.98 9.31L17.03 14.84L19.41 23.39L12.00 18.49L4.59 23.39L6.97 14.84L0.02 9.31L8.89 8.92Z'

type Size = 'compact' | 'display'

/**
 * Compact (beside a form): tracked capitals. The block is a container; below
 * 21rem (the line's one-row width plus a margin) the two halves stack and the
 * "·" goes. Each half holds together, so the line can only break at the "·".
 * Display (a section's line): the halves stack below 640px.
 */
const SIZE = {
  compact: {
    block: 'flex flex-col @container',
    stars: 'gap-[3px]',
    star: 'size-4',
    line: 'label mt-3 text-ink',
    part: 'whitespace-nowrap @max-[21rem]:block',
    dot: '@max-[21rem]:hidden',
  },
  display: {
    block: 'flex flex-col',
    stars: 'gap-1',
    star: 'size-5',
    line: 'mt-4 font-display text-title font-light text-balance',
    part: 'block sm:inline',
    dot: 'hidden sm:inline',
  },
} satisfies Record<Size, Record<string, string>>

/**
 * The restaurant's Google rating: five stars, "4.7 on Google · over 1,600
 * reviews" and, given the listing's address, "Read the reviews". Without a
 * rating it renders nothing. The block is a flex column; its spacing and
 * alignment come from `className`.
 */
export function GoogleRating({
  value,
  size = 'compact',
  reviewsHref,
  className = '',
}: {
  value?: Rating | null
  size?: Size
  reviewsHref?: string
  className?: string
}) {
  if (!hasRating(value)) return null
  const { score, reviews } = ratingWords(value.rating, value.reviewCount)
  const s = SIZE[size]

  return (
    <div className={`${s.block} ${className}`}>
      <Stars rating={value.rating} size={size} />
      {/* The "·" is for the eye; a screen reader hears a comma instead. The
          comma sits inside the first half, so it stays with it when the
          halves stack. Its space is a no-break one: a plain space at the end
          of the hidden box is dropped, and the comma would run into the next
          word. */}
      <p className={s.line}>
        <span className={s.part}>
          {score}
          {reviews ? <span className="sr-only">{`,${NBSP}`}</span> : null}
        </span>
        {reviews ? (
          <>
            <span aria-hidden="true" className={s.dot}>
              {' · '}
            </span>
            <span className={s.part}>{reviews}</span>
          </>
        ) : null}
      </p>
      {reviewsHref ? (
        <LineLink href={reviewsHref} className="mt-6">
          Read the reviews
        </LineLink>
      ) : null}
    </div>
  )
}

/** Decorative: the words carry the rating. Full stars are solid. The half
 *  star and the empty ones are outlined, the stroke clipped to the star so it
 *  sits inside the shape, and the half star is solid on its left half. */
function Stars({ rating, size }: { rating: number; size: Size }) {
  // clipPath ids are page-wide: a prefix per block keeps two blocks apart.
  const id = useId()
  const filled = starFill(rating)
  const { stars, star } = SIZE[size]

  return (
    <div aria-hidden="true" className={`flex text-bronze ${stars}`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, filled - i))
        if (fill === 1) {
          return (
            <svg key={i} viewBox="0 0 24 24" className={star}>
              <path d={STAR} fill="currentColor" />
            </svg>
          )
        }
        const shape = `${id}star${i}`
        const half = `${id}half${i}`
        return (
          <svg key={i} viewBox="0 0 24 24" className={star}>
            <defs>
              <clipPath id={shape}>
                <path d={STAR} />
              </clipPath>
              {fill > 0 ? (
                <clipPath id={half}>
                  <rect width={24 * fill} height="24" />
                </clipPath>
              ) : null}
            </defs>
            <path d={STAR} fill="none" stroke="currentColor" strokeWidth="3.4" clipPath={`url(#${shape})`} />
            {fill > 0 ? <path d={STAR} fill="currentColor" clipPath={`url(#${half})`} /> : null}
          </svg>
        )
      })}
    </div>
  )
}
