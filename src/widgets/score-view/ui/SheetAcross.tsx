import { use, useMemo, useRef, type ReactNode } from 'react'
import { StickyClefMargin, ScorePaper, ScoreView } from '@piano/ui/music'
import { PANORAMA_STAFF_SPACE, PRINT_SCALE, SLOT_HOOK } from '@piano/ui/lib'
import { acrossOneSystem, BarNumbersShown, labelRow, labelScale } from '@piano/ui/score'
import { staffGapOf, staffScale } from '@/entities/piece'
import { usePlayedSheet, type PlayheadAt, type SheetMusic } from '../model/played-sheet'
import { sheetMarks } from '../model/sheet-marks'
import { sheetPlayhead } from '../model/sheet-playhead'
import { SheetOverlay } from './SheetOverlay'

export function SheetAcross({
  sheet: { title, layout },
  at,
}: {
  sheet: SheetMusic
  at: PlayheadAt
}) {
  const sheet = usePlayedSheet()
  const { score, performance, chordSymbols, loop, washed, weak } = sheet
  const line = useRef<HTMLDivElement>(null)
  const scale = PRINT_SCALE * staffScale(layout)
  const row = labelRow(chordSymbols && performance.chords.length > 0, scale)
  return (
    <ScorePaper form="panorama" title={title}>
      <div
        ref={line}
        {...SLOT_HOOK.on('sheet-system')}
        className="relative"
        style={{ paddingTop: row }}
      >
        <StickyClefMargin system={line} />
        <ScoreView
          score={score}
          scale={scale}
          fingers={sheet.fingers}
          names={sheet.names}
          muted={sheet.muted}
          staves={sheet.staves}
          labels={sheet.systemNames.first}
          selected={sheet.selected}
          gap={staffGapOf(layout, chordSymbols) * PANORAMA_STAFF_SPACE}
          labelRow={row}
          labelSize={labelScale(scale)}
          marks={(engraved) => sheetMarks(engraved, 0, { loop, washed, weak })}
          playhead={sheetPlayhead(
            performance,
            { first: 0, last: performance.bars.length - 1 },
            loop,
            at,
          )}
        >
          {(engraved) => (
            <NumbersAcross>
              <SheetOverlay
                layout={engraved}
                firstBar={0}
                labelSize={scale}
                playingBar={performance.beatGroups[at.current]?.bar}
              />
            </NumbersAcross>
          )}
        </ScoreView>
      </div>
    </ScorePaper>
  )
}

function NumbersAcross({ children }: { children: ReactNode }) {
  const { numbering, frame } = use(BarNumbersShown)
  const across = useMemo(
    () => ({ numbering: acrossOneSystem(numbering), frame }),
    [numbering, frame],
  )
  return <BarNumbersShown value={across}>{children}</BarNumbersShown>
}
