/** Holds a dash or plus to the word before it, so no line starts with "—". */
export const keepDash = (text: string) => text.replace(/ (?=[—–+] )/g, '\u00a0')
