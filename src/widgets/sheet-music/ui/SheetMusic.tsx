import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { BarRange } from '@/features/practice'
import type { Performance } from '@/shared/lib/arrangement'
import { useElementSize, useLatestCallback, type SheetLayout } from '@/shared/lib'
import type { Tick } from '@/shared/lib/music'
import { noteIds, type ScoreAnnotation, type StaffId } from '@/shared/lib/notation'
import type { PieceLayout, ScoreHeader } from '@/entities/piece'
import { SheetTitle, type VerdictMark } from '@/shared/ui'
import { labelRow, ScoreView, scoreHeight, type Picked, type ScoreLayout } from '@/shared/ui/score'
import { engravedHeight, FINGERS, fitScale, widestBar } from '../model/fit-scale'
import { groupOfTick } from '../model/group-of-tick'
import { keepsLoop } from '../model/keeps-loop'
import { verdictHeads } from '../model/verdict-heads'
import { SheetLines } from './SheetLines'
import { PedalMarks } from './PedalMarks'
import { CircledNotes, NoteVerdicts } from './NoteVerdicts'
import { SheetOverlay } from './SheetOverlay'
import { useSheetScore } from './use-sheet-score'

export interface SheetViewChoice {
  readonly layout: SheetLayout
  readonly chordNames: boolean
  readonly lyrics: boolean
  readonly hidden: readonly StaffId[]
}

const ACROSS: SheetViewChoice = {
  layout: 'panorama',
  chordNames: true,
  lyrics: true,
  hidden: [],
}

const NO_NAMES: readonly (string | undefined)[] = []

const CHANGE = { bar: 0.1, height: 0.02 } as const

interface Engraved {
  readonly bar?: number | undefined
  readonly height?: number | undefined
}

const steady = (was: number | undefined, next: number | undefined, change: number) =>
  next === undefined || (was !== undefined && Math.abs(next - was) <= was * change) ? was : next

function EngravedSize({
  layout,
  scale,
  staves,
  read,
  onEngraved,
}: {
  layout: ScoreLayout
  scale: number
  staves: readonly StaffId[]
  read: readonly StaffId[]
  onEngraved: (engraved: Engraved) => void
}) {
  const tell = useEffectEvent((engraving: ScoreLayout) =>
    onEngraved({
      bar: widestBar(engraving, scale),
      height: engravedHeight(engraving, staves, read, scale),
    }),
  )
  useEffect(() => tell(layout), [layout])
  return null
}

export function SheetMusic({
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
  view = ACROSS,
  title,
  credits,
  layout,
  piano = true,
  staffNames = NO_NAMES,
}: {
  view?: SheetViewChoice
  title: string
  credits?: ScoreHeader | undefined
  layout?: PieceLayout | undefined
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
}) {
  const { t } = useTranslation('music')
  const { score, tempos, staves, labels } = useSheetScore(
    performance,
    { lyrics: view.lyrics, piano, hidden: view.hidden },
    staffNames,
    annotations,
  )
  const chordNames = view.chordNames && score.plain !== true
  const scroller = useRef<HTMLDivElement>(null)
  const room = useElementSize(scroller)
  const [own, setOwn] = useState<Engraved>({})
  const onEngraved = useMemo(
    () => (next: Engraved) =>
      setOwn((was) => {
        const bar = steady(was.bar, next.bar, CHANGE.bar)
        const height = steady(was.height, next.height, CHANGE.height)
        return bar === was.bar && height === was.height ? was : { bar, height }
      }),
    [],
  )
  const read = staves.filter((staff) => staff !== muted)
  const reading = read.length > 0 ? read : staves
  const natural = own.height ?? scoreHeight(score, reading) + (fingers ? FINGERS : 0)
  const rowAt = (size: number) => labelRow(chordNames, size)
  const scale = fitScale(room, natural, own.bar, rowAt)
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
      <PedalMarks performance={performance} current={current} />
      {verdicts ? <NoteVerdicts score={score} verdicts={verdicts} /> : null}
      {annotations ? <CircledNotes score={score} marks={annotations} /> : null}
    </>
  )
  if (view.layout !== 'panorama')
    return (
      <>
        {pedalMarks}
        <SheetLines
          score={score}
          performance={performance}
          staves={staves}
          staffNames={labels}
          pages={view.layout === 'page'}
          title={title}
          credits={credits}
          layout={layout}
          headings={headings}
          current={current}
          clock={clock}
          loop={loop}
          washed={washed}
          fingers={fingers}
          names={names}
          positions={positions}
          chordNames={chordNames}
          tempos={tempos}
          muted={muted}
          onJump={jump}
          onPick={onPick}
          onLoopChange={loopChange}
          onChoose={onChoose}
          selected={selected}
          playheadShown={playheadShown}
          verdicts={heads}
        />
      </>
    )
  return (
    <section aria-label={t('sheet.label')} className="flex h-full flex-col">
      {pedalMarks}
      <SheetTitle title={title} place="across" />
      <div
        ref={scroller}
        className="relative -mx-gutter min-h-0 flex-1 overflow-x-auto overscroll-x-contain px-gutter scrollbar-none landscape-phone:mx-0 landscape-phone:px-0"
      >
        <div className="w-max" style={{ paddingTop: rowAt(scale) }}>
          <ScoreView
            score={score}
            scale={scale}
            fingers={fingers}
            names={names}
            muted={muted}
            staves={staves}
            labels={labels}
            selected={selected}
          >
            {(layout) => (
              <>
                <EngravedSize
                  layout={layout}
                  scale={scale}
                  staves={staves}
                  read={reading}
                  onEngraved={onEngraved}
                />
                <SheetOverlay
                  layout={layout}
                  labelSize={scale}
                  scroller={scroller}
                  performance={performance}
                  headings={headings}
                  positions={positions}
                  chordNames={chordNames}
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
                />
              </>
            )}
          </ScoreView>
        </div>
      </div>
    </section>
  )
}
