import type { ChartBar } from '@/shared/lib/arrangement'
import type { Chord } from '@/shared/lib/music'

const BARS_PER_LINE = 4

export const wholeBar = (chord: Chord): ChartBar => ({ chords: [{ ...chord, beats: 4 }], beats: 4 })

export const fourToALine = (bars: readonly ChartBar[]): ChartBar[][] =>
  Array.from({ length: Math.ceil(bars.length / BARS_PER_LINE) }, (_, i) =>
    bars.slice(i * BARS_PER_LINE, (i + 1) * BARS_PER_LINE),
  )
