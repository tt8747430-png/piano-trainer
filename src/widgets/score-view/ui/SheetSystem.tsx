import { ScoreView } from '@piano/ui/music'
import { memo, useRef } from 'react'
import { SLOT_HOOK } from '@piano/ui/lib'
import { FIRST_BAR_HOOK } from '../model/dom-hooks'
import { usePlayedSheet, type PlayheadAt } from '../model/played-sheet'
import type { ScoreSystem } from '../model/score-systems'
import { sheetMarks } from '../model/sheet-marks'
import { sheetPlayhead } from '../model/sheet-playhead'
import { SheetOverlay } from './SheetOverlay'

export const SheetSystem = memo(function SheetSystem({
  system,
  at,
  draw,
  labels,
  labelSize,
  diagrams,
  height,
  scale,
  fill,
  stretchLastPast,
  gap,
  spread,
}: {
  system: ScoreSystem
  at: PlayheadAt | undefined
  draw: 'near' | 'now'
  labels: number
  labelSize: number
  diagrams: boolean
  height: number
  scale: number
  fill: number | undefined
  stretchLastPast: number
  gap: number
  spread: number | undefined
}) {
  const own = useRef<HTMLDivElement>(null)
  const sheet = usePlayedSheet()
  const { performance, loop, washed, weak, systemNames } = sheet
  const line = { first: system.first, last: system.first + system.score.measures.length - 1 }
  return (
    <div
      ref={own}
      {...SLOT_HOOK.on('sheet-system')}
      {...FIRST_BAR_HOOK.on(system.first)}
      className="relative shrink-0 scroll-my-4 drawn-in-sight landscape-phone:scroll-my-0"
      style={{ paddingTop: labels, containIntrinsicBlockSize: `auto ${height}px` }}
    >
      <ScoreView
        draw={draw}
        score={system.score}
        scale={scale}
        fingers={sheet.fingers}
        names={sheet.names}
        muted={sheet.muted}
        staves={sheet.staves}
        timeBefore={system.timeBefore}
        next={system.next}
        labels={system.first === 0 ? systemNames.first : systemNames.later}
        fill={fill}
        stretchLastPast={stretchLastPast}
        gap={gap}
        spread={spread}
        labelRow={labels}
        marks={(layout) => sheetMarks(layout, system.first, { loop, washed, weak })}
        playhead={at && sheetPlayhead(performance, line, loop, at, own)}
      >
        {(layout) => (
          <SheetOverlay
            layout={layout}
            score={system.score}
            firstBar={system.first}
            labelSize={labelSize}
            row={labels}
            diagrams={diagrams}
            playingBar={at && performance.beatGroups[at.current]?.bar}
          />
        )}
      </ScoreView>
    </div>
  )
})
