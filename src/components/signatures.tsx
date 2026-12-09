'use client'

import Link from 'next/link'
import { type FocusEvent, useRef } from 'react'

import { SanityImage } from '@/components/sanity-image'
import { Arrow } from '@/components/ui'
import type { FeaturedDish } from '@/sanity/types'

/**
 * Signature dishes — straight from the menus (ticked "Feature on the home
 * page" there), so the home page can never show a plate the menu dropped.
 * A horizontal gallery: large frames, one gesture to browse.
 */
export function Signatures({ dishes }: { dishes: FeaturedDish[] }) {
  const track = useRef<HTMLUListElement>(null)
  const scroll = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth * 0.6, behavior: 'smooth' })
  }
  // A dish reached by keyboard and cut off by the edge slides fully into
  // view. The browser's own scroll to a focused link only nudges the track,
  // and the snap then pulls it back to the previous dish; aligning the dish
  // where it snaps holds.
  const reveal = (e: FocusEvent<HTMLUListElement>) => {
    const li = (e.target as HTMLElement).closest('li')
    if (!li || !(e.target as HTMLElement).matches(':focus-visible')) return
    const dish = li.getBoundingClientRect()
    const strip = e.currentTarget.getBoundingClientRect()
    if (dish.left >= strip.left && dish.right <= strip.right) return
    const align = getComputedStyle(li).scrollSnapAlign.split(' ').pop()
    li.scrollIntoView({
      block: 'nearest',
      inline: align === 'start' ? 'start' : 'center',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  return (
    <div className="relative">
      <ul
        ref={track}
        onFocus={reveal}
        className="-mt-2 flex snap-x snap-mandatory scroll-px-(--gutter) gap-5 overflow-x-auto px-(--gutter) pt-2 pb-4 [scrollbar-width:none] focus-visible:-outline-offset-2 sm:gap-8 [&::-webkit-scrollbar]:hidden"
      >
        {dishes.map((d) => (
          <li key={`${d.menuSlug ?? 'menus'}-${d.name}`} className="w-[78vw] shrink-0 snap-center sm:w-[44vw] lg:w-[30vw] lg:snap-start xl:w-[26vw]">
            <Link href={d.menuSlug ? `/menus/${d.menuSlug}` : '/menus'} className="group block">
              <div className="aspect-[3/4] overflow-hidden bg-cream">
                <SanityImage
                  image={d.image}
                  width={900}
                  height={1200}
                  sizes="(min-width: 1280px) 26vw, (min-width: 1024px) 30vw, (min-width: 640px) 44vw, 78vw"
                  className="size-full object-cover transition-transform duration-[1600ms] ease-(--ease-lux) group-hover:scale-[1.045]"
                />
              </div>
              <div className="mt-6 text-center">
                <p className="text-[0.875rem] font-medium tracking-[0.16em] uppercase">{d.name}</p>
                {d.description ? (
                  <p className="mx-auto mt-2 max-w-xs font-display text-[1.125rem] text-ink-soft italic">{d.description}</p>
                ) : null}
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {dishes.length > 3 ? (
        <div className="page mt-10 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => scroll(-1)}
            className="grid size-12 place-items-center border border-ink/25 transition-colors hover:border-ink"
            aria-label="Previous dishes"
          >
            <Arrow className="size-3.5 rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            className="grid size-12 place-items-center border border-ink/25 transition-colors hover:border-ink"
            aria-label="More dishes"
          >
            <Arrow className="size-3.5" />
          </button>
        </div>
      ) : null}
    </div>
  )
}
