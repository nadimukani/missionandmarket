/**
 * WCAG 2.1 contrast audit for the design tokens.
 *
 * Accessibility is the single largest legal exposure for a restaurant website
 * (restaurants are expressly enumerated public accommodations under
 * 42 U.S.C. 12181(7)(B), and federal web-accessibility filings rose 27% to
 * 3,117 in 2025), so the palette is verified rather than assumed.
 *
 *   node scripts/contrast.mjs
 *
 * Exits non-zero if any text pair falls below AA. Wire into CI before launch.
 */
const hex = (h) => {
  h = h.replace('#', '')
  if (h.length === 8) h = h.slice(0, 6)
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
}
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const L = (h) => {
  const [r, g, b] = hex(h).map(lin)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => {
  const [hi, lo] = L(a) > L(b) ? [L(a), L(b)] : [L(b), L(a)]
  return (hi + 0.05) / (lo + 0.05)
}
const over = (fg, alpha, bg) => {
  const f = hex(fg)
  const b = hex(bg)
  return (
    '#' +
    f
      .map((c, i) => Math.round((c * alpha + b[i] * (1 - alpha)) * 255)
        .toString(16)
        .padStart(2, '0'))
      .join('')
  )
}

// The tokens in src/app/globals.css — keep these in step with them.
const INK = '#1D1A17'
const TEAL = '#1F4A4F'
const CREAM = '#EFE9DC'
const PAPER = '#F7F5F0'
const BRONZE = '#7A5F2F' // brass: small labels on light grounds
const GOLD = '#D4B77A' // accents on ink and teal
const STONE = '#6B635C'
const INK_SOFT = '#4D4743'
const MIST = '#D4CCB8'

// [label, foreground, background, size] — 'large' is >=24px or >=19px bold.
const PAIRS = [
  ['ink on paper', INK, PAPER, 'normal'],
  ['ink on cream', INK, CREAM, 'normal'],
  ['ink-soft on paper', INK_SOFT, PAPER, 'normal'],
  ['stone on paper', STONE, PAPER, 'normal'],
  ['stone on cream', STONE, CREAM, 'normal'],
  ['bronze on paper', BRONZE, PAPER, 'normal'],
  ['bronze on cream', BRONZE, CREAM, 'normal'],
  ['teal on paper', TEAL, PAPER, 'normal'],
  ['cream on ink', CREAM, INK, 'normal'],
  ['cream 70% on ink', over(CREAM, 0.7, INK), INK, 'normal'],
  ['cream 55% on ink', over(CREAM, 0.55, INK), INK, 'normal'],
  ['mist on ink', MIST, INK, 'normal'],
  ['gold on ink', GOLD, INK, 'normal'],
  ['cream on teal', CREAM, TEAL, 'normal'],
  ['cream 70% on teal', over(CREAM, 0.7, TEAL), TEAL, 'normal'],
  ['mist on teal', MIST, TEAL, 'normal'],
  ['gold on teal', GOLD, TEAL, 'normal'],
  ['cream on ink button', CREAM, INK, 'normal'],
  ['cream on teal button hover', CREAM, TEAL, 'normal'],
  ['ink on cream button', INK, CREAM, 'normal'],
]

const threshold = (size) => (size === 'large' ? 3.0 : 4.5)

let failed = 0
console.log('WCAG 2.1 contrast audit\n')
console.log('pair'.padEnd(28) + 'ratio'.padEnd(9) + 'req'.padEnd(7) + 'result')
console.log('-'.repeat(58))

for (const [label, fg, bg, size] of PAIRS) {
  const r = ratio(fg, bg)
  const req = threshold(size)
  const pass = r >= req
  if (!pass) failed += 1
  const tag = !pass ? 'FAIL' : r >= 7 ? 'PASS (AAA)' : 'PASS'
  console.log(
    label.padEnd(28) + r.toFixed(2).padEnd(9) + `${req}:1`.padEnd(7) + tag,
  )
}

console.log(`\n${PAIRS.length - failed}/${PAIRS.length} pass`)
if (failed > 0) {
  console.error(`\n${failed} pair(s) below AA.`)
  process.exit(1)
}
