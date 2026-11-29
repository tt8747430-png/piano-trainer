import { symbolLetters } from '@/shared/ui'

/** The least a chord's name is set in its tile, px: `chord-fit`'s floor, its raised part too. */
const LEAST = 12
/** The size a chart sets a name at where its tile has the room (`chord-fit`'s 21), px. */
const AIM = 21
/** A letter's width at a size of 1, the reckoning kept on the safe side. */
const LETTER = 0.9
/** The tiles' gap, px (`gap-2`). */
const GAP = 8

/** A tile as the sheet lays it: how many beats it spans, its name, and its inset either side. */
export interface TileRoom {
  readonly beats: number
  readonly name: string
  readonly inset: number
}

/** The chart's rows: how many beats a row holds, and its columns' template. */
export interface SheetLayout {
  readonly columns: number
  readonly template: string
}

/**
 * A name's width at `size`, as `chord-fit` sets it: the raised part at 0.6 of the line, never under
 * the 12 floor.
 */
function nameWidth(name: string, size: number): number {
  const { line, raised } = symbolLetters(name)
  return Math.max(
    (line + raised * 0.6) * LETTER * size,
    line * LETTER * size + raised * LETTER * LEAST,
  )
}

/**
 * Where each tile stands in rows of `columns` beats, as the grid places them: its first column and span,
 * each section starting a row of its own.
 */
function placed(sections: readonly (readonly TileRoom[])[], columns: number) {
  return sections.flatMap((tiles) => {
    let at = 0
    return tiles.map((tile) => {
      const span = Math.min(tile.beats, columns)
      if (at + span > columns) at = 0
      const place = { tile, from: at, span }
      at = (at + span) % columns
      return place
    })
  })
}

/**
 * The columns' widths as the grid gives them across `width`: each column its least, the rest of the
 * row shared evenly by the columns its share is not below the least of (`minmax(least, 1fr)`).
 */
function resolved(least: readonly number[], width: number): number[] {
  const free = width - (least.length - 1) * GAP
  const fixed = new Set<number>()
  for (;;) {
    const left = least.reduce((sum, px, at) => (fixed.has(at) ? sum - px : sum), free)
    const share = left / (least.length - fixed.size)
    const more = least.findIndex((px, at) => !fixed.has(at) && px > share)
    if (more < 0) return least.map((px, at) => (fixed.has(at) ? px : share))
    fixed.add(more)
  }
}

/** How much wider one bar of a row may stand than another before the row is uneven: a half. */
const EVEN = 1.5

/** Whether a row's bars, `perBar` columns each, stand about as wide as each other: a bar's width is its time. */
function barsEven(widths: readonly number[], perBar: number): boolean {
  const bars: number[] = []
  for (let from = 0; from < widths.length; from += perBar)
    bars.push(widths.slice(from, from + perBar).reduce((sum, px) => sum + px, 0))
  return Math.max(...bars) <= Math.min(...bars) * EVEN
}

/**
 * Each beat column's least width, px, in rows of `columns` beats across `width`, or null where the row
 * cannot hold every name whole at `size`: a tile whose name does not fit the width the grid gives it
 * asks its columns for the room, again until every tile fits.
 */
function leastWidths(
  sections: readonly (readonly TileRoom[])[],
  columns: number,
  width: number,
  size: number,
): number[] | null {
  const places = placed(sections, columns)
  const least = Array.from({ length: columns }, () => 0)
  for (let round = 0; round <= places.length; round++) {
    const widths = resolved(least, width)
    let grew = false
    for (const { tile, from, span } of places) {
      const has = widths.slice(from, from + span).reduce((sum, px) => sum + px, 0)
      const need = nameWidth(tile.name, size) + 2 * tile.inset - (span - 1) * GAP
      if (need <= has + 0.5) continue
      for (let column = from; column < from + span; column++)
        least[column] = Math.max(least[column] ?? 0, Math.ceil(need / span))
      grew = true
    }
    if (least.reduce((sum, px) => sum + px, 0) + (columns - 1) * GAP > width) return null
    if (!grew) return least
  }
  return least
}

/**
 * The chart's rows (owner, 2026-11-28: "the chords are cropped … because not enough space"), one set of
 * columns for every section, so a bar line stands on one line down the whole chart, as iReal Pro's (at
 * 1710 Voi cânta's Verse and Chorus ended their first bars 12 apart, each section laid out alone):
 * - as many bars a row as `bars` allows, fewer where the row's `width` cannot hold every name whole;
 * - rows whose bars stand within a half of each other's width first, a bar being as wide as its beats
 *   (Musicca's box: at 852 four bars of Voi cânta stood 128 to 290 wide, two stand equal; at 1710 four
 *   stand 228 to 328): a short beat's name at the chart's size (`AIM`), in fewer bars a row where that
 *   needs it (down to two), else set smaller, to the floor (`LEAST`), as Chordify sets D♯maj⁷ (at 393 a
 *   2-beat C♯m⁷♭⁵/G♯ at the chart's size stood 166 beside a 4-beat C at 123, every section's bars uneven);
 * - only then rows that widen a bar further;
 * - each beat its share of the row, a column never narrower than the names over it need, so a long
 *   name on one beat (Cmaj⁷/E) is set whole and the beats beside it give it the room.
 */
export function sheetLayout(
  sections: readonly (readonly TileRoom[])[],
  perBar: number,
  bars: number,
  width: number,
): SheetLayout {
  const counts: number[] = []
  for (let rowBars = Math.max(1, bars); rowBars >= 1; rowBars = Math.floor(rowBars / 2))
    counts.push(rowBars)
  // Even bars first, as Musicca's and Chordify's grids keep them (a bar's width is its time): every name
  // at the chart's size in rows of two bars or more, else a long name set smaller, down to the floor; only
  // where even bars cannot hold every name whole does a long name widen its beats, then a bar a row.
  const atAim = counts.filter((rowBars) => rowBars >= 2 || counts.length === 1)
  const tries: (readonly [rowBars: number, size: number, even: boolean])[] = [
    ...atAim.map((rowBars) => [rowBars, AIM, true] as const),
    ...atAim.map((rowBars) => [rowBars, LEAST, true] as const),
    ...atAim.map((rowBars) => [rowBars, AIM, false] as const),
    ...counts.map((rowBars) => [rowBars, LEAST, false] as const),
  ]
  for (const [rowBars, size, even] of tries) {
    const columns = perBar * rowBars
    const least = width > 0 ? leastWidths(sections, columns, width, size) : null
    if (!least) continue
    if (even && !barsEven(resolved(least, width), perBar)) continue
    return { columns, template: least.map((px) => `minmax(${px}px, 1fr)`).join(' ') }
  }
  const columns = perBar
  return { columns, template: Array.from({ length: columns }, () => 'minmax(0px, 1fr)').join(' ') }
}
