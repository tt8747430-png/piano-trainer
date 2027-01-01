import { LoopHandle } from './LoopHandle'
import type { SheetHeader } from '@/entities/piece'
import { gridBarsFit, useGridBars } from '@/entities/settings'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { writtenBarMarks, writtenBarOf, type BarRange, type PlayedBeat } from '@/features/playback'
import { BAR_HOOK, keepInSight, useElementSize, useScrollMotion } from '@piano/ui/lib'
import { barUnder } from '@/shared/lib'
import type { Performance } from '@piano/music/arrangement'
import { opensOnPickup, type Tick } from '@piano/music'
import { ChordChart } from './ChordChart'
import { loopedBars, playedOf } from '../model/beat-span'
import { inSight } from '../model/in-sight'
import { useFollow } from '../model/use-follow'
import { BackToPlayhead } from './BackToPlayhead'
import { ScoreHead } from './ScoreHead'

export function GridView({
  title,
  credits,
  performance,
  headings,
  beat,
  loop,
  playing,
  onBeat,
  onLoop,
  sectionName,
}: {
  title: string
  credits?: SheetHeader | undefined
  performance: Performance
  headings: readonly string[]
  beat: PlayedBeat
  loop: BarRange | null
  playing: boolean
  onBeat: (at: Tick) => void
  onLoop: (loop: BarRange) => void
  sectionName?: ((section: number) => ReactNode) | undefined
}) {
  const { t } = useTranslation('player')
  const bar = writtenBarOf(performance, beat.bar)
  const { bars: perRow, choices } = useGridBars()
  useEffect(() => () => gridBarsFit(null), [])
  const scroller = useRef<HTMLElement>(null)
  const kept = useRef<string | null>(null)
  const motion = useScrollMotion()
  const follow = useFollow(scroller, playing)
  const { following, returns } = follow
  useEffect(() => {
    const here = scroller.current?.querySelector('[aria-current="step"]')
    if (!here || !following) return
    return keepInSight(here, () => here.scrollIntoView({ block: 'nearest', behavior: motion }))
  }, [bar, perRow, following, motion])
  useEffect(() => {
    const box = scroller.current
    const here = box?.querySelector('[aria-current="step"]')
    const place = `${bar}:${returns}`
    if (!box || !here || !following || kept.current === place) return
    const opening = kept.current === null
    kept.current = place
    if (opening && inSight(here, box)) return
    here.scrollIntoView({ block: 'nearest', behavior: motion })
  }, [bar, motion, following, returns])
  return (
    <section
      ref={scroller}
      aria-label={t('views.grid')}
      className="@container -mx-3 flex h-full scroll-pb-(--float-room) flex-col gap-6 overflow-y-auto px-3 overscroll-contain *:shrink-0"
    >
      <ScoreHead place="lines" title={title} credits={credits} />
      <div className="relative mx-auto w-full @4xl:pe-6 @7xl:px-24">
        <ChordChart
          rowBars={perRow}
          rowChoices={choices.map((each) => each.bars)}
          onRowsFit={gridBarsFit}
          performance={performance}
          headings={headings}
          playing={bar}
          beat={beat.beat}
          looped={loopedBars(performance, loop)}
          onBar={(_, at) => onBeat(at)}
          sectionName={sectionName}
        />
        {loop ? (
          <GridLoopGrips performance={performance} loop={loop} perRow={perRow} onLoop={onLoop} />
        ) : null}
      </div>
      <div aria-hidden className="-mt-6 h-(--float-room) shrink-0" />
      <BackToPlayhead follow={follow} />
    </section>
  )
}

interface GripPlace {
  readonly left: number
  readonly top: number
  readonly height: number
}

function GridLoopGrips({
  performance,
  loop,
  perRow,
  onLoop,
}: {
  performance: Performance
  loop: BarRange
  perRow: number
  onLoop: (loop: BarRange) => void
}) {
  const frame = useRef<HTMLDivElement>(null)
  const { width, height } = useElementSize(frame)
  const first = writtenBarOf(performance, loop.first)
  const last = writtenBarOf(performance, loop.last)
  const lastWritten = performance.bars.reduce(
    (most, _, played) => Math.max(most, writtenBarOf(performance, played)),
    0,
  )
  const [places, setPlaces] = useState<{ start: GripPlace; end: GripPlace } | null>(null)
  useLayoutEffect(() => {
    setPlaces(gripPlaces(frame.current, first, last))
  }, [first, last, perRow, width, height])
  const bars = performance.bars.length
  const marks = writtenBarMarks(performance)
  return (
    <div ref={frame} className="pointer-events-none absolute inset-0 *:pointer-events-auto">
      {places ? (
        <>
          <LoopHandle
            end="start"
            bar={first}
            bars={marks}
            pickup={opensOnPickup(performance.bars, performance.meter)}
            min={0}
            max={last}
            barAt={barUnder}
            style={{ ...places.start }}
            onMove={(written) => {
              const played = playedOf(performance, written, loop.first, 0, loop.last)
              if (played !== null) onLoop({ first: played, last: loop.last })
            }}
          />
          <LoopHandle
            end="end"
            bar={last}
            bars={marks}
            pickup={opensOnPickup(performance.bars, performance.meter)}
            min={first}
            max={lastWritten}
            barAt={barUnder}
            style={{ ...places.end }}
            onMove={(written) => {
              const played = playedOf(performance, written, loop.last, loop.first, bars - 1)
              if (played !== null) onLoop({ first: loop.first, last: played })
            }}
          />
        </>
      ) : null}
    </div>
  )
}

function gripPlaces(
  frame: HTMLElement | null,
  first: number,
  last: number,
): { start: GripPlace; end: GripPlace } | null {
  const box = frame?.getBoundingClientRect()
  const chart = frame?.parentElement
  const at = (bar: number) => chart?.querySelector(BAR_HOOK.is(bar))?.getBoundingClientRect()
  const a = at(first)
  const b = at(last)
  return box && a && b
    ? {
        start: { left: a.left - box.left, top: a.top - box.top, height: a.height },
        end: { left: b.right - box.left, top: b.top - box.top, height: b.height },
      }
    : null
}
