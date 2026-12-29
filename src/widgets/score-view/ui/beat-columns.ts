import { chordLabelWidth } from '@piano/ui/lib'
import { printedSymbol, symbolParts } from '@piano/music'
import { chordTiles } from '../model/chord-tiles'
import type { BarRepeats } from '../model/bar-road'

export const LEAST = 0.75
const LETTER = chordLabelWidth(' ', 1)
const WIDE_LETTER = 0.9
const TILE_INSET = 0.5
const EMPTY_TILE = 0.75
const TILE_GAP = 0.25
const BAR_INSET = 0.625
const REPEAT_INSET = 1.125

const lettersWidth = (text: string): number =>
  [...text].reduce((sum, letter) => sum + (letter === 'm' ? WIDE_LETTER : LETTER), 0)

export function lineWidths(printed: string): { readonly line: number; readonly raised: number } {
  const { root, letters, raised, bass } = symbolParts(printed)
  return { line: lettersWidth(root + letters + bass), raised: lettersWidth(raised) }
}

function longestPart(printed: string): number {
  const { root, letters, raised, bass } = symbolParts(printed)
  return Math.max(lettersWidth(root + letters + raised), lettersWidth(bass)) * LEAST
}

const tileLeast = (chords: readonly string[]): number =>
  chords.length === 0
    ? EMPTY_TILE
    : Math.max(...chords.map((symbol) => longestPart(printedSymbol(symbol)))) + TILE_INSET

export function tileColumns(cells: readonly (readonly string[])[]): string {
  return chordTiles(cells)
    .map(({ beats, chords }) => `minmax(${tileLeast(chords).toFixed(3)}rem, ${beats}fr)`)
    .join(' ')
}

export function barLeast(cells: readonly (readonly string[])[], repeats: BarRepeats): number {
  const tiles = chordTiles(cells)
  const signs = [repeats.opens, repeats.closes].filter(Boolean).length
  return (
    tiles.reduce((sum, { chords }) => sum + tileLeast(chords), 0) +
    (tiles.length - 1) * TILE_GAP +
    BAR_INSET +
    signs * REPEAT_INSET
  )
}
