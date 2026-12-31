import { usePositionName } from '@piano/ui/music'
import { memo, useMemo } from 'react'
import type { Performance } from '@piano/music/arrangement'
import { opensOnPickup } from '@piano/music'
import {
  barLabels,
  LabelRow,
  labelRow,
  labelScale,
  useScoreLook,
  type ScoreLayout,
} from '@piano/ui/score'
import { useCapoChords } from '../model/use-capo-chords'
import { chordPositions } from '../model/chord-positions'

export const SheetLabels = memo(function SheetLabels({
  layout,
  performance,
  headings,
  positions,
  chordSymbols = true,
  tempos = [],
  firstBar = 0,
  size = 1,
  row = labelRow(chordSymbols && performance.chords.length > 0, size),
  diagrams = false,
}: {
  size?: number
  row?: number | undefined
  diagrams?: boolean | undefined
  tempos?: readonly (number | undefined)[]
  layout: ScoreLayout
  performance: Performance
  headings: readonly string[]
  positions: boolean
  chordSymbols?: boolean
  firstBar?: number
}) {
  const positionName = usePositionName()
  const placed = useMemo(
    () => (positions ? chordPositions(performance) : []),
    [positions, performance],
  )
  const { numbering } = useScoreLook().barNumbers
  const labels = useMemo(
    () =>
      barLabels(
        performance.bars.map((bar, index) => ({
          section: bar.section,
          tempo: tempos[index],
          ...(bar.uncounted ? { uncounted: true } : {}),
          ...(bar.numberFrom ? { numberFrom: bar.numberFrom } : {}),
        })),
        firstBar,
        firstBar + layout.measures.length,
        opensOnPickup(performance.bars, performance.meter),
        (before, now) => before === now || headings[before] === headings[now],
        numbering,
      ),
    [performance, tempos, firstBar, layout, headings, numbering],
  )
  const written = useCapoChords(performance)
  const chords = chordSymbols
    ? written.map((chord, index) => {
        const position = placed[index]
        return {
          startTick: chord.startTick,
          symbol: chord.symbol,
          ...(chord.look ? { look: chord.look } : {}),
          ...(chord.capo ? { capo: chord.capo } : {}),
          ...(position ? { detail: positionName(position) } : {}),
        }
      })
    : []
  return (
    <LabelRow
      layout={layout}
      labels={labels}
      headings={headings}
      chords={chords}
      meter={performance.meter}
      tempoUnit={performance.tempoUnit}
      tempoText={performance.tempoText}
      tempoTo={performance.tempoTo}
      row={row}
      size={labelScale(size)}
      diagrams={diagrams}
    />
  )
})
