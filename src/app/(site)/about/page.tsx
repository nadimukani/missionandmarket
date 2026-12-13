import type { Metadata } from 'next'
import { PortableText, stegaClean } from 'next-sanity'

import { BreadcrumbsJsonLd } from '@/components/breadcrumbs-json-ld'
import { GoogleRating } from '@/components/google-rating'
import { PageHero } from '@/components/page-hero'
import { PortableBody } from '@/components/portable-body'
import { ReserveButton } from '@/components/reserve'
import { SanityImage } from '@/components/sanity-image'
import { ButtonLink, Emphasis, Label, Ornament } from '@/components/ui'
import { linkPreview } from '@/lib/metadata'
import { hasRating } from '@/lib/rating'
import { getGallery, getPage, getSettings, getTeam } from '@/sanity/queries'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('about')
  // No click-to-edit markers in <head>, even in the Studio preview.
  return stegaClean({
    title: page?.seo?.title ?? 'About — Modern American Dining in Buckhead',
    description: page?.seo?.description ?? page?.intro,
    alternates: { canonical: '/about' },
    openGraph: await linkPreview('/about'),
  })
}

export default async function AboutPage() {
  const [page, team, gallery, settings] = await Promise.all([getPage('about'), getTeam(), getGallery(), getSettings()])
  // The room, without repeating the photograph already used at the top.
  const heroRef = (page?.heroImage as { asset?: { _ref?: string } } | undefined)?.asset?._ref
  const room = gallery
    .filter((g) => g.category === 'Space' && (g.image as { asset?: { _ref?: string } }).asset?._ref !== heroRef)
    .slice(0, 4)
  const chef = team.find((p) => p.featured)
  const kitchenText =
    page?.kitchenText ??
    'Modern American cooking with California and Pacific influences, built around locally sourced ingredients.'
  const buttons = (
    <div className="mt-11 flex flex-wrap justify-center gap-3">
      <ButtonLink href="/menus/dinner">The Dinner Menu</ButtonLink>
      <ReserveButton className="btn btn-outline">Reserve a Table</ReserveButton>
    </div>
  )

  return (
    <>
      <PageHero label="About" title={page?.heading ?? 'Flavor + *Fusion*'} intro={page?.intro} image={page?.heroImage} tone="cream" />

      {page?.body ? (
        <section className="page section-y text-center">
          <Ornament className="h-12 text-bronze" />
          <div className="mx-auto mt-10 grid max-w-3xl gap-8 font-display text-subtitle">
            <PortableText value={page.body} components={PortableBody} />
          </div>
        </section>
      ) : null}

      {room.length ? (
        <section aria-labelledby="room-h">
          <div className="page pb-14 text-center">
            <Label className="text-bronze">The Room</Label>
            <h2 id="room-h" className="mt-6 font-display text-display font-light">
              <Emphasis text={page?.roomHeading ?? 'Light, trees + *teal velvet*'} />
            </h2>
          </div>
          <div className={`grid gap-1 ${room.length === 3 ? 'grid-cols-3' : 'grid-cols-2 lg:grid-cols-4'}`}>
            {room.map((g) => (
              <div key={g._id} className="relative aspect-[9/16] overflow-hidden bg-cream">
                <SanityImage
                  image={g.image}
                  alt={g.alt}
                  width={800}
                  sizes="(min-width: 1024px) 33vw, 50vw"
                  className="absolute inset-0 size-full object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* The chef's portrait fills half the row. Without one, nothing stands in
          for it: the words take one centred column. */}
      <section className={`grid ${chef?.portrait ? 'lg:min-h-[86svh] lg:grid-cols-2' : ''}`} aria-labelledby="kitchen-h">
        {chef?.portrait ? (
          <div className="relative min-h-[64svh] overflow-hidden lg:min-h-0">
            <SanityImage
              image={chef.portrait}
              width={1400}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="absolute inset-0 size-full object-cover"
            />
          </div>
        ) : null}
        <div className="flex items-center justify-center px-(--gutter) py-24 text-center sm:py-32">
          {chef ? (
            <div className="max-w-md">
              <Label className="text-bronze">{chef.role ?? 'The Kitchen'}</Label>
              <h2 id="kitchen-h" className="mt-6 font-display text-display font-light">
                {chef.displayName ?? chef.name}
              </h2>
              {chef.bio ? (
                <div className="mt-7 grid gap-5 text-lead text-ink-soft">
                  <PortableText value={chef.bio} components={PortableBody} />
                </div>
              ) : (
                <p className="mt-7 text-lead text-ink-soft">{kitchenText}</p>
              )}
              {chef.quote ? (
                <blockquote className="mt-9 font-display text-subtitle font-light italic">“{chef.quote}”</blockquote>
              ) : null}
              {buttons}
            </div>
          ) : (
            // No chef yet: the kitchen text is the section's line, set like the
            // Recognition line below.
            <div className="max-w-3xl">
              <h2 id="kitchen-h" className="label text-bronze">
                The Kitchen
              </h2>
              <p className="mt-6 font-display text-title font-light text-balance">{kitchenText}</p>
              {buttons}
            </div>
          )}
        </div>
      </section>

      {/* The award and the Google rating, either or both. Without the award
          line, the rating sits under the label at the award line's distance. */}
      {page?.awardLine || hasRating(settings?.googleRating) ? (
        <section className="bg-cream px-(--gutter) py-20 text-center">
          <Label className="text-bronze">Recognition</Label>
          {page?.awardLine ? (
            <p className="mt-5 font-display text-title font-light text-balance">
              <Emphasis text={page.awardLine} />
            </p>
          ) : null}
          <GoogleRating
            value={settings?.googleRating}
            size="display"
            reviewsHref={settings?.mapsUrl}
            className={`items-center ${page?.awardLine ? 'mt-12' : 'mt-5'}`}
          />
        </section>
      ) : null}
      <BreadcrumbsJsonLd trail={[{ name: 'About', path: '/about' }]} />
    </>
  )
}
