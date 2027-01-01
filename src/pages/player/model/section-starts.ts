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
