import { symbolLetters } from '@/shared/ui'

const LEAST = 12
const AIM = 21
const LETTER = 0.9
const GAP = 8

export interface TileRoom {
  readonly beats: number
  readonly name: string
  readonly inset: number
}

export interface SheetLayout {
  readonly columns: number
  readonly template: string
}

function nameWidth(name: string, size: number): number {
  const { line, raised } = symbolLetters(name)
  return Math.max(
    (line + raised * 0.6) * LETTER * size,
    line * LETTER * size + raised * LETTER * LEAST,
  )
}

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

const EVEN = 1.5

function barsEven(widths: readonly number[], perBar: number): boolean {
  const bars: number[] = []
  for (let from = 0; from < widths.length; from += perBar)
    bars.push(widths.slice(from, from + perBar).reduce((sum, px) => sum + px, 0))
  return Math.max(...bars) <= Math.min(...bars) * EVEN
}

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

export function sheetLayout(
  sections: readonly (readonly TileRoom[])[],
  perBar: number,
  bars: number,
  width: number,
): SheetLayout {
  const counts: number[] = []
  for (let rowBars = Math.max(1, bars); rowBars >= 1; rowBars = Math.floor(rowBars / 2))
    counts.push(rowBars)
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
