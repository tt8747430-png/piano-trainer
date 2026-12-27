const CHAR = 0.65
const GAP = 6
const LEAST = 0.85
const LEAST_CROWDED = 0.7

export const chordLabelWidth = (symbol: string, size: number): number => symbol.length * CHAR * size

export interface ChordLabel {
  readonly x: number
  readonly size: number
}

interface WrittenChord {
  readonly x: number
  readonly symbol: string
}

function placedInOrder(
  chords: readonly WrittenChord[],
  end: number,
  size: number,
  least: number,
): ChordLabel[] {
  let clear = -Infinity
  return chords.map((chord, index) => {
    const room = (chords[index + 1]?.x ?? end) - chord.x - GAP
    const sized = Math.max(size * least, Math.min(size, room / (chord.symbol.length * CHAR)))
    const x = Math.max(chord.x, clear)
    clear = x + chordLabelWidth(chord.symbol, sized) + GAP
    return { x, size: sized }
  })
}

function pulledInside(
  placed: readonly ChordLabel[],
  chords: readonly WrittenChord[],
  end: number,
): ChordLabel[] {
  let limit = end
  return placed
    .toReversed()
    .map((label, fromEnd) => {
      const symbol = chords[chords.length - 1 - fromEnd]?.symbol ?? ''
      const x = Math.max(0, Math.min(label.x, limit - chordLabelWidth(symbol, label.size)))
      limit = x - GAP
      return { ...label, x }
    })
    .toReversed()
}

export function chordLabels(
  chords: readonly WrittenChord[],
  end: number,
  size: number,
): ChordLabel[] {
  const placed = placedInOrder(chords, end, size, LEAST)
  const passesEnd = placed.some(
    ({ x, size: own }, at) => x + chordLabelWidth(chords[at]?.symbol ?? '', own) > end,
  )
  if (!passesEnd) return placed
  const alone = pulledInside(placed, chords, end)
  const movesOnlyLast = alone.slice(0, -1).every(({ x }, at) => x === placed[at]?.x)
  return movesOnlyLast
    ? alone
    : pulledInside(placedInOrder(chords, end, size, LEAST_CROWDED), chords, end)
}
