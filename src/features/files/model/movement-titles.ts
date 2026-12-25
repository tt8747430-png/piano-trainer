const LETTER = /\p{L}/u
const WORD = /[^\s,.:;_–—-]+[\s,.:;_–—-]*/gu
const EDGES = /^[\s,.:;_–—-]+|[\s,.:;_–—-]+$/gu

export const movementFileTitle = (
  song: string,
  at: number,
  movement: string | undefined,
): string => (movement ? `${song} ${at + 1} - ${movement}` : `${song} ${at + 1}`)

interface TitledMovements {
  readonly song: string | undefined
  readonly movements: readonly (string | undefined)[]
}

export function movementTitles(titles: readonly string[]): TitledMovements {
  const words = titles.map((title) => title.match(WORD) ?? [])
  const [first = []] = words
  let shared = 0
  while (
    shared < first.length &&
    words.every((each) => each[shared]?.replace(EDGES, '') === first[shared]?.replace(EDGES, ''))
  )
    shared += 1
  const song = first.slice(0, shared).join('').replace(EDGES, '')
  const movements = words.map((each) => {
    const own = each.slice(shared).join('').replace(EDGES, '')
    return LETTER.test(own) ? own : undefined
  })
  return { song: LETTER.test(song) ? song : undefined, movements }
}
