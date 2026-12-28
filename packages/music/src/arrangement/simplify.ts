import { chordSymbol, simplifyChord } from '@piano/music'
import type { Chart, ChartChord } from './types'

export const simplifiedChord = ({
  root,
  quality,
  bass: _bass,
  bassQuality: _bassQuality,
  ...placed
}: ChartChord): ChartChord => ({ ...placed, ...simplifyChord({ root, quality }) })

const holdsOn = (last: ChartChord, next: ChartChord): boolean =>
  chordSymbol(last) === chordSymbol(next) &&
  last.method === next.method &&
  last.look === next.look &&
  next.words === undefined

function simplifiedBar(chords: readonly ChartChord[]): ChartChord[] {
  const played: ChartChord[] = []
  chords.forEach((chord, index) => {
    const plain = simplifiedChord(chord)
    const last = played.at(-1)
    const before = chords[index - 1]
    if (last && before && chordSymbol(before) !== chordSymbol(chord) && holdsOn(last, plain))
      played[played.length - 1] = { ...last, beats: last.beats + plain.beats }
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
