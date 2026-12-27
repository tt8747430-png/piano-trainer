import { useState, type PointerEvent } from 'react'
import { swallowClick, useLatestCallback, zoomOf } from '@/shared/lib'
import { NO_OFFSET, type Offset, type Tick } from '@/shared/lib/music'
import { moveReach } from '@/shared/lib/notation'
import { nearestPlace } from '../model/nearest'
import type { Extent } from '@/shared/ui/score'
import { ScoreTarget } from './ScoreTarget'
import type { TargetBox } from '../model/target-box'
import { overlapsAny } from '../model/nearest-mark'
import { leftToScroll } from '../model/tap-through'
import { useScoreDrag } from '../model/use-score-drag'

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

export function ChordBoxes({
  items,
  chosen,
  held,
  places,
  xOf,
  half,
  rowLift,
  topOf,
  movedBy,
  placeName,
  takes,
  onPick,
  onEdit,
  onMove,
  onPlace,
}: {
  items: readonly ChordBox[]
  chosen: Tick | null
  held: readonly Extent[]
  places: readonly Tick[]
  xOf: (tick: Tick) => number
  half: number
  rowLift: number
  topOf: (size: number) => number
  movedBy: (from: Tick) => Offset | undefined
  placeName: (tick: Tick) => string
  takes: (from: Tick, to: Tick) => boolean
  onPick: (item: ChordBox) => void
  onEdit: (item: ChordBox) => void
  onMove: (from: Tick, offset: Offset, joins: boolean) => boolean
  onPlace: (from: Tick, to: Tick, x: number, y: number, joins: boolean) => boolean
}) {
  const drag = useScoreDrag()
  const [guides, setGuides] = useState<Guides | null>(null)
  const moveNow = useLatestCallback(onMove)
  const placeNow = useLatestCallback(onPlace)
  const freeNow = useLatestCallback((own: Tick) =>
    places.filter((place) => place === own || takes(own, place)),
  )
  const down = (item: ChordBox, at: number) => (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    if (leftToScroll(event, item.from === chosen, () => onPick(item))) return
    const zoom = zoomOf(event.currentTarget)
    const startX = event.clientX
    const startY = event.clientY
    const was = movedBy(item.from) ?? NO_OFFSET
    const lead = item.x - xOf(item.from)
    const before = items[at - 1]
    const after = items[at + 1]
    const snap = SNAP / zoom
    const free = freeNow(item.from)
    const nearNow = (x: number, own: Tick) =>
      nearestPlace(own === item.from ? free : places, x, xOf)
    let moved = false
    let joins = false
    let drop: { to: Tick; x: number; y: number } | null = null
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
        drop = {
          to,
          x: moveReach((left - (xOf(to) + lead)) / half),
          y: moveReach(-lift / half),
        }
        joins =
          moveNow(item.from, { x: moveReach((left - item.x) / half), y: drop.y }, joins) || joins
        setGuides({ row, at, gaps, left, lift, item, place: placeName(to) })
      },
      () => {
        if (moved) {
          swallowClick()
          if (drop && drop.to !== item.from) placeNow(item.from, drop.to, drop.x, drop.y, joins)
        } else onPick(item)
      },
      () => setGuides(null),
    )
  }
  const chosenItem = guides ? null : items.find((item) => item.from === chosen)
  const chosenMove = chosenItem ? movedBy(chosenItem.from) : undefined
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
          className="hover:bg-transparent"
          onPointerDown={down(item, at)}
          onClick={(event) => event.stopPropagation()}
          onDoubleClick={(event) => {
            event.stopPropagation()
            onEdit(item)
          }}
        />
      ))}
      {chosenItem ? (
        <span
          aria-hidden
          data-slot="chord-chosen"
          className="pointer-events-none absolute z-20 rounded-mark ring-[1.5px] ring-ring"
          style={frameOf(
            chosenItem,
            chosenItem.x + (chosenMove?.x ?? 0) * half,
            topOf(chosenItem.size) + rowLift - (chosenMove?.y ?? 0) * half,
          )}
        />
      ) : null}
      {guides ? (
        <>
          {guides.row ? (
            <span
              aria-hidden
              data-slot="text-guide"
              className="pointer-events-none absolute inset-x-0 z-20 border-t border-dashed border-ring"
              style={{ top: topOf(guides.item.size) + guides.item.size + rowLift }}
            />
          ) : null}
          {guides.at === null ? null : (
            <span
              aria-hidden
              data-slot="text-guide"
              className="pointer-events-none absolute z-20 border-l border-dashed border-ring"
              style={{
                left: guides.at,
                top: topOf(guides.item.size) - 8 + rowLift,
                height: 64,
              }}
            />
          )}
          {guides.gaps.map(([from, to]) => (
            <span
              key={from}
              aria-hidden
              data-slot="text-gap"
              className="pointer-events-none absolute z-20 h-2 border-x border-ring before:absolute before:inset-x-0 before:top-1/2 before:border-t before:border-ring"
              style={{
                left: from + 2,
                width: Math.max(0, to - from - 4),
                top: topOf(guides.item.size) - 14 + rowLift + guides.lift,
              }}
            />
          ))}
          <span
            aria-hidden
            data-slot="chord-chosen"
            className="pointer-events-none absolute z-20 rounded-mark ring-[1.5px] ring-ring"
            style={frameOf(
              guides.item,
              guides.left,
              topOf(guides.item.size) + rowLift + guides.lift,
            )}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute z-40 -translate-y-full rounded-control bg-foreground px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap text-background"
            style={{
              left: guides.left - PAD,
              top: topOf(guides.item.size) - PAD - 6 + rowLift + guides.lift,
            }}
          >
            {guides.place}
          </span>
        </>
      ) : null}
    </>
  )
}
