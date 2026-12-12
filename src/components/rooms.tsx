import { stegaClean } from 'next-sanity'

import { SanityImage } from '@/components/sanity-image'
import { Label } from '@/components/ui'
import { coverSizes } from '@/lib/cover-sizes'
import type { Space } from '@/sanity/types'

export function slugify(name: string) {
  return stegaClean(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

/** Capacities at a glance — the first thing a planner looks for. */
export function CapacityTable({
  rooms,
  tone = 'ink',
  linkBase = '',
}: {
  rooms: Space[]
  tone?: 'ink' | 'cream'
  /** Where the room rows live — '' on the private dining page itself. */
  linkBase?: string
}) {
  const rows = rooms.filter((r) => r.seated || r.reception)
  if (!rows.length) return null
  const rule = tone === 'cream' ? 'border-cream/20' : 'border-ink/15'
  const muted = tone === 'cream' ? 'text-cream/70' : 'text-stone'
  return (
    <table className="w-full text-left">
      <caption className="sr-only">Private dining capacities</caption>
      <thead>
        <tr className={`border-b ${rule}`}>
          <th scope="col" className={`label py-4 pr-4 font-medium ${muted}`}>
            Space
          </th>
          <th scope="col" className={`label py-4 pr-4 text-right font-medium ${muted}`}>
            Seated
          </th>
          <th scope="col" className={`label py-4 text-right font-medium ${muted}`}>
            Reception
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r._id} className={`border-b ${rule}`}>
            <th scope="row" className="py-5 pr-4 font-display text-subtitle">
              <a href={`${linkBase}#${slugify(r.name)}`} className="link-hover">
                {r.name}
              </a>
            </th>
            <td className="py-5 pr-4 text-right font-display text-subtitle tabular">{r.seated ?? '—'}</td>
            <td className="py-5 text-right font-display text-subtitle tabular">{r.reception ?? '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Figure({ value, label }: { value?: number; label: string }) {
  if (!value) return null
  return (
    <div className="text-center">
      <p className="font-display text-[clamp(3.25rem,2.4rem+3vw,5.5rem)] leading-none font-light tabular">{value}</p>
      <p className="label mt-3 text-stone">{label}</p>
    </div>
  )
}

/** One room, full-bleed: photograph on one side, the room on the other.
 *  Without a photograph, nothing stands in for it: the room is its words
 *  alone, across a whole row, or across half of one when `paired`.
 *  Each is a section of the private dining page, so its name is an h2. */
export function RoomRow({
  room,
  flip = false,
  paired,
  ruled = false,
}: {
  room: Space
  flip?: boolean
  /** Without a photograph: this room's half of a laptop row shared with another
   *  such room. The pair starts at the top, so labels and names line up. */
  paired?: 'first' | 'second'
  /** Without a photograph: another room comes before it. On phones both end in
   *  words on paper, so a hairline parts them. */
  ruled?: boolean
}) {
  const photo = room.photos?.[0]
  const row = photo ? 'lg:min-h-[86svh] lg:grid-cols-2' : paired ? '' : 'lg:min-h-[86svh]'
  const words = photo ? '' : `relative ${paired ? 'lg:justify-start' : ''}`
  return (
    <article id={slugify(room.name)} className={`grid scroll-mt-24 ${row}`}>
      {photo ? (
        <div className={`relative min-h-[60svh] overflow-hidden lg:min-h-0 ${flip ? 'lg:order-2' : ''}`}>
          <SanityImage
            image={photo}
            width={1400}
            // Beside the words: half the width, and the row is at least 86% of
            // the screen tall, more on shorter laptops where the words need it,
            // so count the full height. Above them: full width, 60% tall.
            sizes={coverSizes(photo, [
              { media: '(min-width: 1024px)', vw: 50, vh: 100 },
              { vw: 100, vh: 60 },
            ])}
            className="absolute inset-0 size-full object-cover"
          />
        </div>
      ) : null}
      <div className={`flex flex-col items-center justify-center px-(--gutter) py-20 text-center sm:py-28 ${words}`}>
        {!photo && ruled ? (
          <span aria-hidden="true" className="absolute inset-x-(--gutter) top-0 border-t border-ink/10 lg:hidden" />
        ) : null}
        {!photo && paired === 'second' ? (
          // Inset to the padding, so it never touches the rows above or below.
          <span aria-hidden="true" className="absolute inset-y-28 left-0 hidden border-l border-ink/10 lg:block" />
        ) : null}
        <div className="max-w-md">
          {room.bestFor ? <Label className="text-bronze">{room.bestFor}</Label> : null}
          <h2 className="mt-6 font-display text-display font-light">{room.name}</h2>
          {room.description ? <p className="mt-6 text-lead text-ink-soft">{room.description}</p> : null}
          {room.seated || room.reception ? (
            <div className="mt-12 flex justify-center gap-16">
              <Figure value={room.seated} label="Seated" />
              <Figure value={room.reception} label="Reception" />
            </div>
          ) : null}
          {room.capacityNote ? <p className="mt-5 text-sm text-stone">{room.capacityNote}</p> : null}
          {room.features?.length ? (
            <ul className="mt-12 grid gap-2.5 border-t border-ink/10 pt-8 text-[1.125rem]">
              {room.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </article>
  )
}
