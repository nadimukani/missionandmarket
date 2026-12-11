import type { Metadata } from 'next'
import Link from 'next/link'
import { PortableText, stegaClean } from 'next-sanity'

import { HappeningsList } from '@/components/happenings'
import { HeroSlideshow, type Slide } from '@/components/hero-slideshow'
import { HoursText } from '@/components/hours-text'
import { Lockup } from '@/components/logo'
import { OrderButton } from '@/components/order-button'
import { OpenStatus } from '@/components/open-status'
import { PortableBody } from '@/components/portable-body'
import { ReserveButton } from '@/components/reserve'
import { CapacityTable } from '@/components/rooms'
import { SanityImage } from '@/components/sanity-image'
import { Signatures } from '@/components/signatures'
import { ButtonLink, Emphasis, Label, LineLink, Ornament, SectionIntro } from '@/components/ui'
import { coverSizes } from '@/lib/cover-sizes'
import { servedShort } from '@/lib/menus'
import { linkPreview } from '@/lib/metadata'
import { findService, serviceSummary } from '@/lib/schedule'
import {
  getFeaturedDishes,
  getGallery,
  getHomePage,
  getMenuList,
  getSchedule,
  getSettings,
  getSpaces,
  getSpecials,
} from '@/sanity/queries'

export async function generateMetadata(): Promise<Metadata> {
  const [home, settings] = await Promise.all([getHomePage(), getSettings()])
  // No click-to-edit markers in <head>, even in the Studio preview.
  return stegaClean({
    title: { absolute: 'Mission + Market — Modern American Restaurant in Buckhead, Atlanta' },
    description: home?.heroSubheading ?? home?.seo?.description ?? settings?.shortDescription,
    alternates: { canonical: '/' },
    openGraph: await linkPreview('/'),
  })
}

function splitFirstSentence(text = '') {
  const m = /^(.+?[.!?])\s+(.+)$/.exec(text)
  return m ? [m[1], m[2]] : [text, '']
}

