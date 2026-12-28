import { PAGE, PRINT_SCALE } from '@piano/ui/lib'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import type { SheetHeader } from '@/entities/piece'
import type { Performance } from '@piano/music/arrangement'
import { systemLead, measureWidths, type NotationLayout } from '@piano/music/notation'
import { ScoreView } from '@piano/ui/music'
import { labelRow, scoreHeight } from '@piano/ui/score'
import { scoreSystems } from '../model/score-systems'
import { SheetLabels } from './SheetLabels'
import type { SheetViewChoice } from './PlayableScore'
import { SheetPages } from './SheetPages'
import { useSheetScore } from './use-sheet-score'

const PAGE_LINE = PAGE.width - 2 * PAGE.margin

function Engraved({ first, onEngraved }: { first: number; onEngraved: (first: number) => void }) {
  useEffect(() => onEngraved(first), [first, onEngraved])
  return null
}

export function PrintedScore({
  performance,
  view,
  piano,
  staffNames,
  laidOut,
  title,
  credits,
  headings,
  onReady,
}: {
  performance: Performance
  view: Omit<SheetViewChoice, 'layout'>
  piano: boolean
  staffNames: readonly (string | undefined)[]
  laidOut: NotationLayout | undefined
  title: string
  credits: SheetHeader | undefined
  headings: readonly string[]
  onReady: () => void
}) {
  const { score, tempos, staves, labels, systemNames } = useSheetScore(
    performance,
    { lyrics: view.lyrics, piano, hidden: view.hidden },
    staffNames,
    undefined,
    laidOut,
  )
  const chordSymbols = view.chordSymbols && score.plain !== true
  const row = labelRow(chordSymbols && performance.chords.length > 0)
  const systems = useMemo(() => {
    const widths = measureWidths(score, PRINT_SCALE, chordSymbols, labels)
    return scoreSystems(score, performance, {
      room: PAGE_LINE / PRINT_SCALE - systemLead(score),
      widths,
    })
  }, [score, performance, chordSymbols, labels])
  const engraved = useRef(new Set<number>())
  const told = useRef(false)
  const onEngraved = useCallback(
    (first: number) => {
      engraved.current.add(first)
      if (told.current || engraved.current.size < systems.length) return
      told.current = true
      onReady()
    },
    [systems, onReady],
  )
  return (
    <div data-slot="printed-score" className="flex flex-col">
      <SheetPages
        systems={systems}
        height={(each) => row + scoreHeight(each.score, staves) * PRINT_SCALE}
        title={title}
        credits={credits}
        system={(each) => (
          <div className="relative" style={{ paddingTop: row }}>
            <ScoreView
              draw="now"
              score={each.score}
              scale={PRINT_SCALE}
              fingers={view.fingers === true}
              names={view.names === true}
              staves={staves}
              timeBefore={each.timeBefore}
              next={each.next}
              labels={each.first === 0 ? systemNames.first : systemNames.later}
              fill={PAGE_LINE}
              labelRow={row}
            >
              {(layout) => (
                <>
                  <SheetLabels
                    layout={layout}
                    performance={performance}
                    headings={headings}
                    positions={view.positions === true}
                    chordSymbols={chordSymbols}
                    tempos={tempos}
                    firstBar={each.first}
                  />
                  <Engraved first={each.first} onEngraved={onEngraved} />
                </>
              )}
            </ScoreView>
          </div>
        )}
      />
    </div>
  )
}
