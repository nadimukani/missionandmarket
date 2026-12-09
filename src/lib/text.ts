export const NBSP = ' '
/** Word joiner: no line break here, and nothing shows. */
const WJ = '⁠'

/** Holds a dash or plus to the word before it, so no line starts with "—". */
export const keepDash = (text: string) => text.replace(/ (?=[—–+] )/g, NBSP)

/** Holds a plus to the word after it, so no line ends with "+"
 *  ("From Sandy Springs, Roswell / + Alpharetta"). */
export const keepPlus = (text: string) => text.replace(/ \+ /g, ` +${NBSP}`)

/** A name joined to a word by an en dash: "West Coast–inspired". */
export const COMPOUND = /((?:[A-Z][A-Za-zÀ-ÿ’']* )?[A-Z][A-Za-zÀ-ÿ’']*–[A-Za-zÀ-ÿ]+)/

/** Keeps such a compound in one piece in running text, where it always fits
 *  a line. Display headings hold it with a class instead (`Emphasis`). */
export const keepCompound = (text: string) =>
  text.replace(new RegExp(COMPOUND.source, 'g'), (c) => c.replace(' ', NBSP).replace('–', `–${WJ}`))
