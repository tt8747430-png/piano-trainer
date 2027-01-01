import { usePositionName } from '@piano/ui/music'
import { memo, useMemo } from 'react'
import type { BarRange } from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'
import { opensOnPickup } from '@piano/music'
import type { Score, StaffId } from '@piano/music/notation'
import {
  barLabels,
  LabelRow,
  labelRow,
  labelScale,
  useScoreLook,
  type PrintLabel,
  type ScoreLayout,
} from '@piano/ui/score'
import { useWrittenChords } from '../model/use-written-chords'
import { sectionRange } from '../model/section-loop'
import { SectionLoopButton } from './SectionLoopButton'
import { chordPositions } from '../model/chord-positions'

export const SheetLabels = memo(function SheetLabels({
  layout,
  score,
  staves,
  performance,
  headings,
  positions,
  chordSymbols = true,
  tempos = [],
  firstBar = 0,
  size = 1,
  row = labelRow(chordSymbols && performance.chords.length > 0, size),
  diagrams = false,
  loop = null,
  onLoop,
}: {
  size?: number
  row?: number | undefined
  diagrams?: boolean | undefined
  tempos?: readonly (number | undefined)[]
  layout: ScoreLayout
  score: Score
  staves: readonly StaffId[]
  performance: Performance
  headings: readonly string[]
  positions: boolean
  chordSymbols?: boolean
  firstBar?: number
  loop?: BarRange | null
  onLoop?: ((loop: BarRange | null) => void) | undefined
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
  const written = useWrittenChords(performance, score, staves)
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
  const printed: PrintLabel = (part, content) => {
    const at =
      part.kind === 'section' ? labels.findIndex((each) => each.section === part.section) : -1
    return part.kind === 'section' && onLoop && at >= 0 ? (
      <SectionLoopButton
        name={part.name}
        range={sectionRange(performance.bars, headings, firstBar + at)}
        loop={loop}
        onLoop={onLoop}
      />
    ) : (
      <span aria-hidden>{content}</span>
    )
  }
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
      printed={printed}
    />
  )
})
