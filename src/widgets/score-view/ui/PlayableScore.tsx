import type { PinchedSize, VerdictMark } from '@piano/ui/music'
import { useMemo, useRef, type ReactNode } from 'react'
import type { BarRange } from '@/features/playback'
import { useLatestCallback, type SheetLayout } from '@piano/ui/lib'
import type { Tick } from '@piano/music'
import { noteIds, type ScoreAnnotation, type StaffId } from '@piano/music/notation'
import { ScoreLookShown, type Picked } from '@piano/ui/score'
import { groupOfTick } from '../model/group-of-tick'
import {
  PlayedSheetGiven,
  type PlayedAt,
  type PlayedSheet,
  type PlayheadAt,
  type SheetMusic,
} from '../model/played-sheet'
import { printsChords } from '../model/sheet-measures'
import { verdictHeads } from '../model/verdict-heads'
import { NoteVerdicts } from './NoteVerdicts'
import { PedalMarks } from './PedalMarks'
import { SheetAcross } from './SheetAcross'
import { SheetSystems } from './SheetSystems'
import { useSheetScore } from './use-sheet-score'

function keepsLoop(loop: BarRange, bar: number | undefined): boolean {
  return bar !== undefined && bar >= loop.first && bar <= loop.last
}

export interface SheetViewChoice {
  readonly layout: SheetLayout
  readonly noteSize?: PinchedSize | undefined
  readonly chordSymbols: boolean
  readonly lyrics: boolean
  readonly hidden: readonly StaffId[]
  readonly fingers?: boolean
  readonly names?: boolean
  readonly positions?: boolean
}

const ACROSS: SheetViewChoice = {
  layout: 'panorama',
  chordSymbols: true,
  lyrics: true,
  hidden: [],
}

const NO_CHANGE = () => undefined
const NO_NAMES: readonly (string | undefined)[] = []
const NO_HEADINGS: readonly string[] = []
const NOT_PLAYED: PlayedAt = { current: 0, playing: false }

export function PlayableScore({
  sheet,
  view = ACROSS,
  at,
  onJump = NO_CHANGE,
  loop = null,
  onLoopChange,
  washed,
  covered,
  coveredFrom,
  weak,
  muted,
  verdicts,
  annotations,
  onStaff,
  systems,
  after,
}: {
  sheet: SheetMusic
  view?: SheetViewChoice
  at?: PlayedAt | undefined
  onJump?: (beatGroup: number) => void
  loop?: BarRange | null
  onLoopChange?: (loop: BarRange | null) => void
  washed?: readonly number[] | undefined
  covered?: ReadonlySet<number> | undefined
  coveredFrom?: Tick | undefined
  weak?: readonly BarRange[] | undefined
  muted?: StaffId | undefined
  verdicts?: ReadonlyMap<string, VerdictMark> | undefined
  annotations?: readonly ScoreAnnotation[] | undefined
  onStaff?: ((staff: StaffId) => void) | undefined
  systems?: number | undefined
  after?: ReactNode
}) {
  const { performance, headings = NO_HEADINGS } = sheet
  const { score, tempos, staves, labels, systemNames } = useSheetScore(
    performance,
    { lyrics: view.lyrics, piano: sheet.piano ?? true, hidden: view.hidden },
    sheet.staffNames ?? NO_NAMES,
    annotations,
    sheet.laidOut,
  )
  const { current, playing, ahead, clock, recording } = at ?? NOT_PLAYED
  const shown = at !== undefined && (at.shown === true || playing || current > 0)
  const played = useMemo(
    (): PlayheadAt => ({ current, playing, ahead, clock, shown, recording }),
    [current, playing, ahead, clock, shown, recording],
  )
  const anchor = useRef<number | null>(null)
  const choose = useLatestCallback((bar: number, extend: boolean) => {
    if (!extend) anchor.current = bar
    if (!extend && loop?.first === bar && loop.last === bar) {
      onLoopChange?.(null)
      return
    }
    const from = extend
      ? (anchor.current ?? loop?.first ?? performance.beatGroups[current]?.bar ?? bar)
      : bar
    onLoopChange?.({ first: Math.min(from, bar), last: Math.max(from, bar) })
  })
  const pick = useLatestCallback((next: Picked) => {
    const group = groupOfTick(performance, next.tick)
    if (group === null) return
    anchor.current = null
    if (loop && !keepsLoop(loop, performance.beatGroups[group]?.bar)) onLoopChange?.(null)
    onJump(group)
    onStaff?.(next.staff)
  })
  const jump = useLatestCallback(onJump)
  const changeLoop = useLatestCallback((next: BarRange | null) => onLoopChange?.(next))
  const loops = onLoopChange !== undefined
  const heads = useMemo(
    () => (verdicts ? verdictHeads(noteIds(score), verdicts) : undefined),
    [score, verdicts],
  )
  const chordSymbols = view.chordSymbols && printsChords(score, sheet.laidOut)
  const { fingers = false, names = false, positions = false } = view
  const given = useMemo(
    (): PlayedSheet => ({
      score,
      performance,
      staves,
      labels,
      systemNames,
      tempos,
      headings,
      chordSymbols,
      fingers,
      names,
      positions,
      muted,
      verdicts: heads,
      annotations,
      loop,
      washed,
      covered,
      coveredFrom,
      weak,
      onJump: jump,
      onPick: pick,
      onLoopChange: changeLoop,
      onSectionLoop: loops ? changeLoop : undefined,
      onChoose: choose,
    }),
    [
      score,
      performance,
      staves,
      labels,
      systemNames,
      tempos,
      headings,
      chordSymbols,
      fingers,
      names,
      positions,
      muted,
      heads,
      annotations,
      loop,
      washed,
      covered,
      coveredFrom,
      weak,
      jump,
      pick,
      changeLoop,
      loops,
      choose,
    ],
  )
  return (
    <ScoreLookShown look={score.answersHidden ? { answers: 'hidden' } : {}}>
      {at ? <PedalMarks performance={performance} current={current} /> : null}
      {verdicts ? <NoteVerdicts score={score} verdicts={verdicts} /> : null}
      <PlayedSheetGiven value={given}>
        {view.layout === 'panorama' ? (
          <SheetAcross sheet={sheet} at={at && played} after={after} />
        ) : (
          <SheetSystems
            sheet={sheet}
            view={view.layout}
            at={at && played}
            systems={systems}
            noteSize={view.noteSize}
            after={after}
          />
        )}
      </PlayedSheetGiven>
    </ScoreLookShown>
  )
}
