import { beatsToTicks, midi, pitchClassOf, simplifyChord } from '@/shared/lib/music'
import type { Chart, ChartBar, HandNote } from './types'

const ROOT_OCTAVE = 48

export function topLine(notes: readonly HandNote[]): HandNote[] {
  const highest = new Map<number, HandNote>()
  for (const each of notes) {
    const kept = highest.get(each.startTick)
    if (!kept || each.midi > kept.midi) highest.set(each.startTick, each)
  }
  return [...highest.values()].sort((a, b) => a.startTick - b.startTick)
}

function easyBar(bar: ChartBar): ChartBar {
  let at = 0
  const roots: HandNote[] = bar.chords.map((chord) => {
    const root: HandNote = {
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
    chords: bar.chords.map(({ beats, method, ...chord }) => ({
      ...simplifyChord(chord),
      beats,
      ...(method === undefined ? {} : { method }),
    })),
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