export default async function HomePage() {
  const [home, settings, schedule, menus, dishes, specials, rooms, gallery] = await Promise.all([
    getHomePage(),
    getSettings(),
    getSchedule(),
    getMenuList(),
    getFeaturedDishes(),
    getSpecials(),
    getSpaces(),
    getGallery(),
  ])

  const bySlug = (slug: string) => menus.find((m) => m.slug === slug)
  // The three big menu cards, in the Studio's Menus order (Dinner first), so
  // the restaurant can reorder them there.
  const gateway = menus.filter((m) => ['dinner', 'lunch', 'happy-hour'].includes(m.slug))
  const happyHour = findService(schedule, 'Happy Hour')
  const seasonal = specials.find((s) => s.kind === 'seasonal' && s.ctaUrl)
  // The seasonal band's condition (it sits between the welcome and the menus).
  // Under its photograph's edge, the menus' label takes the space the
  // welcome's bottom padding gives it otherwise.
  const band = Boolean(seasonal && home?.bandImage)
  const weekly = specials.filter((s) => s.kind !== 'seasonal').slice(0, 4)
  const mosaic = gallery.slice(0, 5)
  const instagram = settings?.social?.find((s) => s.platform === 'Instagram')?.url
  const [seasonHeadline, seasonText] = splitFirstSentence(seasonal?.description)
  // The opening's photographs (Home Page → Opening slideshow); the single
  // opening photograph it replaced stands in if the list is empty.
  const slides: Slide[] = (home?.heroSlides ?? []).flatMap((s) =>
    s.photo?.asset ? [{ key: s._key, wide: s.photo, tall: s.tall }] : [],
  )
  if (!slides.length && home?.heroImage?.asset) slides.push({ key: 'hero', wide: home.heroImage, tall: home.heroImageTall })

  return (
    <>
      {/* ─────────────────────────────── Opening ─────────────────────────────── */}
      <HeroSlideshow slides={slides} status={<OpenStatus schedule={schedule} className="text-white text-shadow-photo" />}>
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-(--gutter) text-center">
          <Lockup className="rise w-[200px] sm:w-[240px] lg:w-[252px]" title="Mission + Market" />
          <h1 className="rise rise-1 label mt-10 text-white text-shadow-photo">
            {/* Break at the "·" on phones rather than mid-phrase. */}
            {(home?.heroEyebrow ?? 'Modern American Restaurant · Buckhead, Atlanta').split(' · ').map((part, i) => (
              <span key={i} className="block sm:inline">
                {i > 0 ? <span className="hidden sm:inline"> · </span> : null}
                {part}
              </span>
            ))}
          </h1>
          {/* Stacked on phones at one width, side by side from 640 px. Outline
              buttons over the photographs: a firmer hairline and a little
              smoke inside, so the labels hold on bright plates. The hairline
              is plain sRGB white (white/85 mixes in oklab and lands a shade
              off white), and [&:hover] rather than hover: keeps the smoke on
              a button tapped on a phone. */}
          <div className="rise rise-2 mt-8 flex flex-col items-center gap-2.5 sm:mt-12 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3">
            <ReserveButton className="btn btn-light w-64 sm:w-auto">Reserve a Table</ReserveButton>
            <ButtonLink
              href="/menus"
              tone="outline"
              className="w-64 border-[rgb(255_255_255/0.85)] bg-black/20 text-shadow-photo sm:w-auto [&:hover]:bg-black/30"
            >
              View Menus
            </ButtonLink>
            {/* Phones and tablets: the header there has no room for it, and
                the bottom bar only appears once they scroll. */}
            {settings?.orderUrl ? (
              <OrderButton
                href={settings.orderUrl}
                className="btn btn-outline w-64 border-[rgb(255_255_255/0.85)] bg-black/20 text-shadow-photo sm:w-auto lg:hidden [&:hover]:bg-black/30"
              />
            ) : null}
          </div>
        </div>
      </HeroSlideshow>

      {/* ─────────────────────────────── Welcome ─────────────────────────────── */}
      <section className="page section-y text-center">
        <Ornament className="h-12 text-bronze" />
        <h2 className="mx-auto mt-10 max-w-4xl font-display text-display font-light">
          <Emphasis text={home?.heroHeading} />
        </h2>
        {home?.storyBody ? (
          <div className="mx-auto mt-10 grid max-w-2xl gap-5 text-lead text-ink-soft">
            <PortableText value={home.storyBody} components={PortableBody} />
          </div>
        ) : null}
        <LineLink href="/about" className="mt-12 text-ink">
          Our Story
        </LineLink>
      </section>

      {/* ───────────────────────────── Seasonal band ─────────────────────────── */}
      {seasonal && home?.bandImage ? (
        <section className="relative isolate overflow-hidden text-cream" aria-label={seasonal.title}>
          <SanityImage
            image={home.bandImage}
            width={2048}
            // Full width, and at least 80% of the screen tall (more when the
            // words need it): sized as if a full screen.
            sizes={coverSizes(home.bandImage, [{ vw: 100, vh: 100 }])}
            className="absolute inset-0 -z-10 size-full object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink/60" />
          <div className="page flex min-h-[80svh] flex-col items-center justify-center py-28 text-center">
            <Label className="text-cream/80">{seasonal.title}</Label>
            <h2 className="mt-7 max-w-3xl font-display text-display font-light">{seasonHeadline}</h2>
            {seasonText ? <p className="mx-auto mt-7 max-w-xl text-lead text-cream/85">{seasonText}</p> : null}
            <ButtonLink href={seasonal.ctaUrl!} tone="light" className="mt-12">
              {seasonal.ctaLabel ?? 'Find out more'}
            </ButtonLink>
          </div>
        </section>
      ) : null}

      {/* ──────────────────────────────── Menus ──────────────────────────────── */}
      <section aria-labelledby="menus-h">
        <div className={band ? 'page pt-(--section) pb-14 text-center' : 'page pb-14 text-center'}>
          <Label className="text-bronze">The Menus</Label>
          <h2 id="menus-h" className="sr-only">
            Menus
          </h2>
        </div>
        <div className="grid lg:grid-cols-3">
          {gateway.map((m) => (
            <Link
              key={m._id}
              href={`/menus/${m.slug}`}
              className="group focus-inset relative block h-[72svh] min-h-[460px] overflow-hidden bg-ink lg:h-[88svh]"
            >
              {m.image ? (
                <SanityImage
                  image={m.image}
                  width={1000}
                  sizes="(min-width: 1024px) 34vw, 100vw"
                  className="absolute inset-0 size-full object-cover transition-transform duration-[1600ms] ease-(--ease-lux) group-hover:scale-[1.045]"
                />
              ) : null}
              {/* Shade only behind the words, as behind the logo on the opening:
                  neutral black (ink would brown the food), so the rest of each
                  photograph keeps its light. A band the card's width on phones,
                  where the words cover most of it; a soft box on tablets and
                  laptops. A sibling of the photograph, so it holds still while
                  the photograph zooms. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 left-1/2 h-[300px] w-full -translate-x-1/2 bg-linear-to-b from-black/50 via-black/63 via-20% to-black/63 blur-[20px] sm:-bottom-15 sm:h-[360px] sm:w-[560px] sm:from-black/45 sm:via-black/62 sm:via-15% sm:to-black/62 sm:blur-[36px] lg:h-[380px] lg:w-[480px] lg:blur-[32px]"
              />
              <div className="absolute inset-x-0 bottom-0 px-8 pb-14 text-center text-cream">
                <p className="label text-shadow-photo">
                  <HoursText text={servedShort(m, schedule)} />
                </p>
                <h3 className="mt-5 font-display text-display font-light">{m.title}</h3>
                <span className="label link-line mt-7 text-shadow-photo">View Menu</span>
              </div>
            </Link>
          ))}
        </div>
        <div className="page flex flex-wrap justify-center gap-x-12 gap-y-4 py-12">
          {bySlug('drinks') ? <LineLink href="/menus/drinks">Drinks + Wine</LineLink> : null}
          {bySlug('dessert') ? <LineLink href="/menus/dessert">Dessert</LineLink> : null}
        </div>
      </section>

      {/* ──────────────────────────────── The Bar ────────────────────────────── */}
      <section className="grid lg:min-h-[92svh] lg:grid-cols-2" aria-labelledby="bar-h">
        <div className="relative min-h-[66svh] overflow-hidden bg-ink lg:min-h-0">
          {home?.barImage ? (
            <SanityImage
              image={home.barImage}
              width={1400}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="absolute inset-0 size-full object-cover"
            />
          ) : null}
        </div>
        <div className="flex items-center justify-center bg-teal px-(--gutter) py-24 text-center text-cream sm:py-32">
          <div className="max-w-md">
            <Ornament className="h-10 text-gold" />
            <Label className="mt-8 text-gold">Cocktails + Wine</Label>
            <h2 id="bar-h" className="mt-6 font-display text-display font-light">
              <Emphasis text={home?.barHeading ?? 'The Bar'} />
            </h2>
            {home?.barBody ? <p className="mt-7 text-lead text-mist">{home.barBody}</p> : null}
            {happyHour ? (
              <div className="mt-12 border-t border-cream/15 pt-10">
                <p className="font-display text-subtitle font-light italic">Happy Hour</p>
                <p className="label mt-4 text-cream/85">{serviceSummary(happyHour)}</p>
                {happyHour.note ? <p className="mt-3 text-sm text-mist">{happyHour.note}</p> : null}
              </div>
            ) : null}
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              {bySlug('happy-hour') ? (
                <ButtonLink href="/menus/happy-hour" tone="light">
                  Happy Hour Menu
                </ButtonLink>
              ) : null}
              {bySlug('drinks') ? (
                <ButtonLink href="/menus/drinks" tone="outline" className="text-white">
                  Drinks Menu
                </ButtonLink>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────── Signatures ───────────────────────────── */}
      {dishes.length ? (
        <section className="section-y overflow-hidden" aria-labelledby="sig-h">
          <div className="page">
            <div className="mx-auto max-w-3xl text-center">
              <Label className="text-bronze">From the Kitchen</Label>
              <h2 id="sig-h" className="mt-6 font-display text-display font-light">
                <Emphasis text={home?.kitchenHeading ?? 'Signatures'} />
              </h2>
            </div>
          </div>
          <div className="mt-16">
            <Signatures dishes={dishes} />
          </div>
        </section>
      ) : null}

      {/* ──────────────────────────── Private dining ─────────────────────────── */}
      <section className="grid lg:min-h-[92svh] lg:grid-cols-2" aria-labelledby="events-h">
        <div className="order-2 flex items-center justify-center bg-ink px-(--gutter) py-24 text-center text-cream sm:py-32 lg:order-1">
          <div className="w-full max-w-md">
            <Ornament className="h-10 text-gold" />
            <Label className="mt-8 text-gold">Private Dining</Label>
            <h2 id="events-h" className="mt-6 font-display text-display font-light">
              <Emphasis text={home?.eventsHeading ?? 'Private Dining & Events'} />
            </h2>
            {home?.eventsBody ? <p className="mt-7 text-lead text-mist">{home.eventsBody}</p> : null}
            <div className="mt-12 text-left">
              <CapacityTable rooms={rooms} tone="cream" linkBase="/private-events" />
            </div>
            <div className="mt-12 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/private-events#inquire" tone="light">
                Plan Your Event
              </ButtonLink>
              <ButtonLink href="/private-events" tone="outline" className="text-white">
                The Spaces
              </ButtonLink>
            </div>
          </div>
        </div>
        <div className="relative order-1 min-h-[66svh] overflow-hidden bg-ink lg:order-2 lg:min-h-0">
          {home?.eventsImage ? (
            <SanityImage
              image={home.eventsImage}
              width={1400}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="absolute inset-0 size-full object-cover"
            />
          ) : null}
        </div>
      </section>

      {/* ────────────────────────────── Happenings ───────────────────────────── */}
      {weekly.length ? (
        <section className="page section-y">
          <SectionIntro label="Happenings" title={home?.happeningsHeading ?? 'Every week at Mission + Market'} />
          <div className="mt-16">
            <HappeningsList items={weekly} schedule={schedule} />
          </div>
          <div className="mt-14 text-center">
            <LineLink href="/happenings" className="text-ink">
              All Happenings
            </LineLink>
          </div>
        </section>
      ) : null}

      {/* ─────────────────────────────── Gallery ─────────────────────────────── */}
      {mosaic.length >= 5 ? (
        <section aria-labelledby="gallery-h" className="pb-(--section)">
          <h2 id="gallery-h" className="sr-only">
            Gallery
          </h2>
          <div className="grid grid-cols-2 gap-1 lg:h-[92svh] lg:grid-cols-4 lg:grid-rows-2">
            {mosaic.map((g, i) => (
              <div
                key={g._id}
                className={`relative overflow-hidden bg-cream ${
                  i === 0 ? 'col-span-2 aspect-[4/3] lg:col-span-1 lg:row-span-2 lg:aspect-auto' : 'aspect-square lg:aspect-auto'
                } ${i === 1 || i === 4 ? 'lg:col-span-2' : ''}`}
              >
                <SanityImage
                  image={g.image}
                  alt={g.alt}
                  width={1100}
                  sizes={coverSizes(g.image, [
                    // Four columns, two rows, 92% of the screen tall; the first
                    // tile takes both rows. Every tile asks for at least half
                    // the screen's width (generous for the quarter-wide ones).
                    { media: '(min-width: 1024px)', vw: 50, vh: i === 0 ? 92 : 46 },
                    // Two columns of squares under a full-width 4:3 first tile.
                    i === 0 ? { vw: 100, aspect: 4 / 3 } : { vw: 50, aspect: 1 },
                  ])}
                  className="absolute inset-0 size-full object-cover"
                />
              </div>
            ))}
          </div>
          <div className="page mt-12 flex flex-wrap justify-center gap-x-12 gap-y-4">
            {instagram ? <LineLink href={instagram}>@missionandmkt</LineLink> : null}
            <LineLink href="/gallery">The Gallery</LineLink>
          </div>
        </section>
      ) : null}
    </>
  )
}
