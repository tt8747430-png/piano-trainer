import { ChosenFrame, GuideLine } from './DragGuides'
import { DragReadout } from './DragReadout'
import { swallowClick, useLatestCallback, zoomOf } from '@piano/ui/lib'
import { useState, type PointerEvent } from 'react'
import { NO_OFFSET, type Offset, type Tick } from '@piano/music'
import { moveReach } from '@piano/music/notation'
import { useTranslation } from 'react-i18next'
import { nearestPlace } from '../model/nearest'
import { spaceOf, type Extent, type ScoreLayout } from '@piano/ui/score'
import { ScoreTarget } from './ScoreTarget'
import type { TargetBox } from '../model/target-box'
import { overlapsAny } from '../model/nearest-mark'
import { leftToScroll } from '../model/tap-through'
import { useScoreDrag } from '../model/use-score-drag'
import type { ChordGestures } from '../model/sheet-gestures'
import { barNumberAt, placeXOf } from '../model/system-bars'
import { systemEnd, type SystemBars } from '../model/system-music'
import type { ChordRow } from '../model/use-chord-row'
import { usePlaceName } from '../model/use-place-name'
import { useTouchTarget } from './use-touch-target'

const SLIP = 4
const SNAP = 6
const PAD = 3

interface ChordBox {
  readonly key: string
  readonly from: Tick
  readonly x: number
  readonly width: number
  readonly size: number
  readonly box: TargetBox
  readonly name: string
}

interface Guides {
  readonly row: boolean
  readonly at: number | null
  readonly gaps: readonly (readonly [number, number])[]
  readonly left: number
  readonly lift: number
  readonly item: ChordBox
  readonly place: string
}

function frameOf(item: ChordBox, left: number, top: number) {
  return {
    left: left - PAD,
    top: top - PAD,
    width: item.width + 2 * PAD,
    height: item.size + 2 * PAD,
  }
}

const REACH = 3.5

function useChordItems(layout: ScoreLayout, system: SystemBars, row: ChordRow): ChordBox[] {
  const { t } = useTranslation('editor')
  const least = useTouchTarget()
  const { printed, room, topOf, movedBy } = row
  const half = spaceOf(layout) / 2
  return printed.map((chord, at) => {
    const reach = Math.max(REACH * chord.size, least)
    const height = Math.max(room, reach)
    const before = printed[at - 1]
    const after = printed[at + 1]
    const from = before ? (before.x + before.width + chord.x) / 2 : 0
    const to = after ? (chord.x + chord.width + after.x) / 2 : layout.width
    const want = Math.max(chord.width, reach)
    const centre = chord.x + chord.width / 2
    const left = Math.max(from, Math.min(chord.x, centre - want / 2, to - want))
    const right = Math.min(to, Math.max(chord.x + chord.width, left + want))
    const tick = system.start + chord.startTick
    const own = movedBy(tick)
    return {
      key: String(chord.startTick),
      from: tick,
      x: chord.x,
      width: chord.width,
      size: chord.size,
      box: {
        left: left + own.x * half,
        top: topOf(chord.size) + (chord.size - height) / 2 - own.y * half,
        width: right - left,
        height,
      },
      name: t('printed.markAt', { mark: chord.symbol, bar: barNumberAt(system, tick) }),
    }
  })
}

