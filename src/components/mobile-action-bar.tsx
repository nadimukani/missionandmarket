'use client'

import { useEffect, useState } from 'react'

import { OrderButton } from '@/components/order-button'
import { ReserveButton } from '@/components/reserve'
import { NewTabNote } from '@/components/ui'
import { telHref } from '@/lib/site'

/**
 * Phones get the things people actually came for — book, order, call, get
 * directions — pinned to the thumb once they have scrolled past the opening.
 */
export function MobileActionBar({ phone, mapsUrl, orderUrl }: { phone?: string; mapsUrl?: string; orderUrl?: string }) {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.7)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      className={`no-print fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md transition-transform duration-500 lg:hidden ${
        shown ? 'translate-y-0' : 'translate-y-full'
      }`}
      aria-hidden={!shown}
      inert={!shown}
    >
      {/* Focus rings 2px out rather than 4: the buttons sit 4px apart. */}
      <div
        className={`grid items-center gap-1 py-2.5 *:focus-visible:outline-offset-2 ${orderUrl ? 'grid-cols-[1fr_1fr_auto_auto] px-2' : 'grid-cols-[1fr_auto_auto] px-3'}`}
      >
        <ReserveButton className={`btn btn-solid min-h-11 w-full ${orderUrl ? 'px-1 tracking-[0.16em]' : ''}`}>
          {orderUrl ? 'Reserve' : 'Reserve a Table'}
        </ReserveButton>
        {orderUrl ? (
          <OrderButton href={orderUrl} className="btn btn-outline min-h-11 w-full px-1 tracking-[0.16em]" />
        ) : null}
        {phone ? (
          <a
            href={telHref(phone)}
            className={`nav-link grid min-h-11 place-items-center ${orderUrl ? 'px-2' : 'px-4'}`}
            aria-label={`Call ${phone}`}
          >
            Call
          </a>
        ) : null}
        {mapsUrl ? (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`nav-link grid min-h-11 place-items-center ${orderUrl ? 'px-2' : 'px-4'}`}
          >
            Map
            <NewTabNote />
          </a>
        ) : null}
      </div>
    </div>
  )
}
