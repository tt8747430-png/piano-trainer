import { useRef, type ReactNode } from 'react'
import { StickyClefMargin, ScorePaper, ScoreView } from '@piano/ui/music'
import { PANORAMA_STAFF_SPACE, PRINT_SCALE, SLOT_HOOK } from '@piano/ui/lib'
import {
  acrossOneSystem,
  labelRow,
  labelScale,
  ScoreLookShown,
  useScoreLook,
} from '@piano/ui/score'
import { staffGapOf, staffScale } from '@/entities/piece'
import { aroundChords } from '../model/around-chords'
import { usePlayedSheet, type PlayheadAt, type SheetMusic } from '../model/played-sheet'
import { sheetMarks } from '../model/sheet-marks'
import { sheetPlayhead } from '../model/sheet-playhead'
import { SheetOverlay } from './SheetOverlay'

export function SheetAcross({
  sheet: { title, layout },
  at,
  after,
}: {
  sheet: SheetMusic
  at: PlayheadAt | undefined
  after?: ReactNode
}) {
  const sheet = usePlayedSheet()
  const { score, performance, chordSymbols, loop, washed, weak } = sheet
  const line = useRef<HTMLDivElement>(null)
  const scale = PRINT_SCALE * staffScale(layout)
  const around = aroundChords(layout, scale, {
    chordSymbols,
    staves: sheet.staves.length,
    onPages: false,
  })
  const row = labelRow(chordSymbols && performance.chords.length > 0, scale, false, around.inRow)
  return (
    <ScorePaper form="panorama" title={title}>
      <div className="flex w-max items-center gap-12">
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
            gap={(staffGapOf(layout, chordSymbols) + around.gap) * PANORAMA_STAFF_SPACE}
            labelRow={row}
            labelSize={labelScale(scale)}
            marks={(engraved) => sheetMarks(engraved, 0, { loop, washed, weak })}
            playhead={
              at &&
              sheetPlayhead(performance, { first: 0, last: performance.bars.length - 1 }, loop, at)
            }
          >
            {(engraved) => (
              <NumbersAcross>
                <SheetOverlay
                  layout={engraved}
                  firstBar={0}
                  labelSize={scale}
                  row={row}
                  playingBar={at && performance.beatGroups[at.current]?.bar}
                />
              </NumbersAcross>
            )}
          </ScoreView>
        </div>
        {after ? <div className="w-max shrink-0 print:hidden">{after}</div> : null}
      </div>
    </ScorePaper>
  )
}

function NumbersAcross({ children }: { children: ReactNode }) {
  const { numbering, frame } = useScoreLook().barNumbers
  return (
    <ScoreLookShown look={{ barNumbers: { numbering: acrossOneSystem(numbering), frame } }}>
      {children}
    </ScoreLookShown>
  )
}