export function ChordBoxes({
  layout,
  system,
  row,
  chosen,
  held,
  gestures,
}: {
  layout: ScoreLayout
  system: SystemBars
  row: ChordRow
  chosen: Tick | null
  held: readonly Extent[]
  gestures: ChordGestures
}) {
  const { topOf, movedBy } = row
  const { onChoose, onEdit } = gestures
  const items = useChordItems(layout, system, row)
  const placeName = usePlaceName(system)
  const xOf = placeXOf(layout, system)
  const half = spaceOf(layout) / 2
  const end = systemEnd(system)
  const places = gestures.placesOf().filter((tick) => tick >= system.start && tick < end)
  const drag = useScoreDrag()
  const [guides, setGuides] = useState<Guides | null>(null)
  const moveNow = useLatestCallback(gestures.onMove)
  const placeNow = useLatestCallback(gestures.onPlace)
  const freeNow = useLatestCallback((own: Tick) =>
    places.filter((place) => place === own || gestures.takes(own, place)),
  )
  const down = (item: ChordBox, at: number) => (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    if (leftToScroll(event, item.from === chosen, () => onChoose(item.from))) return
    const zoom = zoomOf(event.currentTarget)
    const startX = event.clientX
    const startY = event.clientY
    const was = movedBy(item.from)
    const lead = item.x - xOf(item.from)
    const before = items[at - 1]
    const after = items[at + 1]
    const snap = SNAP / zoom
    const free = freeNow(item.from)
    const nearNow = (x: number, own: Tick) =>
      nearestPlace(own === item.from ? free : places, x, xOf)
    let moved = false
    let joins = false
    let drop: { to: Tick; offset: Offset } | null = null
    drag(
      event,
      (move) => {
        const dx = (move.clientX - startX) / zoom
        const dy = (move.clientY - startY) / zoom
        if (!moved && Math.hypot(dx, dy) < SLIP) return
        moved = true
        let left = item.x + was.x * half + dx
        let lift = -was.y * half + dy
        const row = Math.abs(lift) < snap
        if (row) lift = 0
        let at: number | null = null
        let snapped: Tick | undefined
        const near = nearNow(left - lead, item.from)
        const centre = nearNow(left + item.width / 2, item.from)
        if (near !== undefined && Math.abs(left - (xOf(near) + lead)) < snap) {
          left = xOf(near) + lead
          at = left
          snapped = near
        } else if (centre !== undefined && Math.abs(left + item.width / 2 - xOf(centre)) < snap) {
          left = xOf(centre) - item.width / 2
          at = xOf(centre)
          snapped = centre
        }
        let gaps: (readonly [number, number])[] = []
        if (at === null && before && after) {
          const from = before.x + before.width
          const even = (from + after.x - item.width) / 2
          if (Math.abs(left - even) < snap && even > from) {
            left = even
            gaps = [
              [from, even],
              [even + item.width, after.x],
            ]
          }
        }
        const to = snapped ?? nearNow(left - lead, item.from) ?? item.from
        const y = moveReach(-lift / half)
        drop = { to, offset: { x: moveReach((left - (xOf(to) + lead)) / half), y } }
        joins = moveNow(item.from, { x: moveReach((left - item.x) / half), y }, joins) || joins
        setGuides({ row, at, gaps, left, lift, item, place: placeName(to) })
      },
      () => {
        if (moved) {
          swallowClick()
          if (drop && drop.to !== item.from) placeNow(item.from, drop.to, drop.offset, joins)
        } else onChoose(item.from)
      },
      () => setGuides(null),
    )
  }
  const chosenItem = guides ? null : items.find((item) => item.from === chosen)
  const chosenMove = chosenItem ? movedBy(chosenItem.from) : NO_OFFSET
  return (
    <>
      {items.map((item, at) => (
        <ScoreTarget
          key={item.key}
          name={item.name}
          box={item.box}
          drags={item.from === chosen || overlapsAny(item.box, held)}
          aria-pressed={item.from === chosen}
          data-slot="chord-target"
          className="reacts-not"
          onPointerDown={down(item, at)}
          onClick={(event) => event.stopPropagation()}
          onDoubleClick={(event) => {
            event.stopPropagation()
            onEdit(item.from)
          }}
        />
      ))}
      {chosenItem ? (
        <ChosenFrame
          style={frameOf(
            chosenItem,
            chosenItem.x + chosenMove.x * half,
            topOf(chosenItem.size) - chosenMove.y * half,
          )}
        />
      ) : null}
      {guides ? (
        <>
          {guides.row ? (
            <GuideLine along="row" style={{ top: topOf(guides.item.size) + guides.item.size }} />
          ) : null}
          {guides.at === null ? null : (
            <GuideLine
              along="column"
              style={{
                left: guides.at,
                top: topOf(guides.item.size) - 8,
                height: 64,
              }}
            />
          )}
          {guides.gaps.map(([from, to]) => (
            <span
              key={from}
              aria-hidden
              data-slot="text-gap"
              className="pointer-events-none absolute z-score-zone h-2 border-x border-chosen-edge before:absolute before:inset-x-0 before:top-1/2 before:border-t before:border-chosen-edge"
              style={{
                left: from + 2,
                width: Math.max(0, to - from - 4),
                top: topOf(guides.item.size) - 14 + guides.lift,
              }}
            />
          ))}
          <ChosenFrame
            style={frameOf(guides.item, guides.left, topOf(guides.item.size) + guides.lift)}
          />
          <DragReadout
            left={guides.left - PAD}
            top={topOf(guides.item.size) - PAD - 6 + guides.lift}
            place={guides.place}
          />
        </>
      ) : null}
    </>
  )
}
