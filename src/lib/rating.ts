import type { GoogleRating } from '@/sanity/types'

/** A rating shows only once one is filled in: empty or 0 hides it. */
export function hasRating(value?: GoogleRating | null): value is GoogleRating & { rating: number } {
  return typeof value?.rating === 'number' && value.rating > 0
}

/**
 * The rating line in its two parts, "4.7 on Google" and "over 1,600 reviews",
 * from the two numbers typed into the Studio.
 *
 * The score keeps one decimal, as Google shows it (5 → "5.0"). The number of
 * reviews is rounded down to a hundred at least 50 below it, so it stays true
 * as reviews come and go: 1,677 and 1,650 → "over 1,600", 1,649 → "over
 * 1,500". Under 150 there is no such hundred and the exact count shows ("1
 * review", "149 reviews"). With no count (or 0: a rating always has reviews
 * behind it) the line is the score alone.
 */
export function ratingWords(rating: number, reviewCount?: number | null): { score: string; reviews: string | null } {
  return { score: `${rating.toFixed(1)} on Google`, reviews: reviewsPhrase(reviewCount) }
}

function reviewsPhrase(count?: number | null) {
  if (typeof count !== 'number' || !(count > 0)) return null
  const floor = Math.floor((count - 50) / 100) * 100
  if (floor >= 100) return `over ${floor.toLocaleString('en-US')} reviews`
  return count === 1 ? '1 review' : `${count} reviews`
}

/** Stars filled out of five: rounded down to the half, so they never show
 *  more than the score (4.7 → 4½). */
export function starFill(rating: number) {
  return Math.min(5, Math.max(0, Math.floor(rating * 2) / 2))
}
