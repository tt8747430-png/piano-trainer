import type { BarRange } from '@/features/practice'
import { LoopGrip } from '@/shared/ui'
import { barsBand, loopEnds, ScoreMark, type ScoreLayout } from '@/shared/ui/score'
import { barUnderPoint } from '../model/line-under'

export function LoopBand({
  layout,
  loop,
  onChange,
  firstBar = 0,
  lastPieceBar,
  pickup,
}: {
  layout: ScoreLayout
  loop: BarRange
  onChange: (loop: BarRange) => void
  firstBar?: number
  lastPieceBar: number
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
        <LoopGrip
          end="start"
          bar={loop.first}
          pickup={pickup}
          min={0}
          max={loop.last}
          barAt={barUnderPoint}
          style={{ left: ends.start, top: box.top, height: box.height }}
          onMove={(bar) => onChange({ first: bar, last: loop.last })}
        />
      ) : null}
      {to === loop.last ? (
        <LoopGrip
          end="end"
          bar={loop.last}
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
