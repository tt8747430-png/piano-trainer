import type { ChordSheetSong } from '@/entities/book'
import type { ReadChart } from '@piano/music/arrangement'
import type { Numeral } from '@piano/music'

export interface ChordPlayerRoutes {
  openSheet(id: string | undefined): void
  openLine(numerals: readonly Numeral[], minor: boolean, name: string): void
  openSong(song: ChordSheetSong): void
  openChart(chart: ReadChart, name: string): void
}
