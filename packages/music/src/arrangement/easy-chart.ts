import type { PlacedNote } from '@piano/music/arrangement'
import { beatsToTicks, midi, pitchClassOf } from '@piano/music'
import { simplifiedChord } from './simplify'
import type { Chart, ChartBar } from './types'

const ROOT_OCTAVE = 48

export function topLine(notes: readonly PlacedNote[]): PlacedNote[] {
  const highest = new Map<number, PlacedNote>()
  for (const each of notes) {
    const kept = highest.get(each.startTick)
    if (!kept || each.midi > kept.midi) highest.set(each.startTick, each)
  }
  return [...highest.values()].sort((a, b) => a.startTick - b.startTick)
}

function easyBar(bar: ChartBar): ChartBar {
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
    hands: { rh: topLine(bar.hands?.rh ?? []), lh: roots },
  }
}

export const easyChart = (chart: Chart): Chart => ({
  ...chart,
  sections: chart.sections.map((section) => ({
    ...section,
    systems: section.systems.map((system) => system.map(easyBar)),
  })),
})
