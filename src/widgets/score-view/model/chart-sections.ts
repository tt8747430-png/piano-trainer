import { isMethodCode, type MethodCode } from '@/entities/pattern'
import { firstPlayedBar, writtenBarOf } from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'
import { beatsPerBar, beatsToTicks, timeSignature, timeSignatureText } from '@piano/music'

export function chartSections(performance: Performance): number[][][] {
  const sections: number[][][] = []
  const shown = new Set<number>()
  performance.bars.forEach((bar, played) => {
    const written = writtenBarOf(performance, played)
    if (shown.has(written)) return
    shown.add(written)
    const lines = (sections[bar.section] ??= [])
    const line = (lines[bar.system] ??= [])
    line.push(written)
  })
  return sections.map((lines) => lines.filter((line) => line !== undefined))
}

interface ChartBar {
  readonly symbols: readonly string[]
  readonly methods: readonly MethodCode[]
  readonly signature: string | null
  readonly short: boolean
}

function writtenBar(performance: Performance, written: number) {
  const played = firstPlayedBar(performance, written)
  return played === null ? undefined : performance.bars[played]
}

export function chartBar(performance: Performance, written: number): ChartBar | null {
  const bar = writtenBar(performance, written)
  if (!bar) return null
  const chords = bar.chords.flatMap((i) => performance.chords[i] ?? [])
  const meter = bar.meter ?? performance.meter
  const before = written > 0 ? writtenBar(performance, written - 1) : undefined
  const changes = before !== undefined && (before.meter ?? performance.meter) !== meter
  const full = beatsToTicks(bar.beats) === beatsToTicks(beatsPerBar(meter))
  return {
    symbols: chords.map((chord) => chord.symbol),
    methods: [...new Set(chords.flatMap((chord) => chord.method ?? []))].filter(isMethodCode),
    signature: changes ? timeSignatureText(timeSignature(beatsPerBar(meter), meter)) : null,
    short: !full,
  }
}

interface SectionBars {
  readonly first: number
  readonly last: number
}

export function sectionBars(lines: readonly (readonly number[])[]): SectionBars | null {
  const all = lines.flat()
  return all.length === 0 ? null : { first: Math.min(...all), last: Math.max(...all) }
}

export interface GridBar {
  readonly cells: number
  readonly slot: number
}

export interface PlacedBar {
  readonly index: number
  readonly column: number
  readonly lead: number
}

export function gridColumns(
  bars: readonly GridBar[],
  { perRow, fits }: { perRow: number; fits: (columns: number) => boolean },
): { readonly columns: number; readonly count: number } {
  if (bars.length === 0) return { columns: 1, count: perRow }
  const counts = new Map<number, number>()
  for (const { slot } of bars) counts.set(slot, (counts.get(slot) ?? 0) + 1)
  const [common = 1] = [...counts].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0] ?? []
  const longest = Math.max(...bars.map(({ slot }) => slot))
  let count = perRow
  while (count > 1 && !fits(Math.max(common * count, longest))) count = Math.ceil(count / 2)
  return { columns: Math.max(common * count, longest), count }
}

export function gridRows(bars: readonly GridBar[], columns: number): PlacedBar[][] {
  const rows: PlacedBar[][] = []
  const [first] = bars
  const aloneOnTop =
    first !== undefined &&
    first.cells < first.slot &&
    bars.reduce((sum, { slot }) => sum + slot, 0) > columns
  let used = 0
  bars.forEach(({ cells, slot }, index) => {
    if (used + slot > columns || rows.length === 0) {
      rows.push([])
      used = index === 0 && aloneOnTop ? columns - slot : 0
    }
    rows.at(-1)?.push({ index, column: used, lead: slot - cells })
    used += slot
  })
  return rows
}

export const sectionAnchor = (section: number) => `section-${section}`
