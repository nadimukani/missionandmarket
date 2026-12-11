import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { draftMode } from 'next/headers'
import { stegaClean } from 'next-sanity'
import { VisualEditing } from 'next-sanity/visual-editing'

import { AnnouncementBar } from '@/components/announcement-bar'
import { MobileActionBar } from '@/components/mobile-action-bar'
import { ReserveDialog } from '@/components/reserve'
import { RestaurantJsonLd } from '@/components/restaurant-json-ld'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import type { NavLink } from '@/lib/site'
import { getAnnouncement, getMenuList, getSchedule, getSettings, getSpecials } from '@/sanity/queries'
import type { Special } from '@/sanity/types'

/**
 * The seasonal page's link (header and phone menu): only while a seasonal
 * happening is live, the page's own condition, so it never leads to the
 * page's redirect. The label is the happening's title when it fits the laptop
 * header (about 16 characters), else the page's name; counted without the
 * Studio preview's invisible click-to-edit markers.
 */
function seasonalLink(specials: Special[]): NavLink | null {
  const season = specials.find((s) => s.kind === 'seasonal')
  if (!season) return null
  const title = stegaClean(season.title ?? '').trim()
  return { href: '/holiday-parties', label: title && title.length <= 16 ? title : 'Holiday Parties' }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, announcement, schedule, menus, specials, draft] = await Promise.all([
    getSettings(),
    getAnnouncement(),
    getSchedule(),
    getMenuList(),
    getSpecials(),
    draftMode(),
  ])
  const instagram = settings?.social?.find((s) => s.platform === 'Instagram')?.url
  const a = settings?.address
  const addressLines = a
    ? [a.street, a.street2, [[a.city, a.state].filter(Boolean).join(', '), a.zip].filter(Boolean).join(' ')].filter(
        (l): l is string => Boolean(l),
      )
    : []
  const seasonal = seasonalLink(specials)

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <a
        href="#main"
        className="sr-only z-[70] bg-ink text-cream focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2 focus-visible:-outline-offset-4"
      >
        Skip to content
      </a>

      <SiteHeader
        banner={<AnnouncementBar announcement={announcement} schedule={schedule} />}
        phone={settings?.phone}
        addressLines={addressLines}
        mapsUrl={settings?.mapsUrl}
        instagramUrl={instagram}
        orderUrl={settings?.orderUrl}
        giftCardUrl={settings?.giftCardUrl}
        seasonalLink={seasonal}
      />

      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>

      <SiteFooter settings={settings} schedule={schedule} />
      <MobileActionBar phone={settings?.phone} mapsUrl={settings?.mapsUrl} orderUrl={settings?.orderUrl} />
      <ReserveDialog rid={settings?.openTableRid} phone={settings?.phone} schedule={schedule} />
      <RestaurantJsonLd settings={settings} schedule={schedule} menus={menus} />
      {/* Visits (cookieless) and real visitors' page speed, in the Vercel dashboard. */}
      <Analytics />
      <SpeedInsights />

      {draft.isEnabled ? (
        <>
          {/* Inside the Studio's live preview: click any text to edit it. */}
          <VisualEditing />
          <a
            href="/api/draft-mode/disable"
            className="label fixed bottom-4 left-4 z-[80] bg-ink px-4 py-3 text-cream shadow-lg"
          >
            Preview · exit
          </a>
        </>
      ) : null}
    </div>
  )
}
