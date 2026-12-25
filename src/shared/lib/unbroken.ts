export const unbroken = (text: string): string =>
  text.replace(/ (?=[–—] )/g, '\u00a0').replace(/(?<=\d)[-–](?=\d)/g, '\u2060$&\u2060')
