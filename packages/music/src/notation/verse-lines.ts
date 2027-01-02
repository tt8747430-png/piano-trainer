export interface SungVoice {
  readonly bar: number
  readonly row: string
  readonly voice: string
  readonly verses: number
}

interface VerseLines {
  readonly above: (row: string, voice: string) => number
  readonly in: (row: string) => number
}

const NO_LINES: ReadonlyMap<string, number> = new Map()

export function verseLines(sung: readonly SungVoice[]): VerseLines {
  const inBar = new Map<string, Set<string>>()
  for (const { bar, row, voice } of sung) {
    const together = inBar.get(`${bar} ${row}`) ?? new Set()
    inBar.set(`${bar} ${row}`, together.add(voice))
  }
  const rows = new Map<string, Map<string, number>>()
  for (const { bar, row, voice, verses } of sung) {
    if ((inBar.get(`${bar} ${row}`)?.size ?? 0) < 2 && !rows.get(row)?.has(voice)) continue
    const voices = rows.get(row) ?? new Map<string, number>()
    rows.set(row, voices.set(voice, Math.max(voices.get(voice) ?? 0, verses)))
  }
  const linesOf = (row: string) =>
    [...(rows.get(row) ?? NO_LINES)].sort(([a], [b]) => a.localeCompare(b))
  const count = (voices: readonly (readonly [string, number])[]) =>
    voices.reduce((sum, [, verses]) => sum + verses, 0)
  return {
    above: (row, voice) => {
      const voices = linesOf(row)
      return count(
        voices.slice(
          0,
          Math.max(
            0,
            voices.findIndex(([each]) => each === voice),
          ),
        ),
      )
    },
    in: (row) => count(linesOf(row)),
  }
}
