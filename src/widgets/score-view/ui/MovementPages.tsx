import { PAGE, PRINT_SCALE } from '@piano/ui/lib'
import { LazyScoreView } from '@piano/ui/music'
import { useMemo } from 'react'
import { usePatternsRepository } from '@/entities/pattern'
import {
  arrangePiece,
  staffScale,
  usePieceHeadings,
  useSaidHeader,
  useStaffNames,
  type ChartPiece,
  type PracticeChoice,
} from '@/entities/piece'
import { measureWidths, systemLead } from '@piano/music/notation'
import { labelRow, scoreHeight } from '@piano/ui/score'
import { scoreSystems } from '../model/score-systems'
import { systemGap } from '../model/system-gap'
import { useLaidOut } from './use-laid-out'
import { SheetLabels } from './SheetLabels'
import type { SheetViewChoice } from './PlayableScore'
import { SheetPages } from './SheetPages'
import { useSheetScore } from './use-sheet-score'

const PAGE_LINE = PAGE.width - 2 * PAGE.margin

export function MovementPages({
  piece,
  choice,
  name,
  view,
}: {
  piece: ChartPiece
  choice: PracticeChoice
  name: string
  view: Omit<SheetViewChoice, 'layout'>
}) {
  const patterns = usePatternsRepository()
  const headings = usePieceHeadings(piece)
  const credits = useSaidHeader(piece.header)
  const staffNames = useStaffNames(piece.staves ?? [])
  const { format, laidOut } = useLaidOut(piece, 'score')
  const performance = useMemo(
    () => arrangePiece(piece, choice, patterns),
    [piece, choice, patterns],
  )
  const { score, tempos, staves, labels, systemNames } = useSheetScore(
    performance,
    { lyrics: view.lyrics, piano: !piece.leadSheet, hidden: view.hidden },
    staffNames,
    undefined,
    laidOut,
  )
  const chordSymbols = view.chordSymbols && score.plain !== true
  const scale = PRINT_SCALE * staffScale(format)
  const row = labelRow(chordSymbols && performance.chords.length > 0)
  const systems = useMemo(
    () =>
      scoreSystems(score, performance, {
        room: PAGE_LINE / scale - systemLead(score),
        widths: measureWidths(score, scale, chordSymbols, labels),
      }),
    [score, performance, scale, chordSymbols, labels],
  )
  return (
    <SheetPages
      systems={systems}
      height={(each) => row + scoreHeight(each.score, staves) * scale}
      title={{ movement: name }}
      credits={credits}
      pages={format?.pages}
      between={systemGap(format)}
      styles={[format?.styles]}
      system={(each) => (
        <div className="relative" style={{ paddingTop: row }}>
          <LazyScoreView
            score={each.score}
            scale={scale}
            staves={staves}
            timeBefore={each.timeBefore}
            next={each.next}
            labels={each.first === 0 ? systemNames.first : systemNames.later}
            fill={PAGE_LINE}
          >
            {(layout) => (
              <SheetLabels
                layout={layout}
                performance={performance}
                headings={headings}
                positions={false}
                chordSymbols={chordSymbols}
                tempos={tempos}
                firstBar={each.first}
              />
            )}
          </LazyScoreView>
        </div>
      )}
    />
  )
}
