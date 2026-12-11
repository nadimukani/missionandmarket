'use client'

import Link from 'next/link'
import { usePathname, useSelectedLayoutSegment } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { Lockup, Monogram } from '@/components/logo'
import { OrderButton } from '@/components/order-button'
import { ReserveButton } from '@/components/reserve'
import { NewTabNote } from '@/components/ui'
import { type NavLink, telHref, withSeasonal } from '@/lib/site'

type NavItem = NavLink & { className?: string }

const LEFT: NavItem[] = [
  { href: '/menus', label: 'Menus' },
  { href: '/private-events', label: 'Private Dining' },
  { href: '/happenings', label: 'Happenings' },
]
const RIGHT = [
  { href: '/about', label: 'About' },
  { href: '/visit', label: 'Visit' },
]
const ALL = [{ href: '/', label: 'Home' }, ...LEFT, ...RIGHT, { href: '/gallery', label: 'Gallery' }]

type Props = {
  banner?: ReactNode
  phone?: string
  addressLines?: string[]
  mapsUrl?: string
  instagramUrl?: string
  orderUrl?: string
  giftCardUrl?: string
  /** The seasonal page's link while its happening is live; null otherwise. */
  seasonalLink?: NavLink | null
}

export function SiteHeader({
  banner,
  phone,
  addressLines = [],
  mapsUrl,
  instagramUrl,
  orderUrl,
  giftCardUrl,
  seasonalLink = null,
}: Props) {
  const pathname = usePathname()
  // The home page, from the router tree rather than the address: on Vercel the
  // prerendered home page read a different pathname on the server, so the
  // header stayed opaque above the opening until something re-rendered it.
  const overlay = useSelectedLayoutSegment() === null
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const sheetRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close on navigation — adjusted during render, not in an effect.
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
  }

  // Lock the page behind the menu, and always release it — including when the
  // window widens past the breakpoint with the menu open.
  useEffect(() => {
    if (!open) return
    const mq = window.matchMedia('(min-width: 64rem)')
    const close = () => mq.matches && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.documentElement.style.overflow = 'hidden'
    mq.addEventListener('change', close)
    window.addEventListener('keydown', onKey)
    sheetRef.current?.querySelector<HTMLElement>('nav a')?.focus()
    return () => {
      document.documentElement.style.overflow = ''
      mq.removeEventListener('change', close)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const clear = overlay && !scrolled
  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
  // Over the photographs, outline buttons get a firmer hairline and a little
  // smoke inside, as on the opening (page.tsx says why sRGB and [&:hover]).
  const outline = clear ? 'border-[rgb(255_255_255/0.85)] bg-black/20 [&:hover]:bg-black/30' : 'text-ink'

  // The seasonal link goes in after Private Dining. On laptops under 1440px
  // only three links fit beside the centred logo, so Happenings steps out of
  // the header there while the seasonal link is in (it stays in the footer
  // and on the home page). Keep the class one whole string, so Tailwind
  // generates it.
  const left = seasonalLink
    ? withSeasonal(LEFT, seasonalLink).map((l) =>
        l.href === '/happenings' ? { ...l, className: 'max-[90rem]:hidden' } : l,
      )
    : LEFT
  const all = withSeasonal(ALL, seasonalLink)

  const navItem = (l: NavItem) => (
    <Link
      key={l.href}
      href={l.href}
      aria-current={active(l.href) ? 'page' : undefined}
      className={l.className ? `nav-link link-hover py-1 ${l.className}` : 'nav-link link-hover py-1'}
    >
      {l.label}
    </Link>
  )

  return (
    <>
      <header
        className={`${overlay ? 'fixed' : 'sticky'} inset-x-0 top-0 z-50 transition-[background-color,color,border-color] duration-500 ${
          clear
            ? 'border-b border-transparent bg-transparent text-white'
            : 'border-b border-ink/10 bg-paper text-ink'
        }`}
      >
        {banner}
        {/* Over the opening, a band of shade behind this row, the full width
            of the screen and fading out below it. It sits on the row rather
            than on the photograph, so it moves down with the closure notice. */}
        <div
          className={`page grid h-(--header-h) grid-cols-[1fr_auto_1fr] items-center ${
            clear
              ? 'relative text-shadow-photo before:pointer-events-none before:absolute before:inset-x-[calc(50%-50vw)] before:top-0 before:-bottom-12 before:-z-1 before:bg-linear-to-b before:from-black/66 before:via-black/56 before:via-[56px] before:to-transparent sm:before:-bottom-16'
              : ''
          }`}
        >
          {/* Left: desktop nav · mobile menu button */}
          <div className="flex items-center">
            <button
              type="button"
              className="-ml-2 grid size-11 place-items-center lg:hidden"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
            >
              <span aria-hidden="true" className="flex w-6 flex-col gap-[7px]">
                <span className="h-px w-6 bg-current" />
                <span className="h-px w-4 bg-current" />
              </span>
            </button>
            <nav aria-label="Main" className="hidden items-center gap-6 lg:flex xl:gap-10">
              {left.map(navItem)}
            </nav>
          </div>

          {/* Centre: logo */}
          <Link href="/" aria-label="Mission + Market — home" className="px-6">
            <Monogram className="h-[1.05rem] lg:h-[1.2rem]" />
          </Link>

          {/* Right: desktop nav, order + reserve · mobile reserve */}
          <div className="flex items-center justify-end gap-6 xl:gap-10">
            <nav aria-label="More" className="hidden items-center gap-6 lg:flex xl:gap-10">
              {RIGHT.map(navItem)}
            </nav>
            <div className="hidden items-center gap-2 lg:flex">
              {orderUrl ? (
                <OrderButton href={orderUrl} className={`btn btn-outline min-h-10 px-3 py-2.5 xl:px-5 ${outline}`} />
              ) : null}
              <ReserveButton className={`btn btn-outline min-h-10 px-3 py-2.5 xl:px-5 ${outline}`}>
                Reserve
              </ReserveButton>
            </div>
            <ReserveButton className="nav-link -mr-1 py-3 lg:hidden">Reserve</ReserveButton>
          </div>
        </div>
      </header>

      {/* Full-screen menu (phones + tablets) */}
      <div
        id="site-menu"
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
        className="fixed inset-0 z-[60] overflow-y-auto bg-ink text-cream lg:hidden"
      >
        <div className="page flex min-h-full flex-col">
          <div className="grid h-(--header-h) grid-cols-[1fr_auto_1fr] items-center">
            <button
              type="button"
              className="-ml-2 grid size-11 place-items-center"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            >
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
                <path d="M1 1l14 14M15 1L1 15" stroke="currentColor" strokeWidth="1" />
              </svg>
            </button>
            <Link href="/" aria-label="Mission + Market — home">
              <Monogram className="h-[1.05rem] text-white" />
            </Link>
            <span />
          </div>

          <nav aria-label="Site" className="flex flex-1 flex-col items-center justify-center gap-7 py-12 text-center">
            {all.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active(l.href) && l.href !== '/' ? 'page' : undefined}
                className="font-display text-[2.125rem] leading-none font-light"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-6 flex flex-col items-stretch gap-3">
              <ReserveButton className="btn btn-light">Reserve a Table</ReserveButton>
              {orderUrl ? <OrderButton href={orderUrl} className="btn btn-outline text-white" /> : null}
              {/* Toast's gift-card page (Restaurant Info → Gift cards): a quieter
                  third line under the buttons, so they stay where they are. */}
              {giftCardUrl ? (
                <a
                  href={giftCardUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label link-line mt-3 self-center text-white"
                >
                  Gift Cards<span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null}
            </div>
          </nav>

          <div className="grid gap-2 border-t border-cream/15 py-8 text-center text-sm text-cream/80">
            {addressLines.map((l) => (
              <p key={l}>{l}</p>
            ))}
            <p className="mt-2 flex justify-center gap-6">
              {mapsUrl ? (
                <a className="link" href={mapsUrl} target="_blank" rel="noopener noreferrer">
                  Directions
                  <NewTabNote />
                </a>
              ) : null}
              {phone ? (
                <a className="link tabular" href={telHref(phone)}>
                  {phone}
                </a>
              ) : null}
              {instagramUrl ? (
                <a className="link" href={instagramUrl} target="_blank" rel="noopener noreferrer">
                  Instagram
                  <NewTabNote />
                </a>
              ) : null}
            </p>
            <Lockup className="mx-auto mt-6 w-24 text-white/40" />
          </div>
        </div>
      </div>
    </>
  )
}
