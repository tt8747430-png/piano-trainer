const CHAR = 0.65
const GAP = 6
const LEAST = 0.85

export const chordLabelWidth = (symbol: string, size: number): number => symbol.length * CHAR * size

export interface ChordLabel {
  readonly x: number
  readonly size: number
}

export function chordLabels(
  chords: readonly { readonly x: number; readonly symbol: string }[],
  end: number,
  size: number,
): ChordLabel[] {
  const placed: ChordLabel[] = []
  chords.forEach((chord, index) => {
    const room = (chords[index + 1]?.x ?? end) - chord.x - GAP
    const sized = Math.max(size * LEAST, Math.min(size, room / (chord.symbol.length * CHAR)))
    const before = placed[index - 1]
    const previous = chords[index - 1]
    const clear =
      before && previous
        ? before.x + chordLabelWidth(previous.symbol, before.size) + GAP
        : -Infinity
    placed.push({ x: Math.max(chord.x, clear), size: sized })
  })
  const last = placed.at(-1)
  const lastChord = chords.at(-1)
  if (last && lastChord) {
    const over = last.x + chordLabelWidth(lastChord.symbol, last.size) - end
    if (over > 0) {
      const before = placed.at(-2)
      const previous = chords.at(-2)
      const floor =
        before && previous ? before.x + chordLabelWidth(previous.symbol, before.size) + GAP : 0
      placed[placed.length - 1] = { ...last, x: Math.max(floor, last.x - over) }
    }
  }
  return placed
}
