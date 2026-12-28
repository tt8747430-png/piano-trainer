import {
  StickyClefMargin,
  PageCanvas,
  HiddenTitle,
  ScorePaper,
  type VerdictMark,
} from '@piano/ui/music'
import { use, useMemo, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { BarRange } from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'
import {
  SLOT_HOOK,
  PANORAMA_STAFF_SPACE,
  PRINT_SCALE,
  useLatestCallback,
  type SheetLayout,
} from '@piano/ui/lib'
import type { Tick } from '@piano/music'
import {
  noteIds,
  type NotationLayout,
  type Score,
  type ScoreAnnotation,
  type StaffId,
} from '@piano/music/notation'
import { staffScale, type LayoutFormat, type SheetHeader, staffGapOf } from '@/entities/piece'
import {
  acrossOneSystem,
  AnswersHidden,
  BarNumbersShown,
  labelRow,
  labelScale,
  ScoreView,
  type Picked,
} from '@piano/ui/score'
import { groupOfTick } from '../model/group-of-tick'
import { keepsLoop } from '../model/keeps-loop'
import { verdictHeads } from '../model/verdict-heads'
import { SheetSystems } from './SheetSystems'
import { PedalMarks } from './PedalMarks'
import { NoteVerdicts } from './NoteVerdicts'
import { SheetOverlay } from './SheetOverlay'
import { useSheetScore } from './use-sheet-score'

export interface SheetViewChoice {
  readonly layout: SheetLayout
  readonly chordSymbols: boolean
  readonly lyrics: boolean
  readonly hidden: readonly StaffId[]
}

const ACROSS: SheetViewChoice = {
  layout: 'panorama',
  chordSymbols: true,
  lyrics: true,
  hidden: [],
}

const NO_NAMES: readonly (string | undefined)[] = []

export function PlayableScore({
  performance,
  headings,
  current,
  clock,
  cursor = true,
  loop,
  washed,
  playing = false,
  fingers,
  names,
  positions,
  muted,
  onJump,
  onLoopChange,
  verdicts,
  annotations,
  onStaff,
  view = ACROSS,
  title,
  credits,
  layout,
  piano = true,
  staffNames = NO_NAMES,
  laidOut,
  after,
}: {
  after?: ReactNode
  laidOut?: NotationLayout | undefined
  view?: SheetViewChoice
  title: string
  credits?: SheetHeader | undefined
  layout?: LayoutFormat | undefined
  piano?: boolean
  staffNames?: readonly (string | undefined)[]
  performance: Performance
  headings: readonly string[]
  current: number
  clock?: (() => Tick | null) | null | undefined
  cursor?: boolean
  loop: BarRange | null
  washed?: readonly number[] | undefined
  playing?: boolean
  fingers: boolean
  names: boolean
  positions: boolean
  muted: StaffId | undefined
  onJump: (beatGroup: number) => void
  onLoopChange: (loop: BarRange | null) => void
  verdicts?: ReadonlyMap<string, VerdictMark> | undefined
  annotations?: readonly ScoreAnnotation[] | undefined
  onStaff?: ((staff: StaffId) => void) | undefined
}) {
  const { t } = useTranslation('music')
  const { score, tempos, staves, labels, systemNames } = useSheetScore(
    performance,
    { lyrics: view.lyrics, piano, hidden: view.hidden },
    staffNames,
    annotations,
    laidOut,
  )
  const chordSymbols = view.chordSymbols && score.plain !== true
  const line = useRef<HTMLDivElement>(null)
  const rowAt = (size: number) => labelRow(chordSymbols && performance.chords.length > 0, size)
  const scale = PRINT_SCALE * staffScale(layout)
  const gap = staffGapOf(layout, chordSymbols) * PANORAMA_STAFF_SPACE
  const anchor = useRef<number | null>(null)
  const group = performance.beatGroups[current]
  const onChoose = useLatestCallback((at: number, extend: boolean) => {
    if (!extend) anchor.current = at
    const from = extend ? (anchor.current ?? loop?.first ?? group?.bar ?? at) : at
    onLoopChange({ first: Math.min(from, at), last: Math.max(from, at) })
  })
  const [picked, setPicked] = useState<{ readonly picked: Picked; readonly group: number } | null>(
    null,
  )
  const onPick = useLatestCallback((next: Picked) => {
    const at = groupOfTick(performance, next.tick)
    if (at === null) return
    anchor.current = null
    if (loop && !keepsLoop(loop, performance.beatGroups[at]?.bar)) onLoopChange(null)
    onJump(at)
    setPicked({ picked: next, group: at })
    onStaff?.(next.staff)
  })
  const jump = useLatestCallback(onJump)
  const loopChange = useLatestCallback(onLoopChange)
  const here = picked?.group === current ? picked.picked : null
  const selected = useMemo(() => {
    const first = loop ? performance.bars[loop.first] : undefined
    if (loop && first)
      return {
        from: first.startTick,
        to: performance.bars[loop.last + 1]?.startTick ?? performance.totalTicks,
      }
    return here
      ? { staff: here.staff, from: here.tick, to: here.tick + 1, midi: here.midi }
      : undefined
  }, [loop, performance, here])
  const playheadShown = cursor && (playing || current > 0)
  const heads = useMemo(
    () => (verdicts ? verdictHeads(noteIds(score), verdicts) : undefined),
    [score, verdicts],
  )
  const pedalMarks = (
    <>
      {cursor ? <PedalMarks performance={performance} current={current} /> : null}
      {verdicts ? <NoteVerdicts score={score} verdicts={verdicts} /> : null}
    </>
  )
  if (view.layout !== 'panorama')
    return (
      <BlanksOf score={score}>
        {pedalMarks}
        <SheetSystems
          score={score}
          performance={performance}
          staves={staves}
          staffNames={labels}
          systemNames={systemNames}
          view={view.layout}
          title={title}
          credits={credits}
          layout={layout}
          headings={headings}
          current={current}
          clock={clock}
          playing={playing}
          loop={loop}
          washed={washed}
          fingers={fingers}
          names={names}
          positions={positions}
          chordSymbols={chordSymbols}
          tempos={tempos}
          muted={muted}
          onJump={jump}
          onPick={onPick}
          onLoopChange={loopChange}
          onChoose={onChoose}
          selected={selected}
          playheadShown={playheadShown}
          verdicts={heads}
          annotations={annotations}
          after={after}
        />
      </BlanksOf>
    )
  return (
    <BlanksOf score={score}>
      <section aria-label={t('sheet.label')} className="h-full">
        {title ? <HiddenTitle title={title} /> : null}
        {pedalMarks}
        <PageCanvas>
          <ScorePaper
            number={1}
            label={t('sheet.page', { n: 1, of: 1 })}
            filled={false}
            form="panorama"
            gap={0}
            blocks={[
              {
                key: 'across',
                content: (
                  <div
                    ref={line}
                    {...SLOT_HOOK.on('sheet-system')}
                    className="relative"
                    style={{ paddingTop: rowAt(scale) }}
                  >
                    <StickyClefMargin system={line} />
                    <ScoreView
                      score={score}
                      scale={scale}
                      fingers={fingers}
                      names={names}
                      muted={muted}
                      staves={staves}
                      labels={systemNames.first}
                      selected={selected}
                      gap={gap}
                      labelRow={rowAt(scale)}
                      labelSize={labelScale(scale)}
                    >
                      {(layout) => (
                        <NumbersAcross>
                          <SheetOverlay
                            layout={layout}
                            labelSize={scale}
                            performance={performance}
                            headings={headings}
                            positions={positions}
                            chordSymbols={chordSymbols}
                            tempos={tempos}
                            current={current}
                            clock={clock}
                            loop={loop}
                            washed={washed}
                            playheadShown={playheadShown}
                            onJump={onJump}
                            onPick={onPick}
                            onLoopChange={onLoopChange}
                            onChoose={onChoose}
                            verdicts={heads}
                            annotations={annotations}
                          />
                        </NumbersAcross>
                      )}
                    </ScoreView>
                  </div>
                ),
              },
            ]}
          />
        </PageCanvas>
      </section>
    </BlanksOf>
  )
}

function BlanksOf({ score, children }: { score: Score; children: ReactNode }) {
  const outer = use(AnswersHidden)
  return <AnswersHidden value={outer || score.answersHidden === true}>{children}</AnswersHidden>
}

function NumbersAcross({ children }: { children: ReactNode }) {
  const { numbering, frame } = use(BarNumbersShown)
  const across = useMemo(
    () => ({ numbering: acrossOneSystem(numbering), frame }),
    [numbering, frame],
  )
  return <BarNumbersShown value={across}>{children}</BarNumbersShown>
}
