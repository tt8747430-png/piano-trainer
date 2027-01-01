import { beatsToTicks, midi, pitchClassOf } from '@piano/music'
import { simplifiedChord } from './simplify'
import { withBarsPlayed } from './top-line'
import type { Chart, ChartBar, PlacedNote } from './types'

const ROOT_OCTAVE = 48

function easyBar({ ossia: _ossia, ...bar }: ChartBar, tune: readonly PlacedNote[]): ChartBar {
  let at = bar.beatsBeforeChords ?? 0
  const roots: PlacedNote[] = bar.chords.map((chord) => {
    const root: PlacedNote = {
      midi: midi(ROOT_OCTAVE + pitchClassOf(chord.root)),
      spelled: chord.root,
      startTick: beatsToTicks(at),
      durationTicks: beatsToTicks(chord.beats),
    }
    at += chord.beats
    return root
  })
  return {
    ...bar,
    chords: bar.chords.map(simplifiedChord),
    hands: { rh: tune, lh: roots },
  }
}

export const easyChart = (chart: Chart): Chart => withBarsPlayed(chart, easyBar)
