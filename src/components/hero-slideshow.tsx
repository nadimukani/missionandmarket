'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'

import { HeroPhoto } from '@/components/hero-photo'
import type { SanityImage } from '@/sanity/types'

export type Slide = { key: string; wide: SanityImage; tall?: SanityImage | null }

/** Time each photograph holds on screen before the next fades in. */
const HOLD = 7000

function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', onChange)
      return () => mq.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/**
 * The opening: a few photographs behind the logo, one at a time, crossfaded.
 * The headline and buttons (children) never change.
 *
 * - With a mouse (computers), they advance slowly; the visitor can stop that
 *   with the pause button, and it stops by itself once they use the arrows,
 *   swipe or tab onto the controls, while they hover a button, and while the
 *   opening is off screen or the tab hidden.
 * - Phones and tablets never advance on their own: swipe, or the arrows.
 * - With reduced motion on, nothing moves until asked.
 * - Only the first photograph loads with the page (it is the largest paint);
 *   the second follows, then the neighbours of whichever is showing.
 */
export function HeroSlideshow({
  slides,
  status,
  children,
}: {
  slides: Slide[]
  status?: ReactNode
  children: ReactNode
}) {
  const n = slides.length
  const mouse = useMedia('(hover: hover) and (pointer: fine)')
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const canRotate = mouse && n > 1

  const [index, setIndex] = useState(0)
  // null = follow the motion preference; true / false = the visitor's choice.
  const [choice, setChoice] = useState<boolean | null>(null)
  const playing = canRotate && (choice ?? !reduced)
  const [overButton, setOverButton] = useState(false)
  const [away, setAway] = useState(false)
  const [loaded, setLoaded] = useState<number[]>([0])
  const root = useRef<HTMLElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)

  const show = useCallback(
    (i: number) => {
      const next = (i + n) % n
      setLoaded((l) => [...new Set([...l, next, (next + 1) % n, (next - 1 + n) % n])])
      setIndex(next)
    },
    [n],
  )
  /** A move the visitor made: the slideshow stops advancing by itself. */
  const step = useCallback(
    (by: number) => {
      setChoice(false)
      show(index + by)
    },
    [index, show],
  )

  // The second photograph, once the page itself has loaded.
  useEffect(() => {
    const preload = () => setLoaded((l) => [...new Set([...l, 1 % n])])
    if (document.readyState === 'complete') {
      const t = setTimeout(preload, 0)
      return () => clearTimeout(t)
    }
    window.addEventListener('load', preload, { once: true })
    return () => window.removeEventListener('load', preload)
  }, [n])

  // Don't advance unseen: off screen, or in a background tab.
  useEffect(() => {
    const el = root.current
    if (!el) return
    let onScreen = true
    const update = () => setAway(!onScreen || document.visibilityState === 'hidden')
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.intersectionRatio > 0.3
      update()
    }, { threshold: [0, 0.3, 1] })
    io.observe(el)
    document.addEventListener('visibilitychange', update)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  useEffect(() => {
    if (!playing || overButton || away) return
    const t = setTimeout(() => show(index + 1), HOLD)
    return () => clearTimeout(t)
  }, [playing, overButton, away, index, show])

  return (
    <section
      ref={root}
      className="relative h-svh min-h-[640px] touch-pan-y touch-pinch-zoom overflow-hidden bg-ink text-white"
      onPointerOver={(e) => {
        if (e.pointerType === 'mouse') setOverButton(Boolean((e.target as Element).closest('a, button')))
      }}
      onPointerLeave={() => setOverButton(false)}
      onTouchStart={(e) => {
        touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
      }}
      onTouchEnd={(e) => {
        const from = touch.current
        touch.current = null
        if (!from || n < 2) return
        const dx = e.changedTouches[0].clientX - from.x
        const dy = e.changedTouches[0].clientY - from.y
        if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx < 0 ? 1 : -1)
      }}
    >
      {children}

      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Photographs of Mission + Market"
        className="absolute inset-0"
        onFocus={(e) => {
          // Keyboard focus stops it, until the visitor starts it again.
          if (e.target.matches(':focus-visible')) setChoice(false)
        }}
      >
        <div className="absolute inset-0 z-0" aria-live={playing ? 'off' : 'polite'} aria-atomic="false">
          {slides.map((s, i) => (
            <div
              key={s.key}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              aria-hidden={i !== index}
              className={`absolute inset-0 transition-opacity duration-[1200ms] motion-reduce:transition-none ${
                i === index ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {loaded.includes(i) ? <HeroPhoto wide={s.wide} tall={s.tall} first={i === 0} /> : null}
            </div>
          ))}
        </div>
        {/* Shade only where the type sits, so the rest of each photograph
            keeps its light: a band under the status line and controls, and a
            soft box behind the logo, eyebrow and buttons (wider on tablets,
            where Order Online joins the row). Neutral black, not ink, which
            would brown the food. The header brings its own band, so that it
            moves down with the closure notice (site-header.tsx). */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[190px] bg-linear-to-t from-black/58 via-black/50 via-[100px] to-transparent sm:h-[220px] sm:from-black/62 sm:via-black/52 sm:via-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 z-0 h-[420px] w-[300px] -translate-1/2 bg-linear-to-b from-black/45 via-black/58 via-40% to-black/58 blur-[20px] sm:h-[370px] sm:w-[680px] sm:via-black/57 sm:via-55% sm:to-black/55 sm:blur-[40px] lg:w-[540px]"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex flex-col items-center gap-3 px-4">
          {status}
          {/* Hairlines in plain sRGB white (white/30 mixes in oklab, a shade off). */}
          {n > 1 ? (
            <div className="pointer-events-auto flex items-center border border-[rgb(255_255_255/0.3)] bg-ink/55 backdrop-blur-sm">
              {canRotate ? (
                <button
                  type="button"
                  onClick={() => setChoice(!playing)}
                  aria-label={playing ? 'Stop slide rotation' : 'Start slide rotation'}
                  className="grid size-11 place-items-center border-r border-[rgb(255_255_255/0.2)] hover:bg-white/10 focus-visible:-outline-offset-5"
                >
                  {playing ? (
                    <svg viewBox="0 0 12 12" className="size-2.5" aria-hidden="true">
                      <path d="M3 2h2v8H3zM7 2h2v8H7z" fill="currentColor" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 12 12" className="ml-0.5 size-2.5" aria-hidden="true">
                      <path d="M3 1.5v9l7.5-4.5z" fill="currentColor" />
                    </svg>
                  )}
                </button>
              ) : null}
              <button type="button" onClick={() => step(-1)} aria-label="Previous photograph" className="grid size-11 place-items-center hover:bg-white/10 focus-visible:-outline-offset-5">
                <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
                  <path d="M7.5 2 3.5 6l4 4" fill="none" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </button>
              <span aria-hidden="true" className="label tabular min-w-12 text-center">
                {index + 1} / {n}
              </span>
              <button type="button" onClick={() => step(1)} aria-label="Next photograph" className="grid size-11 place-items-center hover:bg-white/10 focus-visible:-outline-offset-5">
                <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
                  <path d="M4.5 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
