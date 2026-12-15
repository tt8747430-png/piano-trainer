export const foldText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/(?<![иИ])̆|(?!̆)\p{M}/gu, '')
    .normalize('NFC')
    .replaceAll('♯', '#')
    .replaceAll('♭', 'b')
    .toLowerCase()

export const WORD_BREAK = /[\s\-–—·,.:;()/«»"“”]+/

export function matchesQuery(fields: readonly string[], query: string): boolean {
  const words = foldText(query)
    .split(WORD_BREAK)
    .filter((word) => word !== '')
  const folded = fields.map(foldText)
  return words.every((word) => folded.some((field) => field.includes(word)))
}
