import type { Metadata } from 'next'
import { stegaClean } from 'next-sanity'

import { BreadcrumbsJsonLd } from '@/components/breadcrumbs-json-ld'
import { SanityImage } from '@/components/sanity-image'
import { Emphasis, Label, LineLink, Ornament } from '@/components/ui'
import { linkPreview } from '@/lib/metadata'
import { getGallery, getPage, getSettings } from '@/sanity/queries'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('gallery')
  return stegaClean({
    title: page?.seo?.title ?? 'Gallery',
    description: page?.seo?.description ?? 'The food, the cocktails, the patio and the dining room at Mission + Market in Buckhead, Atlanta.',
    alternates: { canonical: '/gallery' },
    openGraph: await linkPreview('/gallery'),
  })
}

export default async function GalleryPage() {
  const [page, images, settings] = await Promise.all([getPage('gallery'), getGallery(), getSettings()])
  const instagram = settings?.social?.find((s) => s.platform === 'Instagram')?.url
  // "@handle" from the account's own address, so it follows if that changes.
  const handle = instagram && stegaClean(instagram).replace(/\/+$/, '').split('/').pop()

  return (
    <>
      <section className="page pt-20 pb-16 text-center sm:pt-28">
        <Ornament className="h-10 text-bronze" />
        <Label className="mt-8 text-bronze">Gallery</Label>
        <h1 className="mt-6 font-display text-hero font-light">
          <Emphasis text={page?.heading ?? 'The food, the bar + *the room*'} />
        </h1>
      </section>
      <section aria-label="Photographs" className="px-1 pb-(--section)">
        <div className="columns-2 gap-1 lg:columns-3">
          {images.map((g, i) => (
            <figure key={g._id} className="mb-1 break-inside-avoid">
              <SanityImage
                image={g.image}
                alt={g.alt}
                width={1000}
                sizes="(min-width: 1024px) 33vw, 50vw"
                className="h-auto w-full bg-cream"
                loading={i < 6 ? 'eager' : 'lazy'}
              />
            </figure>
          ))}
        </div>
        {instagram ? (
          <p className="mt-16 text-center">
            <LineLink href={instagram}>More on Instagram{handle ? ` · @${handle}` : ''}</LineLink>
          </p>
        ) : null}
      </section>
      <BreadcrumbsJsonLd trail={[{ name: 'Gallery', path: '/gallery' }]} />
    </>
  )
}
