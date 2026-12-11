/** Canonical origin. Vercel sets VERCEL_PROJECT_PRODUCTION_URL on every
 *  deployment, so preview builds generate correct absolute URLs too. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://missionandmarketatl.com')


/**
 * CMS `page` documents that have a hand-written route. There is no
 * `app/[slug]/page.tsx` catch-all, but the Studio offers the client a "Pages"
 * list and invites them to create more — so the sitemap has to advertise only
 * the slugs that actually resolve, or the first page they publish gets
 * submitted to Google as a 404.
 */
export const CMS_ROUTED_SLUGS = ['about', 'private-events'] as const

export const INSTAGRAM_HANDLE = '@missionandmkt'

/** A link in the site's navigation: the header and the phone menu. */
export type NavLink = { href: string; label: string }

/**
 * A navigation list with the seasonal page's link right after Private Dining.
 * The site layout passes that link only while its seasonal happening is live,
 * and null otherwise, when the list comes back as it was.
 */
export function withSeasonal<T extends NavLink>(links: T[], seasonal: T | null): T[] {
  if (!seasonal) return links
  const i = links.findIndex((l) => l.href === '/private-events') + 1
  return [...links.slice(0, i), seasonal, ...links.slice(i)]
}

export function telHref(phone?: string) {
  return phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : undefined
}

export function formatAddress(address?: {
  street?: string
  street2?: string
  city?: string
  state?: string
  zip?: string
}) {
  if (!address) return ''
  const line1 = [address.street, address.street2].filter(Boolean).join(', ')
  const line2 = [address.city, address.state].filter(Boolean).join(', ')
  return [line1, [line2, address.zip].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(' · ')
}
