import type { Metadata } from 'next'
import { PortableText, stegaClean } from 'next-sanity'

import { BreadcrumbsJsonLd } from '@/components/breadcrumbs-json-ld'
import { GoogleRating } from '@/components/google-rating'
import { PageHero } from '@/components/page-hero'
import { PortableBody } from '@/components/portable-body'
import { CapacityTable, RoomRow } from '@/components/rooms'
import { TripleseatForm } from '@/components/tripleseat-form'
import { ButtonLink, Emphasis, Label, LineLink, Ornament } from '@/components/ui'
import { linkPreview } from '@/lib/metadata'
import { telHref } from '@/lib/site'
import { getPage, getSettings, getSpaces, getSpecials } from '@/sanity/queries'
import type { Space } from '@/sanity/types'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('private-events')
  // No click-to-edit markers in <head>, even in the Studio preview.
  return stegaClean({
    title: page?.seo?.title ?? 'Private Dining + Events in Buckhead',
    description:
      page?.seo?.description ??
      page?.intro ??
      'Private dining rooms, the patio and full buyouts at Mission + Market in Buckhead, Atlanta.',
    alternates: { canonical: '/private-events' },
    openGraph: await linkPreview('/private-events'),
  })
}

export default async function PrivateEventsPage() {
  const [page, rooms, settings, specials] = await Promise.all([
    getPage('private-events'),
    getSpaces(),
    getSettings(),
    getSpecials(),
  ])
  const seasonal = specials.find((s) => s.kind === 'seasonal' && s.ctaUrl)

  return (
    <>
      <PageHero
        label="Private Dining + Events"
        title={page?.heading ?? page?.title ?? 'Private Dining'}
        intro={page?.intro}
        image={page?.heroImage}
        tone="ink"
      >
        <ButtonLink href="#inquire" tone="light">
          Plan Your Event
        </ButtonLink>
        {settings?.phone ? (
          <ButtonLink href={telHref(settings.phone)!} tone="outline" className="text-white">
            {settings.phone}
          </ButtonLink>
        ) : null}
      </PageHero>

      <section className="page section-y">
        <div className="mx-auto max-w-2xl text-center">
          <Ornament className="h-12 text-bronze" />
          {page?.body ? (
            <div className="mt-10 grid gap-6 font-display text-subtitle">
              <PortableText value={page.body} components={PortableBody} />
            </div>
          ) : null}
          {seasonal ? (
            <p className="mt-10">
              <LineLink href={seasonal.ctaUrl!} className="text-teal">
                {seasonal.title} — {seasonal.schedule ?? 'now booking'}
              </LineLink>
            </p>
          ) : null}
        </div>
        <div className="mx-auto mt-20 max-w-3xl">
          <Label className="text-center text-bronze">The Spaces at a Glance</Label>
          <div className="mt-6">
            <CapacityTable rooms={rooms} />
          </div>
        </div>
      </section>

      <div aria-label="The spaces">
        {roomRows(rooms).map(([a, b]) =>
          b ? (
            // Two rooms without photographs share one row on laptops, centred
            // as a group.
            <div key={a.room._id} className="grid lg:min-h-[86svh] lg:grid-cols-2 lg:content-center">
              <RoomRow room={a.room} paired="first" ruled={a.i > 0} />
              <RoomRow room={b.room} paired="second" ruled />
            </div>
          ) : (
            <RoomRow key={a.room._id} room={a.room} flip={a.i % 2 === 1} ruled={a.i > 0} />
          ),
        )}
      </div>

      <section id="inquire" className="scroll-mt-16 bg-cream section-y" aria-labelledby="inquire-h">
        <div className="page grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="text-center lg:col-span-4 lg:text-left">
            <Label className="text-bronze">Inquire</Label>
            <h2 id="inquire-h" className="mt-6 font-display text-display font-light">
              <Emphasis text={page?.inquiryHeading ?? 'Tell us about *your event*'} />
            </h2>
            <p className="mt-7 text-lead text-ink-soft">
              {page?.inquiryText ?? 'The date, the number of guests and the occasion are all we need to begin.'}
            </p>
            {settings?.phone ? (
              <p className="mt-8 text-[1.125rem]">
                Or call{' '}
                <a className="link tabular" href={telHref(settings.phone)}>
                  {settings.phone}
                </a>
              </p>
            ) : null}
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
      <BreadcrumbsJsonLd trail={[{ name: 'Private Dining', path: '/private-events' }]} />
    </>
  )
}

/** The rooms as rows, in order. A room with a photograph is a row of its own.
 *  Rooms without one go two to a row, and an odd one out keeps a row to
 *  itself. `i` is each room's place in the whole list, so the photo rows keep
 *  their sides. */
function roomRows(rooms: Space[]) {
  const rows: { room: Space; i: number }[][] = []
  rooms.forEach((room, i) => {
    const last = rows.at(-1)
    if (!room.photos?.[0] && last?.length === 1 && !last[0].room.photos?.[0]) last.push({ room, i })
    else rows.push([{ room, i }])
  })
  return rows
}
