import { memo, use, useMemo } from 'react'
import type { Performance } from '@/shared/lib/arrangement'
import { opensOnPickup } from '@/shared/lib/music'
import { usePositionName } from '@/shared/ui'
import {
  BarNumbersShown,
  barLabels,
  LabelRow,
  labelRow,
  labelScale,
  type ScoreLayout,
} from '@/shared/ui/score'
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
}: {
  size?: number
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
  const { numbering } = use(BarNumbersShown)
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
  const chords = chordSymbols
    ? performance.chords.map((chord, index) => {
        const position = placed[index]
        return {
          startTick: chord.startTick,
          symbol: chord.symbol,
          ...(chord.look ? { look: chord.look } : {}),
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
      row={labelRow(chordSymbols && performance.chords.length > 0, size)}
      size={labelScale(size)}
    />
  )
})
