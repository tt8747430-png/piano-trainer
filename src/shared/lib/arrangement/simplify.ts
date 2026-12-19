import { chordSymbol, isSimpleChord, simplifyChord } from '@/shared/lib/music'
import type { Chart, ChartChord } from './types'

const simplified = ({ beats, method, look, ...chord }: ChartChord): ChartChord => ({
  ...simplifyChord(chord),
  beats,
  ...(method === undefined ? {} : { method }),
  ...(look === undefined ? {} : { look }),
})

function simplifiedBar(chords: readonly ChartChord[]): ChartChord[] {
  const played: ChartChord[] = []
  chords.forEach((chord, index) => {
    const plain = simplified(chord)
    const last = played.at(-1)
    const before = chords[index - 1]
    const holds =
      last !== undefined &&
      before !== undefined &&
      chordSymbol(before) !== chordSymbol(chord) &&
      chordSymbol(last) === chordSymbol(plain) &&
      last.method === plain.method
    if (holds) played[played.length - 1] = { ...last, beats: last.beats + plain.beats }
    else played.push(plain)
  })
  return played
}

export const simplifyChart = (chart: Chart): Chart => ({
  ...chart,
  sections: chart.sections.map((section) => ({
    ...section,
    systems: section.systems.map((system) =>
      system.map((bar) => ({ ...bar, chords: simplifiedBar(bar.chords) })),
    ),
  })),
})

export const isSimpleChart = (chart: Chart): boolean =>
  chart.sections.every((section) =>
    section.systems.every((system) => system.every((bar) => bar.chords.every(isSimpleChord))),
  )
