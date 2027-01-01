import type { BarRange } from '@/features/playback'

export function sectionRange(
  bars: readonly { readonly section: number }[],
  headings: readonly string[],
  at: number,
): BarRange {
  const named = (bar: number): string | undefined => headings[bars[bar]?.section ?? -1]
  const name = named(at)
  const along = (step: 1 | -1): number => {
    let end = at
    while (bars[end + step] && named(end + step) === name) end += step
    return end
  }
  return { first: along(-1), last: along(1) }
}
