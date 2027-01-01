import { opensOnPickup } from '@piano/music'
import type { Score } from '@piano/music/notation'
import type { ScoreLayout } from '@piano/ui/score'
import { BarTargets } from './BarTargets'
import { CircledNotes } from './CircledNotes'
import { CoveredBars } from './CoveredBars'
import { CoveredRest } from './CoveredRest'
import { LoopWeakBars } from './LoopWeakBars'
import { LoopHandles } from './LoopHandles'
import { SheetLabels } from './SheetLabels'
import { VerdictShapes } from './VerdictShapes'
import { usePlayedSheet } from '../model/played-sheet'
import { weakShown } from '../model/sheet-marks'
import { BAR_ENDS_HOOK, FIRST_BAR_HOOK, LOOP_SYSTEM_HOOK } from '../model/dom-hooks'

export function SheetOverlay({
  layout,
  score,
  firstBar,
  labelSize,
  row,
  diagrams,
  playingBar,
}: {
  layout: ScoreLayout
  score: Score
  firstBar: number
  labelSize: number
  row?: number
  diagrams?: boolean
  playingBar: number | undefined
}) {
  const {
    performance,
    staves,
    headings,
    positions,
    chordSymbols,
    tempos,
    loop,
    covered,
    coveredFrom,
    weak,
    verdicts,
    annotations,
    onJump,
    onPick,
    onLoopChange,
    onSectionLoop,
    onChoose,
  } = usePlayedSheet()
  const pickup = opensOnPickup(performance.bars, performance.meter)
  return (
    <>
      <SheetLabels
        layout={layout}
        score={score}
        staves={staves}
        performance={performance}
        headings={headings}
        positions={positions}
        chordSymbols={chordSymbols}
        tempos={tempos}
        firstBar={firstBar}
        size={labelSize}
        row={row}
        diagrams={diagrams}
        loop={loop}
        onLoop={onSectionLoop}
      />
      {verdicts ? <VerdictShapes layout={layout} heads={verdicts} /> : null}
      {annotations ? <CircledNotes layout={layout} marks={annotations} /> : null}
      <div
        aria-hidden
        {...LOOP_SYSTEM_HOOK.on()}
        {...FIRST_BAR_HOOK.on(firstBar)}
        {...BAR_ENDS_HOOK.on(layout.measures.map((measure) => measure.x + measure.width).join(','))}
        className="pointer-events-none absolute inset-0"
      />
      {weakShown({ loop, weak }).map((zone) => (
        <LoopWeakBars
          key={zone.first}
          layout={layout}
          zone={zone}
          firstBar={firstBar}
          bars={performance.bars}
          pickup={pickup}
          onLoop={onLoopChange}
        />
      ))}
      {covered ? (
        <CoveredBars layout={layout} firstBar={firstBar} covered={covered} loop={loop} />
      ) : null}
      {coveredFrom === undefined ? null : <CoveredRest layout={layout} from={coveredFrom} />}
      {loop ? (
        <LoopHandles
          layout={layout}
          loop={loop}
          onChange={onLoopChange}
          firstBar={firstBar}
          lastPieceBar={performance.bars.length - 1}
          bars={performance.bars}
          pickup={pickup}
        />
      ) : null}
      <BarTargets
        layout={layout}
        performance={performance}
        positions={positions}
        current={playingBar}
        onJump={onJump}
        onPick={onPick}
        onChoose={onChoose}
        firstBar={firstBar}
      />
    </>
  )
}
