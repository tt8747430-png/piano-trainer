import { useState, type PointerEvent } from 'react'
import { followPointer, useLatestCallback } from '@/shared/lib'
import type { Tick } from '@/shared/lib/music'
import { chordKey, LABEL_REACH, type LabelShift } from '@/shared/lib/notation'
import { nearestPlace } from '../model/nearest'
import { ScoreTarget, type TargetBox } from './ScoreTarget'

const SLIP = 4
const SNAP = 6
const PAD = 3

export interface ChordBox {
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

const reach = (by: number) => Math.max(-LABEL_REACH, Math.min(LABEL_REACH, Math.round(by)))

function swallowClick() {
  const swallow = (event: MouseEvent) => {
    event.stopPropagation()
    event.preventDefault()
  }
  window.addEventListener('click', swallow, { capture: true, once: true })
  setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0)
}

export const chordTop = (size: number, middle: number | null): number =>
  middle === null ? -2 - size : middle - size / 2

function frameOf(item: ChordBox, left: number, lift: number, middle: number | null) {
  return {
    left: left - PAD,
    top: chordTop(item.size, middle) - PAD + lift,
    width: item.width + 2 * PAD,
    height: item.size + 2 * PAD,
  }
}

export function ChordBoxes({
  items,
  chosen,
  places,
  xOf,
  half,
  rowLift,
  middle,
  shiftOf,
  placeName,
  takes,
  onPick,
  onEdit,
  onShift,
  onPlace,
}: {
  items: readonly ChordBox[]
  chosen: Tick | null
  places: readonly Tick[]
  xOf: (tick: Tick) => number
  half: number
  rowLift: number
  middle: number | null
  shiftOf: (from: Tick) => LabelShift | undefined
  placeName: (tick: Tick) => string
  takes: (from: Tick, to: Tick) => boolean
  onPick: (item: ChordBox) => void
  onEdit: (item: ChordBox) => void
  onShift: (key: string, x: number, y: number, joins: boolean) => boolean
  onPlace: (from: Tick, to: Tick, x: number, y: number, joins: boolean) => boolean
}) {
  const [guides, setGuides] = useState<Guides | null>(null)
  const shiftNow = useLatestCallback(onShift)
  const placeNow = useLatestCallback(onPlace)
  const freeNow = useLatestCallback((own: Tick) =>
    places.filter((place) => place === own || takes(own, place)),
  )
  const down = (item: ChordBox, at: number) => (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const rect = event.currentTarget.getBoundingClientRect()
    const laid = event.currentTarget.offsetWidth
    const zoom = laid > 0 && rect.width > 0 ? rect.width / laid : 1
    const startX = event.clientX
    const startY = event.clientY
    const was = shiftOf(item.from) ?? { x: 0, y: 0 }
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
    followPointer(
      (move) => {
        const dx = (move.clientX - startX) / zoom
        const dy = (move.clientY - startY) / zoom
        if (!moved && Math.hypot(dx, dy) < SLIP) return
        moved = true
        let left = item.x + was.x * half + dx
        let lift = was.y * half + dy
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
          x: reach((left - (xOf(to) + lead)) / half),
          y: reach(lift / half),
        }
        joins = shiftNow(chordKey(item.from), reach((left - item.x) / half), drop.y, joins) || joins
        setGuides({ row, at, gaps, left, lift, item, place: placeName(to) })
      },
      (end) => {
        setGuides(null)
        if (moved) {
          swallowClick()
          if (drop && drop.to !== item.from) placeNow(item.from, drop.to, drop.x, drop.y, joins)
        } else if (end.type === 'pointerup') onPick(item)
      },
    )
  }
  const chosenItem = guides ? null : items.find((item) => item.from === chosen)
  const chosenShift = chosenItem ? shiftOf(chosenItem.from) : undefined
  return (
    <>
      {items.map((item, at) => (
        <ScoreTarget
          key={item.key}
          name={item.name}
          box={item.box}
          drags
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
            chosenItem.x + (chosenShift?.x ?? 0) * half,
            rowLift + (chosenShift?.y ?? 0) * half,
            middle,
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
              style={{ top: (middle === null ? -2 : middle + guides.item.size / 2) + rowLift }}
            />
          ) : null}
          {guides.at === null ? null : (
            <span
              aria-hidden
              data-slot="text-guide"
              className="pointer-events-none absolute z-20 border-l border-dashed border-ring"
              style={{
                left: guides.at,
                top: chordTop(guides.item.size, middle) - 8 + rowLift,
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
                top: chordTop(guides.item.size, middle) - 14 + rowLift + guides.lift,
              }}
            />
          ))}
          <span
            aria-hidden
            data-slot="chord-chosen"
            className="pointer-events-none absolute z-20 rounded-mark ring-[1.5px] ring-ring"
            style={frameOf(guides.item, guides.left, rowLift + guides.lift, middle)}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute z-40 -translate-y-full rounded-control bg-foreground px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap text-background"
            style={{
              left: guides.left - PAD,
              top: chordTop(guides.item.size, middle) - PAD - 6 + rowLift + guides.lift,
            }}
          >
            {guides.place}
          </span>
        </>
      ) : null}
    </>
  )
}
