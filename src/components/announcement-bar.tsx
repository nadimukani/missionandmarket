'use client'

import { useEffect, useState } from 'react'

import { bannerClosure, closureLine, type Schedule } from '@/lib/schedule'
import type { Announcement } from '@/sanity/types'

function inWindow(a: Announcement, now: number) {
  if (!a.enabled || !a.message) return false
  if (a.startsAt && now < Date.parse(a.startsAt)) return false
  if (a.endsAt && now > Date.parse(a.endsAt)) return false
  return true
}

/** A full web address (an ordering or gift-card page) opens in a new tab. */
const isExternal = (href: string) => /^https?:/.test(href)

/** Screen-reader words after a line that is itself a link, saying where it
 *  goes: ". Hours", or " Hours" when the line already ends a sentence. */
function srSuffix(line: string, where: string) {
  return `${/[.!?]\s*$/.test(line) ? ' ' : '. '}${where}`
}

/** While the bar shows, its height goes in --bar-h on <html>, so a focused
 *  link or a #section stops below it as well as the header (globals.css),
 *  and the menu tabs stick below it (menu-switcher.tsx). */
function measureBar(el: HTMLDivElement | null) {
  if (!el) return
  const root = document.documentElement
  const ro = new ResizeObserver(() => root.style.setProperty('--bar-h', `${el.getBoundingClientRect().height}px`))
  ro.observe(el)
  return () => {
    ro.disconnect()
    root.style.removeProperty('--bar-h')
  }
}

/**
 * The thin line across the top of every page. Two sources, each checked on
 * its own:
 *  1. the next closure in "Hours & Closures", from the day its banner is set
 *     to start, so adding "Thanksgiving: closed" there is all it takes to
 *     warn guests;
 *  2. the "Announcement Banner" document, when it is switched on and in its
 *     scheduled window.
 * One due: its line, with a small link beside it ("Hours" for a closure, the
 * link text for an announcement). Both due: the closure first, then the
 * announcement, and each line is itself the link; screen readers hear where
 * it goes after the line. An announcement without a link stays plain text.
 * Re-checked against the visitor's clock so it comes down on time even from
 * a cached page.
 */
export function AnnouncementBar({
  announcement,
  schedule,
}: {
  announcement: Announcement | null
  schedule: Schedule | null
}) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(t)
  }, [])

  const closure = bannerClosure(schedule, new Date(now))
  const news = announcement && inWindow(announcement, now) ? announcement : null

  if (closure && news?.message) {
    const line = closureLine(closure)
    return (
      <div ref={measureBar} role="region" aria-label="Announcement" className="bg-ink text-cream">
        <p className="page flex min-h-9 flex-wrap items-center justify-center gap-x-12 gap-y-1 py-2 text-center text-[0.9375rem] tracking-wide">
          <a href="/visit#hours" className="link">
            {line}
            <span className="sr-only">{srSuffix(line, 'Hours')}</span>
          </a>
          {news.linkLabel && news.linkUrl ? (
            <a
              href={news.linkUrl}
              className="link"
              {...(isExternal(news.linkUrl) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              {news.message}
              <span className="sr-only">
                {srSuffix(news.message, news.linkLabel)}
                {isExternal(news.linkUrl) ? ' (opens in a new tab)' : ''}
              </span>
            </a>
          ) : (
            <span>{news.message}</span>
          )}
        </p>
      </div>
    )
  }

  let message: string | undefined
  let link: { label: string; href: string } | undefined
  if (news) {
    message = news.message
    if (news.linkLabel && news.linkUrl) {
      link = { label: news.linkLabel, href: news.linkUrl }
    }
  } else if (closure) {
    message = closureLine(closure)
    link = { label: 'Hours', href: '/visit#hours' }
  }
  if (!message) return null

  return (
    <div ref={measureBar} role="region" aria-label="Announcement" className="bg-ink text-cream">
      <p className="page flex min-h-9 flex-wrap items-center justify-center gap-x-5 gap-y-1 py-2 text-center text-[0.9375rem] tracking-wide">
        <span>{message}</span>
        {link ? (
          <a
            href={link.href}
            className="label link-line text-cream/80"
            {...(isExternal(link.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {link.label}
            {isExternal(link.href) ? <span className="sr-only"> (opens in a new tab)</span> : null}
          </a>
        ) : null}
      </p>
    </div>
  )
}
