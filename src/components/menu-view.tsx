import { Fragment, type ReactNode } from 'react'

import { keepDash } from '@/lib/text'
import type { Menu, MenuItem, MenuSection } from '@/sanity/types'

/** Shown beside a dish. "Raw" isn't among them: a raw or undercooked dish
 *  gets the asterisk Georgia's food code asks for instead (see RAW_NOTE). */
const TAG_LABEL: Record<string, string> = {
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  'gluten-free': 'Gluten-free',
  spicy: 'Spicy',
  signature: 'Signature',
}

/** The disclosure half of the raw-or-undercooked advisory (Ga. Comp. R. & Regs.
 *  511-6-1-.04(7)(e), from the FDA Food Code): an asterisked dish is footnoted
 *  as served raw or undercooked. The reminder half is Restaurant Info → Menu
 *  notices → raw food notice, printed after it. */
export const RAW_NOTE = 'Served raw or undercooked, or contains raw or undercooked ingredients.'

const isRaw = (item: MenuItem) => Boolean(item.tags?.includes('raw'))

export const hasRawDish = (menu: Menu) => Boolean(menu.sections?.some((s) => s.items?.some(isRaw)))

/** Words as keepDash sets them, with a hyphenated word ("Bone-In") never split
 *  across two lines. */
const words = (text: string) =>
  text.split(/([^ \u00a0]+-[^ \u00a0]+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  )

/** Parts that break only between one another, each kept whole unless it is
 *  too long for a line of its own; `after` goes into the last. */
const Parts = ({ parts, after }: { parts: ReactNode[]; after?: ReactNode }) =>
  parts.map((part, i) => (
    <Fragment key={i}>
      {i ? ' ' : null}
      <span className="inline-block">
        {part}
        {i === parts.length - 1 ? after : null}
      </span>
    </Fragment>
  ))

/** A name in the display face, broken where its own parts meet: after a
 *  spaced dash first ("Beer \u2014 / Bottles + Cans"), then before a "+", which
 *  leads the next part ("Warm Artichoke / + Black Truffle Fondue", never
 *  "+ Black / Truffle"). `after` (the asterisk, the price) stays with the last
 *  part. */
function Title({ text, after }: { text: string; after?: ReactNode }) {
  const groups = keepDash(text)
    .split(/(?<=[\u2014\u2013]) /)
    .map((group) => group.split(/ (?=\+\u00a0)/))
  if (groups.length === 1 && groups[0].length === 1)
    return (
      <>
        {words(groups[0][0])}
        {after}
      </>
    )
  if (groups.length === 1) return <Parts parts={groups[0].map(words)} after={after} />
  const last = groups.length - 1
  return (
    <Parts
      parts={groups.map((plus, g) =>
        plus.length === 1 ? (
          <Fragment key={g}>
            {words(plus[0])}
            {g === last ? after : null}
          </Fragment>
        ) : (
          <Parts key={g} parts={plus.map(words)} after={g === last ? after : null} />
        ),
      )}
    />
  )
}

export const sectionId = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

function Asterisk({ item }: { item: MenuItem }) {
  if (!isRaw(item)) return null
  return (
    <>
      <span aria-hidden="true">*</span>
      <span className="sr-only"> (served raw or undercooked; see the note below the menu)</span>
    </>
  )
}

/** A dish, centred on the same axis as its section heading: the name in the
 *  display serif with the price beside it (no column, no leader dots — the
 *  upscale convention, and the restaurant's printed menus print no dollar sign
 *  either), then the description in plain text at a size a phone can read. An
 *  unavailable dish keeps AA contrast and says so in words, rather than fading
 *  out. */
function Item({ item }: { item: MenuItem }) {
  const tags = (item.tags ?? []).map((t) => TAG_LABEL[t]).filter(Boolean)
  return (
    <li className="text-center">
      <h3 className={`font-display text-[1.25rem] leading-snug text-balance sm:text-[1.375rem] ${item.soldOut ? 'text-stone' : ''}`}>
        <Title
          text={item.name}
          after={
            <>
              <Asterisk item={item} />
              {item.price ? (
                <span className="ml-2.5 font-sans text-[1.125rem] font-normal whitespace-nowrap text-bronze tabular">
                  {item.price}
                </span>
              ) : null}
            </>
          }
        />
      </h3>
      {item.description ? (
        <p className="mx-auto mt-1.5 max-w-[46ch] text-[1.125rem] leading-relaxed text-pretty text-ink-soft">
          {item.description}
        </p>
      ) : null}
      {item.addOns?.length ? (
        <p className="mt-1.5 text-sm text-stone">
          {item.addOns.map((a) => `${a.label ?? ''} ${a.price ?? ''}`.trim()).join(' · ')}
        </p>
      ) : null}
      {item.soldOut || tags.length ? (
        <p className="label mt-2.5 text-bronze">{[item.soldOut ? 'Unavailable today' : null, ...tags].filter(Boolean).join(' · ')}</p>
      ) : null}
    </li>
  )
}

/** A special (a dinner for two, the express lunch): one framed box. */
function Feature({ section }: { section: MenuSection }) {
  const id = sectionId(section.title)
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mx-auto w-full max-w-2xl border border-bronze/40 p-2">
      <div className="border border-bronze/20 px-6 py-12 text-center sm:px-14">
        <h2 id={`${id}-h`} className="label text-bronze">
          {section.title}
        </h2>
        <ul className="mt-6 grid gap-8">
          {(section.items ?? []).map((item, i) => (
            <li key={i}>
              <h3 className={`font-display text-title font-light text-balance ${item.soldOut ? 'text-stone' : ''}`}>
                <Title text={item.name} after={<Asterisk item={item} />} />
              </h3>
              {item.description ? (
                <p className="mx-auto mt-3 max-w-md text-[1.125rem] leading-relaxed text-ink-soft">
                  {item.description}
                </p>
              ) : null}
              {item.price ? <p className="mt-4 font-display text-2xl text-bronze tabular">{item.price}</p> : null}
              {item.soldOut ? <p className="label mt-3 text-bronze">Unavailable today</p> : null}
            </li>
          ))}
        </ul>
        {section.note ? <p className="mt-6 text-sm text-stone">{section.note}</p> : null}
      </div>
    </section>
  )
}

