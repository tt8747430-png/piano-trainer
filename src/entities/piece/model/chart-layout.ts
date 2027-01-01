import { BARS_PER_SYSTEM } from '@piano/music/notation'
import type { ChartBar } from '@piano/music/arrangement'
import type { Chord } from '@piano/music'

export const wholeBar = (chord: Chord): ChartBar => ({ chords: [{ ...chord, beats: 4 }], beats: 4 })

export const fourToASystem = (bars: readonly ChartBar[]): ChartBar[][] =>
  Array.from({ length: Math.ceil(bars.length / BARS_PER_SYSTEM.standard) }, (_, i) =>
    bars.slice(i * BARS_PER_SYSTEM.standard, (i + 1) * BARS_PER_SYSTEM.standard),
  )
