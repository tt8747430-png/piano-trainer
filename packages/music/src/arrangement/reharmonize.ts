import { chordSymbol } from '@piano/music'
import { withBarsPlayed } from './top-line'
import type { Chart, ChartBar, PlacedNote } from './types'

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

function reharmonizedBar(
  written: ChartBar,
  changed: ChartBar,
  tune: readonly PlacedNote[],
): ChartBar {
  if (sameChords(written, changed)) return written
  const { hands, ossia: _ossia, beatsBeforeChords: _was, ...bar } = written
  return {
    ...bar,
    chords: withWordsOf(written, changed),
    ...(changed.beatsBeforeChords ? { beatsBeforeChords: changed.beatsBeforeChords } : {}),
    ...(hands?.rh ? { hands: { rh: tune } } : {}),
  }
}

export function reharmonize(written: Chart, changed: Chart): Chart {
  const twins = changed.sections.flatMap((section) => section.systems.flat())
  return withBarsPlayed(written, (bar, tune, place) => {
    const twin = twins[place]
    return twin ? reharmonizedBar(bar, twin, tune) : bar
  })
}
