import { pageRoom, PRINT_SCALE } from '@piano/ui/lib'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import {
  fullLayout,
  pageFormat,
  staffGapOf,
  staffScale,
  stretchLastPast,
  type LayoutFormat,
  type SheetHeader,
} from '@/entities/piece'
import type { Performance } from '@piano/music/arrangement'
import { systemLead, measureWidths, noteSpreads, type NotationLayout } from '@piano/music/notation'
import { ScoreView } from '@piano/ui/music'
import { labelRow, labelScale, scoreHeight } from '@piano/ui/score'
import { scoreSystems } from '../model/score-systems'
import { SheetLabels } from './SheetLabels'
import type { SheetViewChoice } from './PlayableScore'
import { aroundChords } from '../model/around-chords'
import { ScoreHead } from './ScoreHead'
import type { PageFoot } from '../model/deal-pages'
import { SheetPages, type LaidSheets } from './SheetPages'
import { useSheetScore } from './use-sheet-score'

function Engraved({
  first,
  onEngraved,
}: {
  first: number
  onEngraved: (first: number) => () => void
}) {
  useEffect(() => onEngraved(first), [first, onEngraved])
  return null
}

export interface EngravedPagesProps {
  readonly performance: Performance
  readonly view: Omit<SheetViewChoice, 'layout'>
  readonly piano: boolean
  readonly staffNames: readonly (string | undefined)[]
  readonly layout: LayoutFormat | undefined
  readonly laidOut: NotationLayout | undefined
  readonly title: string
  readonly heads?: 'song' | 'movement'
  readonly credits: SheetHeader | undefined
  readonly headings: readonly string[]
  readonly firstPage?: number
  readonly above?: PageFoot | undefined
  readonly onLaid?: (laid: LaidSheets) => void
  readonly onReady?: () => void
}

export function EngravedPages({
  performance,
  view,
  piano,
  staffNames,
  layout: format,
  laidOut,
  title,
  heads = 'song',
  credits,
  headings,
  firstPage,
  above,
  onLaid,
  onReady,
}: EngravedPagesProps) {
  const { score, tempos, staves, labels, systemNames } = useSheetScore(
    performance,
    { lyrics: view.lyrics, piano, hidden: view.hidden },
    staffNames,
    undefined,
    laidOut,
  )
  const chordSymbols = view.chordSymbols && score.plain !== true
  const page = pageFormat(format)
  const line = pageRoom(page).width
  const scale = PRINT_SCALE * staffScale(format)
  const { barsPerSystem: perSystem, noteSpacing } = fullLayout(format)
  const spreads = useMemo(() => noteSpreads(score.measures, noteSpacing), [score, noteSpacing])
  const around = aroundChords(format, scale, { chordSymbols, staves: staves.length })
  const gap = staffGapOf(format, chordSymbols) + around.gap
  const row = labelRow(chordSymbols && performance.chords.length > 0, scale, true, around.inRow)
  const systems = useMemo(() => {
    const widths = measureWidths(score, scale, chordSymbols, labels, spreads, around.leastChord)
    return scoreSystems(score, performance, {
      room: line / scale - systemLead(score),
      widths,
      perSystem,
    })
  }, [score, performance, line, scale, chordSymbols, labels, perSystem, spreads, around.leastChord])
  const engraved = useRef(new Set<number>())
  const told = useRef(false)
  const onEngraved = useCallback(
    (first: number) => {
      const { current: drawn } = engraved
      drawn.add(first)
      const pagesDealt = requestAnimationFrame(() => {
        if (told.current || drawn.size < systems.length) return
        told.current = true
        onReady?.()
      })
      return () => {
        drawn.delete(first)
        cancelAnimationFrame(pagesDealt)
      }
    },
    [systems, onReady],
  )
  return (
    <SheetPages
      systems={systems}
      keyOf={(each) => String(each.first)}
      height={(each) => scoreHeight(each.score, staves, gap) * scale}
      row={row}
      scale={scale}
      braced={staves.length > 1}
      title={title}
      header={credits}
      layout={format}
      chordSymbols={chordSymbols}
      head={
        <ScoreHead title={title} movement={heads === 'movement'} credits={credits} place="page" />
      }
      firstPage={firstPage}
      above={above}
      onLaid={onLaid}
    >
      {(each) => (
        <div className="relative" style={{ paddingTop: row }}>
          <ScoreView
            draw={onReady ? 'now' : 'near'}
            score={each.score}
            scale={scale}
            gap={gap}
            spread={spreads[each.first]}
            fingers={view.fingers === true}
            names={view.names === true}
            staves={staves}
            timeBefore={each.timeBefore}
            next={each.next}
            labels={each.first === 0 ? systemNames.first : systemNames.later}
            fill={line}
            stretchLastPast={stretchLastPast(format)}
            labelRow={row}
          >
            {(layout) => (
              <>
                <SheetLabels
                  size={labelScale(scale, true)}
                  layout={layout}
                  performance={performance}
                  headings={headings}
                  positions={view.positions === true}
                  chordSymbols={chordSymbols}
                  row={row}
                  diagrams={around.diagrams}
                  tempos={tempos}
                  firstBar={each.first}
                />
                <Engraved first={each.first} onEngraved={onEngraved} />
              </>
            )}
          </ScoreView>
        </div>
      )}
    </SheetPages>
  )
}
