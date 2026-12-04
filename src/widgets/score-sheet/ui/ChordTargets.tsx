import type { PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { Layer } from '@/features/score-editor'
import { followPointer, useLatestCallback } from '@/shared/lib'
import { barNumber, type Tick } from '@/shared/lib/music'
import { xAtTick, type PrintedChord, type ScoreLayout } from '@/shared/ui/score'
import type { SheetField } from '../model/field-place'
import type { SheetLineBars } from '../model/line-music'
import { nearestPlace } from '../model/nearest'

const SLIP = 8

export function ChordTargets({
  layout,
  line,
  printed,
  row,
  places,
  onMove,
  onField,
}: {
  layout: ScoreLayout
  line: SheetLineBars
  printed: readonly PrintedChord[]
  row: number
  places: readonly Tick[]
  onMove: (from: Tick, to: Tick, joins: boolean) => boolean
  onField?: ((field: SheetField, tick: Tick, layer: Layer) => void) | undefined
}) {
  const { t } = useTranslation('editor')
  const end = line.start + line.bars.reduce((sum, placed) => sum + placed.bar.ticks, 0)
  const here = places.filter((tick) => tick >= line.start && tick < end)
  const barOf = (tick: Tick) => {
    const at = line.start + tick
    const placed = line.bars.find((each) => at >= each.start && at < each.start + each.bar.ticks)
    return barNumber(placed?.index ?? line.bars[0]?.index ?? 0, line.pickup)
  }
  const moveNow = useLatestCallback(onMove)
  const placeNow = useLatestCallback((x: number) =>
    nearestPlace(here, x, (tick) => xAtTick(layout, tick - line.start)),
  )
  const down = (chord: PrintedChord) => (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const box = event.currentTarget.getBoundingClientRect()
    const laid = event.currentTarget.offsetWidth
    const zoom = laid > 0 && box.width > 0 ? box.width / laid : 1
    const from = line.start + chord.startTick
    const x = event.clientX
    let at = from
    let moved = false
    let joins = false
    followPointer(
      (event) => {
        const dx = (event.clientX - x) / zoom
        if (!moved && Math.abs(dx) < SLIP) return
        moved = true
        const to = placeNow(chord.x + dx)
        if (to === undefined || to === at) return
        joins = moveNow(from, to, joins) || joins
        at = to
      },
      (event) => {
        if (event.type === 'pointerup' && !moved) onField?.({ kind: 'chord' }, from, 'chords')
      },
    )
  }
  return printed.map((chord) => {
    const name = t('printed.markAt', { mark: chord.symbol, bar: barOf(chord.startTick) })
    return (
      <button
        key={chord.startTick}
        type="button"
        tabIndex={-1}
        aria-label={name}
        title={name}
        data-slot="chord-target"
        onPointerDown={down(chord)}
        onClick={(event) => event.stopPropagation()}
        className="absolute z-30 cursor-pointer touch-none rounded-control transition-colors duration-200 ease-out hover:bg-foreground/5"
        style={{ left: chord.x, top: -row, width: chord.width, height: row }}
      />
    )
  })
}
