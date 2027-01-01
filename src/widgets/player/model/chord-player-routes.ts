import type { ChordSize, Numeral } from '@piano/music'
import type { ChordSheetSong } from '@/entities/book'
import type { ReadChart } from '@piano/music/arrangement'

export interface ChordPlayerRoutes {
  openSheet(id: string | undefined): void
  openLine(numerals: readonly Numeral[], minor: boolean, name: string, size: ChordSize): void
  openSong(song: ChordSheetSong): void
  openChart(chart: ReadChart, name: string): void
}
