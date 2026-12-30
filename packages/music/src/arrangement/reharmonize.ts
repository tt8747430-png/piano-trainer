import { chordSymbol } from '@piano/music'
import { topLine } from './easy-chart'
import type { Chart, ChartBar } from './types'

const sameChords = (a: ChartBar, b: ChartBar): boolean =>
  a.chords.length === b.chords.length &&
  a.beatsBeforeChords === b.beatsBeforeChords &&
  a.chords.every((chord, index) => {
    const other = b.chords[index]
    return (
      other !== undefined &&
      other.beats === chord.beats &&
      chordSymbol(other) === chordSymbol(chord)
    )
  })

const starts = (bar: ChartBar): number[] =>
  bar.chords.map((_, index) =>
    bar.chords
      .slice(0, index)
      .reduce((sum, chord) => sum + chord.beats, bar.beatsBeforeChords ?? 0),
  )

function withWordsOf(written: ChartBar, changed: ChartBar): ChartBar['chords'] {
  const writtenStarts = starts(written)
  const changedStarts = starts(changed)
  return changed.chords.map((chord, index) => {
    const twin = written.chords[writtenStarts.indexOf(changedStarts[index] ?? -1)]
    return twin?.words ? { ...chord, words: twin.words } : chord
  })
}

function reharmonizedBar(written: ChartBar, changed: ChartBar): ChartBar {
  if (sameChords(written, changed)) return written
  const { hands, beatsBeforeChords: _was, ...bar } = written
  const rh = hands?.rh
  return {
    ...bar,
    chords: withWordsOf(written, changed),
    ...(changed.beatsBeforeChords ? { beatsBeforeChords: changed.beatsBeforeChords } : {}),
    ...(rh ? { hands: { rh: topLine(rh) } } : {}),
  }
}

export function reharmonize(written: Chart, changed: Chart): Chart {
  return {
    ...written,
    sections: written.sections.map((section, place) => {
      const other = changed.sections[place]
      if (!other) return section
      return {
        ...section,
        systems: section.systems.map((system, row) =>
          system.map((bar, at) => {
            const twin = other.systems[row]?.[at]
            return twin ? reharmonizedBar(bar, twin) : bar
          }),
        ),
      }
    }),
  }
}
