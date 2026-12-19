import type { ChartBar } from '@/shared/lib/arrangement'
import type { Chord } from '@/shared/lib/music'

const BARS_PER_SYSTEM = 4

export const wholeBar = (chord: Chord): ChartBar => ({ chords: [{ ...chord, beats: 4 }], beats: 4 })

export const fourToASystem = (bars: readonly ChartBar[]): ChartBar[][] =>
  Array.from({ length: Math.ceil(bars.length / BARS_PER_SYSTEM) }, (_, i) =>
    bars.slice(i * BARS_PER_SYSTEM, (i + 1) * BARS_PER_SYSTEM),
  )
