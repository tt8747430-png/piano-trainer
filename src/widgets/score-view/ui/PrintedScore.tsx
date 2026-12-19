import { useCallback, useEffect, useMemo, useRef } from 'react'
import type { Performance } from '@/shared/lib/arrangement'
import { PAGE, PRINT_SCALE } from '@/shared/lib'
import { lineLead, measureWidths } from '@/shared/lib/notation'
import { labelRow, ScoreView, scoreHeight } from '@/shared/ui/score'
import { scoreLines } from '../model/score-lines'
import { SheetLabels } from './SheetLabels'
import type { SheetViewChoice } from './SheetMusic'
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
  title,
  headings,
  fingers,
  names,
  positions,
  onReady,
}: {
  performance: Performance
  view: Omit<SheetViewChoice, 'layout'>
  piano: boolean
  staffNames: readonly (string | undefined)[]
  title: string
  headings: readonly string[]
  fingers: boolean
  names: boolean
  positions: boolean
  onReady: () => void
}) {
  const { score, tempos, staves, labels } = useSheetScore(
    performance,
    { lyrics: view.lyrics, piano, hidden: view.hidden },
    staffNames,
  )
  const chordSymbols = view.chordSymbols && score.plain !== true
  const row = labelRow(chordSymbols)
  const lines = useMemo(() => {
    const widths = measureWidths(score, PRINT_SCALE, chordSymbols, labels)
    return scoreLines(score, performance, {
      room: PAGE_LINE / PRINT_SCALE - lineLead(score),
      widths,
    })
  }, [score, performance, chordSymbols, labels])
  const engraved = useRef(new Set<number>())
  const told = useRef(false)
  const onEngraved = useCallback(
    (first: number) => {
      engraved.current.add(first)
      if (told.current || engraved.current.size < lines.length) return
      told.current = true
      onReady()
    },
    [lines, onReady],
  )
  return (
    <div data-slot="printed-score" className="flex flex-col">
      <SheetPages
        lines={lines}
        height={(each) => row + scoreHeight(each.score, staves) * PRINT_SCALE}
        title={title}
        line={(each) => (
          <div className="relative" style={{ paddingTop: row }}>
            <ScoreView
              score={each.score}
              scale={PRINT_SCALE}
              fingers={fingers}
              names={names}
              staves={staves}
              timeBefore={each.timeBefore}
              next={each.next}
              labels={each.first === 0 ? labels : undefined}
              fill={PAGE_LINE}
            >
              {(layout) => (
                <>
                  <SheetLabels
                    layout={layout}
                    performance={performance}
                    headings={headings}
                    positions={positions}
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
