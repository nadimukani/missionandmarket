import type { Metadata } from 'next'
import { stegaClean } from 'next-sanity'

import { BreadcrumbsJsonLd } from '@/components/breadcrumbs-json-ld'
import { HappeningRow } from '@/components/happenings'
import { PageHero } from '@/components/page-hero'
import { LineLink } from '@/components/ui'
import { linkPreview } from '@/lib/metadata'
import { getGallery, getPage, getSchedule, getSettings, getSpecials } from '@/sanity/queries'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('happenings')
  return stegaClean({
    title: page?.seo?.title ?? 'Happenings — Happy Hour, Tasting Menu + More',
    description:
      page?.seo?.description ??
      'Happy hour, the chef’s tasting menu, Beef Wellington nights and holiday parties at Mission + Market in Buckhead, Atlanta.',
    alternates: { canonical: '/happenings' },
    openGraph: await linkPreview('/happenings'),
  })
}

export default async function HappeningsPage() {
  const [page, specials, schedule, settings, gallery] = await Promise.all([
    getPage('happenings'),
    getSpecials(),
    getSchedule(),
    getSettings(),
    getGallery(),
  ])
  const instagram = settings?.social?.find((s) => s.platform === 'Instagram')?.url
  const hero = gallery.find((g) => g._id === 'gallery-mm-0925-24-cocktail-lineup-room')?.image

  return (
    <>
      <PageHero
        label="Happenings"
        title={page?.heading ?? 'What’s *On*'}
        intro={page?.intro ?? 'Every week at Mission + Market — and what’s coming up this season.'}
        image={page?.heroImage?.asset ? page.heroImage : hero}
        tone="teal"
      />
      {specials.length ? (
        <div>
          {specials.map((s, i) => (
            <HappeningRow key={s._id} item={s} schedule={schedule} flip={i % 2 === 1} />
          ))}
        </div>
      ) : (
        <section className="page section-y text-center">
          <p className="mx-auto max-w-prose text-lead font-light text-ink-soft">Nothing scheduled right now.</p>
          {instagram ? <LineLink href={instagram} className="mt-8">Follow along on Instagram</LineLink> : null}
        </section>
      )}
      <BreadcrumbsJsonLd trail={[{ name: 'Happenings', path: '/happenings' }]} />
    </>
  )
}
