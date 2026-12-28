interface ChordTile {
  readonly from: number
  readonly beats: number
  readonly chords: readonly string[]
}

export function chordTiles(cells: readonly (readonly string[])[]): ChordTile[] {
  const starts = cells.flatMap((chords, beat) => (beat === 0 || chords.length > 0 ? [beat] : []))
  return starts.map((from, at) => ({
    from,
    beats: (starts[at + 1] ?? cells.length) - from,
    chords: cells[from] ?? [],
  }))
}
