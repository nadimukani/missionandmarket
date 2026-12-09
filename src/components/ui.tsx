import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'

import { COMPOUND, NBSP, keepPlus } from '@/lib/text'

/** From 375px a display heading has room for "West Coast–inspired" on one
 *  line; below that the dash may end a line, but "West Coast" still holds. */
const HOLD = 'min-[375px]:whitespace-nowrap'

/**
 * Renders `*word*` as italic. CMS headlines carry their emphasis this way, so
 * the client can move the accent without touching code; a stray asterisk
 * degrades to plain text rather than breaking the layout.
 *
 * Line breaks: a two-word italic phrase ("*Diners’ Choice*") stays on one
 * line, a word joined to a name by an en dash ("*West Coast*–inspired") stays
 * with it, and a "+" goes down with the word after it.
 */
export function Emphasis({ text }: { text?: string | null }) {
  if (!text) return null
  const parts = keepPlus(text).split(/\*([^*]+)\*/g)
  const out: ReactNode[] = []
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]
    if (i % 2 === 1) {
      const em = <em>{/^\S+ \S+$/.test(part) && part.length <= 16 ? part.replace(' ', NBSP) : part}</em>
      const tail = parts[i + 1]?.match(/^–[A-Za-zÀ-ÿ]+/)?.[0]
      if (tail) parts[i + 1] = parts[i + 1].slice(tail.length)
      out.push(
        tail ? (
          <span key={i} className={HOLD}>
            {em}
            {tail}
          </span>
        ) : (
          <Fragment key={i}>{em}</Fragment>
        ),
      )
      continue
    }
    part.split(COMPOUND).forEach((bit, j) => {
      if (!bit) return
      out.push(
        j % 2 ? (
          <span key={`${i}-${j}`} className={HOLD}>
            {bit.replace(' ', NBSP)}
          </span>
        ) : (
          <Fragment key={`${i}-${j}`}>{bit}</Fragment>
        ),
      )
    })
  }
  return <>{out}</>
}

export function Label({
  children,
  className = '',
  as: Tag = 'p',
}: {
  children: ReactNode
  className?: string
  as?: 'p' | 'span' | 'h2' | 'h3' | 'div'
}) {
  return <Tag className={`label ${className}`}>{children}</Tag>
}

/** The chevron mark from the logo, used as a quiet section ornament. */
export function Ornament({ className = 'h-9 text-bronze' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`logo-mask mx-auto aspect-[53/181] ${className}`}
      style={{ maskImage: 'url(/brand/mm-mark.png)', WebkitMaskImage: 'url(/brand/mm-mark.png)' }}
    />
  )
}

export function Arrow({ className = 'size-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 10" aria-hidden="true" className={className} fill="none">
      <path d="M0 5h15M11 1l4 4-4 4" stroke="currentColor" strokeWidth="1" />
    </svg>
  )
}

/** After the text of a link that opens a new tab: screen readers say so. */
export function NewTabNote() {
  return <span className="sr-only"> (opens in a new tab)</span>
}

type Tone = 'solid' | 'light' | 'outline'
const TONE: Record<Tone, string> = {
  solid: 'btn btn-solid',
  light: 'btn btn-light',
  outline: 'btn btn-outline',
}

const external = (href: string) => /^(https?:|mailto:|tel:)/.test(href)

export function ButtonLink({
  href,
  children,
  tone = 'solid',
  className = '',
}: {
  href: string
  children: ReactNode
  tone?: Tone
  className?: string
}) {
  const cls = `${TONE[tone]} ${className}`
  if (external(href)) {
    return (
      <a
        href={href}
        className={cls}
        {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
        {href.startsWith('http') ? <NewTabNote /> : null}
      </a>
    )
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  )
}

/** Tracked-capital text link with a hairline that draws in on hover. */
export function LineLink({
  href,
  children,
  className = '',
}: {
  href: string
  children: ReactNode
  className?: string
}) {
  const cls = `label link-line ${className}`
  return external(href) ? (
    <a href={href} className={cls} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
      {href.startsWith('http') ? <NewTabNote /> : null}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
    </Link>
  )
}

/** Centered label + heading + short text — the opening of most sections. */
export function SectionIntro({
  label,
  title,
  text,
  tone = 'ink',
  as: Tag = 'h2',
  className = '',
  ornament = false,
}: {
  label?: string
  title?: string | null
  text?: string | null
  tone?: 'ink' | 'cream'
  as?: 'h1' | 'h2'
  className?: string
  ornament?: boolean
}) {
  return (
    <div className={`mx-auto max-w-3xl text-center ${className}`}>
      {ornament ? <Ornament className={`mb-8 h-10 ${tone === 'cream' ? 'text-gold' : 'text-bronze'}`} /> : null}
      {label ? <Label className={tone === 'cream' ? 'text-gold' : 'text-bronze'}>{label}</Label> : null}
      {title ? (
        <Tag className={`font-display text-display ${label ? 'mt-6' : ''}`}>
          <Emphasis text={title} />
        </Tag>
      ) : null}
      {text ? (
        <p className={`mx-auto mt-7 max-w-xl text-lead ${tone === 'cream' ? 'text-mist' : 'text-ink-soft'}`}>
          {text}
        </p>
      ) : null}
    </div>
  )
}
