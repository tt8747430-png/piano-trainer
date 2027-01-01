import { usePositionName } from '@piano/ui/music'
import { useMemo } from 'react'
import { nearestInBar } from '@/features/edit-score'
import { useBarName } from '@/shared/i18n'
import type { Performance } from '@piano/music/arrangement'
import { opensOnPickup, printedSymbol, shownBarNumber } from '@piano/music'
import { pickAt, useSheetChoice, type Picked, type ScoreLayout } from '@piano/ui/score'
import { chordPositions } from '../model/chord-positions'

export function BarTargets({
  layout,
  performance,
  positions,
  current,
  onJump,
  onPick,
  onChoose,
  firstBar = 0,
}: {
  firstBar?: number
  layout: ScoreLayout
  performance: Performance
  positions: boolean
  current: number | undefined
  onJump: (beatGroup: number) => void
  onPick: (picked: Picked) => void
  onChoose: (bar: number, extend: boolean) => void
}) {
  const barName = useBarName()
  const positionName = usePositionName()
  const choice = useSheetChoice({
    at: (bar, point, extend) => {
      if (extend) {
        onChoose(bar, true)
        return
      }
      const measure = layout.measures[bar - firstBar]
      const picked =
        point &&
        (pickAt(layout, point.x, point.y) ??
          (measure ? nearestInBar(layout, measure, point.x, point.y) : null))
      if (picked) {
        onPick(picked)
        return
      }
      const first = performance.beatGroups.findIndex((group) => group.bar === bar)
      if (first >= 0) onJump(first)
    },
    reach: (bar) => onChoose(bar, true),
    twice: (bar) => onChoose(bar, false),
  })
  const names = useMemo(() => {
    const placed = positions ? chordPositions(performance) : []
    return layout.measures.map((_, index) => {
      const bar = firstBar + index
      const chords = (performance.bars[bar]?.chords ?? []).flatMap((index) => {
        const written = performance.chords[index]?.symbol
        if (!written) return []
        const symbol = printedSymbol(written)
        const position = placed[index]
        return position ? `${symbol} ${positionName(position)}` : symbol
      })
      return barName(
        shownBarNumber(performance.bars, bar, opensOnPickup(performance.bars, performance.meter)),
        chords.join(' '),
      )
    })
  }, [layout, performance, positions, positionName, barName, firstBar])
  return layout.measures.map((measure, index) => {
    const bar = firstBar + index
    return (
      <button
        key={bar}
        type="button"
        tabIndex={-1}
        aria-label={names[index]}
        aria-current={bar === current ? 'step' : undefined}
        {...choice(bar, { x: measure.x, y: 0 })}
        className="absolute inset-y-0 z-score-zone cursor-pointer outline-none"
        style={{ left: measure.x, width: measure.width }}
      />
    )
  })
}
