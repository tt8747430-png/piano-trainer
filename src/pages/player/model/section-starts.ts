export interface SectionStart {
  readonly bar: number
  readonly name: string
}

export function sectionStarts(
  bars: readonly { readonly section: number }[],
  headings: readonly string[],
): readonly SectionStart[] {
  const nameAt = (bar: number) => headings[bars[bar]?.section ?? -1] ?? ''
  return bars.flatMap((_, bar) => {
    const name = nameAt(bar)
    return name === '' || name === nameAt(bar - 1) ? [] : [{ bar, name }]
  })
}

export const startAfter = (starts: readonly SectionStart[], bar: number) =>
  starts.find((start) => start.bar > bar)

export const startBefore = (starts: readonly SectionStart[], bar: number) =>
  starts.findLast((start) => start.bar < bar)

const PHRASE_BARS = 4

export function phraseStarts(
  bars: number,
  sections: readonly SectionStart[],
  pickup: boolean,
): readonly number[] {
  const from = [...new Set([0, ...sections.map(({ bar }) => bar)])]
  return from.flatMap((first, index) => {
    const end = from[index + 1] ?? bars
    const upbeat = pickup && first === 0 ? 1 : 0
    const phrases = Math.ceil((end - first - upbeat) / PHRASE_BARS)
    return Array.from({ length: phrases }, (_, phrase) =>
      phrase === 0 ? first : first + upbeat + phrase * PHRASE_BARS,
    ).filter((bar) => bar === first || end - bar > 1)
  })
}