/** The menu on the page — real text, so it reads on a phone, zooms, and is
 *  what search engines index. Edited dish by dish in the Studio. */
export function MenuView({ menu, columns = 2 }: { menu: Menu; columns?: 1 | 2 }) {
  const sections = (menu.sections ?? []).filter((s) => s.items?.length)

  return (
    <div className="grid gap-20 sm:gap-24">
      {sections.map((s) =>
        s.layout === 'feature' ? (
          <Feature key={s.title} section={s} />
        ) : (
          // The same width as the section links above, so the hairlines share
          // their edges. Short fixed rules on a phone, so a long title wraps
          // between two of them instead of squeezing them to stubs.
          <section
            key={s.title}
            id={sectionId(s.title)}
            aria-labelledby={`${sectionId(s.title)}-h`}
            className="mx-auto w-full max-w-5xl"
          >
            <div className="flex items-center justify-center gap-4 sm:gap-10">
              <span className="h-px w-8 shrink-0 bg-ink/15 sm:w-auto sm:flex-1" aria-hidden="true" />
              <h2 id={`${sectionId(s.title)}-h`} className="text-center font-display text-title font-light text-balance italic">
                <Title text={s.title} />
              </h2>
              <span className="h-px w-8 shrink-0 bg-ink/15 sm:w-auto sm:flex-1" aria-hidden="true" />
            </div>
            {s.note ? <p className="mt-5 text-center text-sm tracking-wide text-stone">{s.note}</p> : null}
            {/* Two balanced columns; a last dish on its own sits on the centre
                line, under the heading. */}
            <ul
              className={`mt-10 grid gap-x-16 gap-y-8 sm:mt-12 sm:gap-y-10 ${
                columns === 2 ? 'md:grid-cols-2 md:[&>li:last-child:nth-child(odd)]:col-span-2' : 'mx-auto max-w-2xl'
              }`}
            >
              {s.items!.map((item, i) => (
                <Item key={`${item.name}-${i}`} item={item} />
              ))}
            </ul>
          </section>
        ),
      )}
    </div>
  )
}
