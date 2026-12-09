/**
 * The allergen and raw-or-undercooked notices, under every menu. They come
 * from Restaurant Info → Menu notices, so one edit covers every menu — and a
 * menu whose PDF lacks them (the happy-hour sheet) still carries them.
 *
 * The raw-or-undercooked disclosure and reminder are set in capitals, as
 * Georgia's food rule requires ("in legible type in all capital letters",
 * Ga. Comp. R. & Regs. R. 511-6-1-.04(7)(e)1). The rule sets no form for the
 * allergen notice ((7)(d)3), so it reads as ordinary text.
 */
export function MenuNotices({ allergen, raw, className = '' }: { allergen?: string; raw?: string; className?: string }) {
  const a = allergen?.trim()
  const r = raw?.trim()
  if (!a && !r) return null
  return (
    <div className={`mx-auto grid max-w-2xl gap-4 text-center ${className}`}>
      {a ? <p className="text-sm text-ink-soft">{a}</p> : null}
      {r ? <p className="text-xs leading-relaxed font-medium tracking-[0.06em] text-ink-soft uppercase">{r}</p> : null}
    </div>
  )
}
