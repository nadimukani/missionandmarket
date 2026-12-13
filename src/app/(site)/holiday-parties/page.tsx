import type { Metadata } from 'next'
import { stegaClean } from 'next-sanity'
import { redirect } from 'next/navigation'

import { BreadcrumbsJsonLd } from '@/components/breadcrumbs-json-ld'
import { GoogleRating } from '@/components/google-rating'
import { CapacityTable } from '@/components/rooms'
import { SanityImage } from '@/components/sanity-image'
import { TripleseatForm } from '@/components/tripleseat-form'
import { ButtonLink, Emphasis, Label, LineLink, Ornament } from '@/components/ui'
import { coverSizes } from '@/lib/cover-sizes'
import { linkPreview } from '@/lib/metadata'
import { telHref } from '@/lib/site'
import { getHomePage, getPage, getSettings, getSpaces, getSpecials } from '@/sanity/queries'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('holiday-parties')
  return stegaClean({
    title: page?.seo?.title ?? 'Holiday Parties in Buckhead, Atlanta',
    description:
      page?.seo?.description ??
      'Corporate and social holiday parties at Mission + Market in Buckhead — private rooms, the patio or the whole restaurant.',
    alternates: { canonical: '/holiday-parties' },
    openGraph: await linkPreview('/holiday-parties'),
  })
}

/**
 * Seasonal landing page. It exists only while the restaurant has a live
 * "seasonal" happening in the Studio; once that comes down (its "hide after"
 * date), this address sends guests to Private Dining instead of a dead page.
 */
export default async function HolidayPartiesPage() {
  const [page, specials, rooms, settings, home] = await Promise.all([
    getPage('holiday-parties'),
    getSpecials(),
    getSpaces(),
    getSettings(),
    getHomePage(),
  ])
  const holiday = specials.find((s) => s.kind === 'seasonal')
  if (!holiday) redirect('/private-events')

  const [headline, ...rest] = (holiday.description ?? '').split(/(?<=[.!?])\s+/)
  const image = home?.bandImage ?? holiday.image

  return (
    <>
      <section className="relative isolate overflow-hidden text-cream">
        {image ? (
          <SanityImage
            image={image}
            width={2048}
            // Full width, and at least 86% of the screen tall (more on a small
            // phone, where the words need it): sized as if a full screen.
            sizes={coverSizes(image, [{ vw: 100, vh: 100 }])}
            className="absolute inset-0 -z-10 size-full object-cover"
            priority
          />
        ) : null}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink/60" />
        <div className="page flex min-h-[calc(86svh-var(--header-h))] flex-col items-center justify-center py-28 text-center">
          <div className="rise">
            <Ornament className="h-12 text-cream/55" />
            <Label className="mt-8 text-cream/80">{holiday.schedule ?? 'Now booking'}</Label>
            <h1 className="mt-6 font-display text-hero font-light">{holiday.title}</h1>
            {headline ? <p className="mx-auto mt-8 max-w-2xl font-display text-subtitle font-light italic">{headline}</p> : null}
            {rest.length ? <p className="mx-auto mt-5 max-w-xl text-lead text-cream/85">{rest.join(' ')}</p> : null}
            <div className="mt-12 flex flex-wrap justify-center gap-3">
              <ButtonLink href="#inquire" tone="light">
                {holiday.ctaLabel ?? 'Plan Your Party'}
              </ButtonLink>
              {settings?.phone ? (
                <ButtonLink href={telHref(settings.phone)!} tone="outline" className="text-white">
                  {settings.phone}
                </ButtonLink>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="page section-y">
        <div className="mx-auto max-w-3xl text-center">
          <Label className="text-bronze">Rooms for every party</Label>
          <h2 className="mt-6 font-display text-display font-light">
            <Emphasis text={page?.roomsHeading ?? 'A private room, the patio or *the whole restaurant*'} />
          </h2>
        </div>
        <div className="mx-auto mt-16 max-w-3xl">
          <CapacityTable rooms={rooms} linkBase="/private-events" />
          <p className="mt-10 text-center">
            <LineLink href="/private-events">See every space</LineLink>
          </p>
        </div>
      </section>

      <section id="inquire" className="scroll-mt-16 bg-cream section-y" aria-labelledby="inquire-h">
        <div className="page grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="text-center lg:col-span-4 lg:text-left">
            <Label className="text-bronze">Inquire</Label>
            <h2 id="inquire-h" className="mt-6 font-display text-display font-light">
              <Emphasis text={page?.inquiryHeading ?? 'Reserve your *date*'} />
            </h2>
            <p className="mt-7 text-lead text-ink-soft">
              {page?.inquiryText ?? 'Send the date, the number of guests and the occasion, and we’ll be in touch.'}
            </p>
            <GoogleRating
              value={settings?.googleRating}
              className="mt-10 items-center border-t border-ink/12 pt-9 lg:items-start"
            />
          </div>
          <div className="bg-paper px-6 py-10 sm:px-12 lg:col-span-7 lg:col-start-6">
            <TripleseatForm
              leadFormId={settings?.tripleseatLeadFormId}
              publicKey={settings?.tripleseatPublicKey}
              phone={settings?.phone}
            />
          </div>
        </div>
      </section>
      <BreadcrumbsJsonLd
        trail={[
          { name: 'Private Dining', path: '/private-events' },
          { name: 'Holiday Parties', path: '/holiday-parties' },
        ]}
      />
    </>
  )
}
