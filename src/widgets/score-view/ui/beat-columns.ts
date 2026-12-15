import { chordLabelWidth } from '@/shared/lib'
import { printedSymbol } from '@/shared/lib/music'

export const LATER = 0.8
export const INSET = 0.25
export const LEAST = 0.75

export function namesWidth(printed: readonly string[]): number {
  return printed.reduce(
    (sum, symbol, i) => sum + chordLabelWidth(symbol, i === 0 ? 1 : LATER) + (i > 0 ? 0.25 : 0),
    0,
  )
}

const CELL_INSET = 1.125

export function beatColumns(cells: readonly (readonly string[])[]): string {
  return cells
    .map((chords) =>
      chords.length === 0
        ? 'minmax(0, 1fr)'
        : `minmax(${(namesWidth(chords.map(printedSymbol)) * LEAST + CELL_INSET).toFixed(3)}rem, 1fr)`,
    )
    .join(' ')
}
