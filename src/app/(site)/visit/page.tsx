import type { Metadata } from 'next'
import { stegaClean } from 'next-sanity'

import { BreadcrumbsJsonLd } from '@/components/breadcrumbs-json-ld'
import { HoursList } from '@/components/hours'
import { OpenStatus } from '@/components/open-status'
import { PageHero } from '@/components/page-hero'
import { ReserveButton } from '@/components/reserve'
import { ButtonLink, Label } from '@/components/ui'
import { linkPreview } from '@/lib/metadata'
import { formatAddress, telHref } from '@/lib/site'
import { keepDash } from '@/lib/text'
import { getGallery, getPage, getSchedule, getSettings } from '@/sanity/queries'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('visit')
  return stegaClean({
    title: page?.seo?.title ?? 'Visit — Hours, Directions + Parking',
    description:
      page?.seo?.description ??
      'Hours, directions and parking for Mission + Market at Three Alliance Center, 3550 Lenox Road NE, Buckhead, Atlanta.',
    alternates: { canonical: '/visit' },
    openGraph: await linkPreview('/visit'),
  })
}

export default async function VisitPage() {
  const [page, settings, schedule, gallery] = await Promise.all([getPage('visit'), getSettings(), getSchedule(), getGallery()])
  const directions = page?.directions?.filter((d) => d.from && d.route) ?? []
  const address = formatAddress(settings?.address)
  const mapQuery = encodeURIComponent(`Mission + Market, ${address.replace(/ · /g, ', ')}`)
  const hero = gallery.find((g) => g._id === 'gallery-mm-reel-guests')?.image

  return (
    <>
      <PageHero
        label="Visit"
        title={page?.heading ?? 'Find us in *Buckhead*'}
        image={page?.heroImage?.asset ? page.heroImage : hero}
        intro={
          <>
            <span className="block">{settings?.address?.street}</span>
            <span className="block">{settings?.address?.street2}</span>
            <span className="block">
              {[settings?.address?.city, settings?.address?.state].filter(Boolean).join(', ')} {settings?.address?.zip}
            </span>
          </>
        }
      >
        <ReserveButton className="btn btn-solid">Reserve a Table</ReserveButton>
        {settings?.mapsUrl ? (
          <ButtonLink href={settings.mapsUrl} tone="outline">
            Directions
          </ButtonLink>
        ) : null}
      </PageHero>

      <section id="hours" className="page section-y scroll-mt-24">
        <div className="mx-auto grid max-w-5xl gap-16 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label className="text-bronze">Hours</Label>
            <OpenStatus schedule={schedule} className="mt-5 justify-start! text-stone" />
            <HoursList schedule={schedule} className="mt-8" />
          </div>
          <div className="grid content-start gap-12">
            {settings?.parkingNote ? (
              <div>
                <Label className="text-bronze">Parking</Label>
                <p className="mt-5 text-lead text-ink-soft">{settings.parkingNote}</p>
              </div>
            ) : null}
            {settings?.phone ? (
              <div>
                <Label className="text-bronze">Call</Label>
                <p className="mt-5 font-display text-title font-light">
                  <a className="link-line tabular" href={telHref(settings.phone)}>
                    {settings.phone}
                  </a>
                </p>
              </div>
            ) : null}
            <div>
              <Label className="text-bronze">Private events</Label>
              <p className="mt-5 text-lead text-ink-soft">
                {page?.eventsText ?? 'Planning a party or a group dinner?'}{' '}
                <a className="link text-ink" href="/private-events#inquire">
                  Send an inquiry
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Map" className="h-[70svh] min-h-[420px] bg-cream">
        <iframe
          title={`Map: ${address}`}
          src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
          className="size-full border-0 grayscale-[45%] sepia-[12%]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>

      {directions.length ? (
        <section className="page section-y">
          <div className="mx-auto max-w-3xl">
            <Label className="text-center text-bronze">Driving Directions</Label>
            <ul className="mt-10 grid gap-10">
              {directions.map((d, i) => (
                <li key={`${d.from}-${i}`} className="border-t border-ink/10 pt-8 text-center">
                  <p className="font-display text-subtitle">{keepDash(d.from)}</p>
                  <p className="mx-auto mt-3 max-w-xl text-[1.125rem] text-ink-soft">{d.route}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      <BreadcrumbsJsonLd trail={[{ name: 'Visit', path: '/visit' }]} />
    </>
  )
}
