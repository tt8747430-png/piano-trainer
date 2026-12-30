export const foldText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/(?<![иИ])̆|(?!̆)\p{M}/gu, '')
    .normalize('NFC')
    .replaceAll('♯', '#')
    .replaceAll('♭', 'b')
    .toLowerCase()

export const WORD_BREAK = /[\s\-–—·,.:;()/«»"“”]+/

const wordsOf = (text: string): string[] =>
  foldText(text)
    .split(WORD_BREAK)
    .filter((word) => word !== '')

const ENDINGS = [
  /н?(?:ый|ий|ой|ая|яя|ое|ее|ые|ие|ого|его|ому|ему|ым|им|ую|юю|ых|их)$/,
  /(?:ый|ий|ой|ая|яя|ое|ее|ые|ие|ого|его|ому|ему|ым|им|ую|юю|ых|их)$/,
  /[аеиоуыэюяьй]$/,
  /(?<!s)s$/,
]
const LEAST_STEM = 4

function withoutEnding(word: string): string {
  const stems = ENDINGS.map((ending) => word.replace(ending, ''))
  return stems.find((stem) => stem !== word && stem.length >= LEAST_STEM) ?? word
}

export function matchesQuery(fields: readonly string[], query: string): boolean {
  const folded = fields.map(foldText)
  return wordsOf(query)
    .map(withoutEnding)
    .every((word) => folded.some((field) => field.includes(word)))
}

export function startsWords(fields: readonly string[], query: string): boolean {
  const words = fields.flatMap(wordsOf)
  return wordsOf(query)
    .map(withoutEnding)
    .every((asked) => words.some((word) => word.startsWith(asked)))
}

const LEAST_MISSPELT = 5

function oneSlipApart(a: string, b: string): boolean {
  let start = 0
  while (start < a.length && a[start] === b[start]) start += 1
  const restA = a.slice(start)
  const restB = b.slice(start)
  return (
    restA.slice(1) === restB.slice(1) ||
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    (restA.length > 1 &&
      restA[0] === restB[1] &&
      restA[1] === restB[0] &&
      restA.slice(2) === restB.slice(2))
  )
}

export function almostMatchesQuery(fields: readonly string[], query: string): boolean {
  const words = fields.flatMap(wordsOf)
  return wordsOf(query).every((asked) =>
    words.some(
      (word) =>
        word.includes(asked) || (asked.length >= LEAST_MISSPELT && oneSlipApart(asked, word)),
    ),
  )
}

export function queryMatcher<T>(
  items: readonly T[],
  fieldsOf: (item: T) => readonly string[],
  query: string,
): (item: T) => boolean {
  const exactly = (item: T) => matchesQuery(fieldsOf(item), query)
  return items.some(exactly) ? exactly : (item) => almostMatchesQuery(fieldsOf(item), query)
}
