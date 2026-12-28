import { LoopHandle } from '@piano/ui/music'
import type { BarRange } from '@/features/playback'
import type { BarMarks } from '@piano/music'
import { barsBand, loopEnds, ScoreMark, type ScoreLayout } from '@piano/ui/score'
import { barUnderPoint } from '../model/bar-under'

export function LoopBand({
  layout,
  loop,
  onChange,
  firstBar = 0,
  lastPieceBar,
  bars,
  pickup,
}: {
  layout: ScoreLayout
  loop: BarRange
  onChange: (loop: BarRange) => void
  firstBar?: number
  lastPieceBar: number
  bars: readonly BarMarks[]
  pickup: boolean
}) {
  const lastBar = firstBar + layout.measures.length - 1
  if (loop.last < firstBar || loop.first > lastBar) return null
  const from = Math.max(loop.first, firstBar)
  const to = Math.min(loop.last, lastBar)
  const box = barsBand(layout, from - firstBar, to - firstBar, {
    top: layout.staffTop,
    bottom: layout.staffBottom,
  })
  const ends = loopEnds(layout, from - firstBar, to - firstBar)
  return (
    <>
      <ScoreMark slot="loop" kind="loop" box={box} />
      {from === loop.first ? (
        <LoopHandle
          end="start"
          bar={loop.first}
          bars={bars}
          pickup={pickup}
          min={0}
          max={loop.last}
          barAt={barUnderPoint}
          style={{ left: ends.start, top: box.top, height: box.height }}
          onMove={(bar) => onChange({ first: bar, last: loop.last })}
        />
      ) : null}
      {to === loop.last ? (
        <LoopHandle
          end="end"
          bar={loop.last}
          bars={bars}
          pickup={pickup}
          min={loop.first}
          max={lastPieceBar}
          barAt={barUnderPoint}
          style={{ left: ends.end, top: box.top, height: box.height }}
          onMove={(bar) => onChange({ first: loop.first, last: bar })}
        />
      ) : null}
    </>
  )
}
