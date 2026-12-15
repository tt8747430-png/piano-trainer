import { chordSymbol } from '@/shared/lib/music'
import { topLine } from './easy-chart'
import type { Chart, ChartBar } from './types'

const sameChords = (a: ChartBar, b: ChartBar): boolean =>
  a.chords.length === b.chords.length &&
  a.chords.every((chord, index) => {
    const other = b.chords[index]
    return (
      other !== undefined &&
      other.beats === chord.beats &&
      chordSymbol(other) === chordSymbol(chord)
    )
  })

function reharmonizedBar(written: ChartBar, changed: ChartBar): ChartBar {
  if (sameChords(written, changed)) return written
  const { hands, ...bar } = written
  const rh = hands?.rh
  return { ...bar, chords: changed.chords, ...(rh ? { hands: { rh: topLine(rh) } } : {}) }
}

export function reharmonize(written: Chart, changed: Chart): Chart {
  return {
    ...written,
    sections: written.sections.map((section, place) => {
      const other = changed.sections[place]
      if (!other) return section
      return {
        ...section,
        lines: section.lines.map((line, row) =>
          line.map((bar, at) => {
            const twin = other.lines[row]?.[at]
            return twin ? reharmonizedBar(bar, twin) : bar
          }),
        ),
      }
    }),
  }
}
