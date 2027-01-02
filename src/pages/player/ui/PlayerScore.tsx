import { useMemo, type ReactNode } from 'react'
import { ownChoice, useStaffNames, type LayoutRef } from '@/entities/piece'
import { selectScoreView, useSettings } from '@/entities/settings'
import type { BarRange } from '@/features/playback'
import { useNoteSize } from '@/features/preferences'
import type { PracticePlayer } from '@/widgets/player'
import { useSheetLayout } from '@/widgets/player-setup'
import {
  PlayableScore,
  ScoreLayouts,
  ScoreLayoutShown,
  SongChartView,
  SongPrint,
  usePlayedMovements,
  type SheetViewChoice,
} from '@/widgets/score-view'
import type { ScoreAnnotation, StaffId } from '@piano/music/notation'
import type { PrintedSong } from '../model/printed-song'
import { useShownMusic } from '../model/use-shown-music'

export interface MarkedScore {
  readonly annotations: readonly ScoreAnnotation[]
  readonly annotating: boolean
  readonly onStaff: (staff: StaffId) => void
  readonly changedBars: readonly number[] | undefined
  readonly weak: readonly BarRange[]
}

function useSheetView({ hidden, fingers, names, positions }: PracticePlayer) {
  const scoreView = useSettings(selectScoreView)
  const { layout } = useSheetLayout()
  const noteSize = useNoteSize()
  return useMemo(
    () => ({ ...scoreView, layout, noteSize, hidden, fingers, names, positions }),
    [scoreView, layout, noteSize, hidden, fingers, names, positions],
  )
}

export function PlayerScore({
  song: { title, performance, headings, staves, piano, score },
  player,
  covered,
  recording,
  marked: { annotations, annotating, onStaff, changedBars, weak },
  after,
}: {
  song: PrintedSong
  player: PracticePlayer
  covered: ReadonlySet<number> | undefined
  recording: boolean
  marked: MarkedScore
  after: ((view: SheetViewChoice, layout: LayoutRef) => ReactNode) | undefined
}) {
  const { practice } = player
  const { playing, beatGroup } = practice.state
  const view = useSheetView(player)
  const { shown } = useShownMusic(performance)
  const staffNames = useStaffNames(staves)
  const washed = useMemo(
    () =>
      changedBars &&
      player.performance.bars.flatMap((bar, index) =>
        changedBars.includes(bar.written ?? index) ? [index] : [],
      ),
    [changedBars, player.performance],
  )
  if (shown !== 'sheet')
    return (
      <SongChartView
        view={shown}
        title={title}
        credits={score?.credits}
        performance={performance}
        headings={headings}
        beatGroup={beatGroup}
        clock={practice.clock}
        played={practice.played}
        playing={playing}
        onJump={practice.jumpToBeatGroup}
        loop={player.loop}
        onLoopChange={player.setLoop}
        onSectionLoop={player.setLoop}
        look={view}
      />
    )
  return (
    <ScoreLayouts
      layouts={score?.layouts}
      format={score?.format}
      sheet={(format, laidOut, layout) => (
        <ScoreLayoutShown layout={format} notation={score?.notation} styles={score?.styles}>
          <PlayableScore
            view={view}
            sheet={{
              title,
              credits: score?.credits,
              layout: format,
              laidOut,
              piano,
              staffNames,
              performance: player.performance,
              headings,
            }}
            at={{
              current: beatGroup,
              ahead: practice.ahead,
              clock: practice.clock,
              playing,
              shown: annotating,
              recording,
            }}
            after={after?.(view, layout)}
            loop={player.loop}
            washed={washed}
            covered={covered}
            weak={playing ? undefined : weak}
            muted={player.muted}
            onJump={practice.jumpToBeatGroup}
            onLoopChange={player.setLoop}
            annotations={view.annotations || annotating ? annotations : undefined}
            onStaff={onStaff}
            verdicts={player.verdicts}
          />
        </ScoreLayoutShown>
      )}
    />
  )
}

export function PlayerPrint({
  song: { title, performance, headings, staves, piano, score },
  player,
  onDone,
}: {
  song: PrintedSong
  player: PracticePlayer
  onDone: () => void
}) {
  const view = useSheetView(player)
  const { shown } = useShownMusic(performance)
  const staffNames = useStaffNames(staves)
  const printed = score?.layouts.main ?? 'score'
  const list = usePlayedMovements(score?.piece, performance, printed, score?.choiceOf ?? ownChoice)
  return (
    <ScoreLayouts
      layouts={score && { ...score.layouts, beside: undefined, tabs: undefined }}
      format={score?.format}
      sheet={(format, laidOut) => (
        <ScoreLayoutShown layout={format} notation={score?.notation} styles={score?.styles}>
          <SongPrint
            view={shown}
            title={title}
            credits={score?.credits}
            performance={performance}
            headings={headings}
            tempo={player.tempo}
            sheet={{
              view,
              piano,
              staffNames,
              layout: format,
              laidOut,
              movements: { layout: printed, list },
            }}
            onDone={onDone}
          />
        </ScoreLayoutShown>
      )}
    />
  )
}
