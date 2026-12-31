import { pageRoom, PRINT_SCALE } from '@piano/ui/lib'
import { ScoreView } from '@piano/ui/music'
import { useMemo } from 'react'
import { usePatternsRepository } from '@/entities/pattern'
import {
  arrangePiece,
  fullLayout,
  pageFormat,
  staffGapOf,
  staffScale,
  stretchLastPast,
  usePieceHeadings,
  useSaidHeader,
  useStaffNames,
  type ChartPiece,
  type PracticeChoice,
} from '@/entities/piece'
import { measureWidths, noteSpreads, systemLead } from '@piano/music/notation'
import { labelRow, labelScale, scoreHeight } from '@piano/ui/score'
import { scoreSystems } from '../model/score-systems'
import { useLaidOut } from './use-laid-out'
import { SheetLabels } from './SheetLabels'
import type { SheetViewChoice } from './PlayableScore'
import { diagramsShown } from '../model/chord-diagrams'
import { ScoreHead } from './ScoreHead'
import { SheetPages } from './SheetPages'
import { useSheetScore } from './use-sheet-score'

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
  const line = pageRoom(pageFormat(format)).width
  const scale = PRINT_SCALE * staffScale(format)
  const { barsPerSystem: perSystem, noteSpacing } = fullLayout(format)
  const spreads = useMemo(() => noteSpreads(score.measures, noteSpacing), [score, noteSpacing])
  const diagrams = diagramsShown(format, scale, { chordSymbols, staves: staves.length })
  const gap = staffGapOf(format, chordSymbols) + diagrams.gap
  const row = labelRow(chordSymbols && performance.chords.length > 0, scale, true, diagrams.inRow)
  const systems = useMemo(
    () =>
      scoreSystems(score, performance, {
        room: line / scale - systemLead(score),
        widths: measureWidths(score, scale, chordSymbols, labels, spreads, diagrams.leastChord),
        perSystem,
      }),
    [
      score,
      performance,
      line,
      scale,
      chordSymbols,
      labels,
      perSystem,
      spreads,
      diagrams.leastChord,
    ],
  )
  return (
    <SheetPages
      systems={systems}
      keyOf={(each) => String(each.first)}
      height={(each) => scoreHeight(each.score, staves, gap) * scale}
      row={row}
      scale={scale}
      braced={staves.length > 1}
      title={name}
      header={credits}
      layout={format}
      chordSymbols={chordSymbols}
      head={<ScoreHead title={name} movement credits={credits} place="page" />}
    >
      {(each) => (
        <div className="relative" style={{ paddingTop: row }}>
          <ScoreView
            score={each.score}
            scale={scale}
            gap={gap}
            staves={staves}
            timeBefore={each.timeBefore}
            next={each.next}
            labels={each.first === 0 ? systemNames.first : systemNames.later}
            fill={line}
            spread={spreads[each.first]}
            stretchLastPast={stretchLastPast(format)}
          >
            {(layout) => (
              <SheetLabels
                size={labelScale(scale, true)}
                layout={layout}
                performance={performance}
                headings={headings}
                positions={false}
                chordSymbols={chordSymbols}
                row={row}
                diagrams={diagrams.above}
                tempos={tempos}
                firstBar={each.first}
              />
            )}
          </ScoreView>
        </div>
      )}
    </SheetPages>
  )
}
