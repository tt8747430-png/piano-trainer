import { useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { staffLayer, type NoteLayer } from '@/features/score-editor'
import { followPointer, useLatestCallback } from '@/shared/lib'
import type { StemSide, Tick } from '@/shared/lib/music'
import type { StaffId } from '@/shared/lib/notation'
import { say } from '@/shared/ui'
import { spaceOf, type Column, type ScoreLayout } from '@/shared/ui/score'
import type { SheetLineBars } from '../model/line-music'

const TIP = 20
const CATCH = 16
const AWAY = 24
const ALONG = 8
const BAND = 6
const STEM_LENGTH = 7

type Tipped = Column & { readonly tip: NonNullable<Column['tip']> }

const tipped = (column: Column): column is Tipped => column.tip !== undefined

export function StemTips({
  layout,
  line,
  onBeam,
  onStem,
  onStemLength,
  onBeamEnd,
  chosen,
}: {
  layout: ScoreLayout
  line: SheetLineBars
  onBeam: (layer: NoteLayer, from: Tick, to: Tick | null) => void
  onStem: (layer: NoteLayer, at: Tick, side: StemSide, last?: Tick) => void
  onStemLength?: ((layer: NoteLayer, at: Tick, by: number) => void) | undefined
  onBeamEnd?:
    ((layer: NoteLayer, first: Tick, end: 'start' | 'end', by: number) => void) | undefined
  chosen?: { readonly tick: Tick; readonly staff: StaffId } | null | undefined
}) {
  const { t } = useTranslation('editor')
  const beamNow = useLatestCallback(onBeam)
  const stemNow = useLatestCallback(onStem)
  const lengthNow = useLatestCallback((layer: NoteLayer, at: Tick, by: number) =>
    onStemLength?.(layer, at, by),
  )
  const beamEndNow = useLatestCallback(
    (layer: NoteLayer, first: Tick, end: 'start' | 'end', by: number) =>
      onBeamEnd?.(layer, first, end, by),
  )
  const half = spaceOf(layout) / 2
  const [pen, setPen] = useState<{ from: Tipped; x: number; y: number } | null>(null)
  const [lifted, setLifted] = useState<{ beam: string; y: number } | null>(null)
  const tips = (layout.columns ?? []).filter(tipped)
  const baseOf = (from: Tipped) => {
    const heads = (layout.heads ?? []).filter(
      (head) => head.staff === from.staff && head.tick === from.tick,
    )
    return from.tip.up
      ? Math.min(...heads.map((head) => head.top), from.bottom) + half
      : Math.max(...heads.map((head) => head.bottom), from.top) - half
  }
  const along = (from: Tipped, end: { readonly x: number; readonly y: number }) =>
    onStemLength !== undefined &&
    !from.tip.beamed &&
    Math.abs(end.x - from.tip.x) <= ALONG &&
    Math.abs(end.y - from.tip.y) >= half / 2 &&
    (from.tip.up ? end.y < baseOf(from) : end.y > baseOf(from))
  const grab = (from: Tipped) => (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    event.preventDefault()
    const box = event.currentTarget.getBoundingClientRect()
    const laid = event.currentTarget.offsetWidth
    const zoom = laid > 0 && box.width > 0 ? box.width / laid : 1
    const x = event.clientX
    const y = event.clientY
    const at = (moved: globalThis.PointerEvent) => ({
      x: from.tip.x + (moved.clientX - x) / zoom,
      y: from.tip.y + (moved.clientY - y) / zoom,
    })
    const layer = staffLayer(from.staff)
    const base = baseOf(from)
    followPointer(
      (moved) => setPen({ from, ...at(moved) }),
      (ended) => {
        setPen(null)
        const end = at(ended)
        const beamed = tips
          .filter((other) => other.staff === from.staff && other.tip.beam === from.tip.beam)
          .toSorted((a, b) => a.tick - b.tick)
        const edge =
          from.tip.beam === undefined || beamed.length < 2
            ? null
            : beamed[0]?.tick === from.tick
              ? 'start'
              : beamed.at(-1)?.tick === from.tick
                ? 'end'
                : null
        if (
          onBeamEnd !== undefined &&
          edge !== null &&
          Math.abs(end.x - from.tip.x) <= ALONG &&
          Math.abs(end.y - from.tip.y) >= half / 2
        ) {
          beamEndNow(
            layer,
            line.start + (beamed[0]?.tick ?? from.tick),
            edge,
            Math.round(-(end.y - from.tip.y) / half),
          )
          return
        }
        if (along(from, end)) {
          const length = Math.max(2, Math.round(Math.abs(end.y - base) / half))
          lengthNow(layer, line.start + from.tick, length - STEM_LENGTH)
          return
        }
        const to = tips
          .filter(
            (other) =>
              other.staff === from.staff &&
              other.tick !== from.tick &&
              from.tip.beams &&
              other.tip.beams,
          )
          .map((other) => ({ other, far: Math.hypot(other.tip.x - end.x, other.tip.y - end.y) }))
          .filter(({ far }) => far <= CATCH)
          .toSorted((a, b) => a.far - b.far)[0]?.other
        if (!to) {
          if (from.tip.up ? end.y > from.bottom : end.y < from.top) {
            stemNow(layer, line.start + from.tick, from.tip.up ? 'down' : 'up')
            return
          }
          const away = Math.hypot(end.x - from.tip.x, end.y - from.tip.y) > AWAY
          if (away && from.tip.beamed) beamNow(layer, line.start + from.tick, null)
          return
        }
        const [first, last] = from.tick < to.tick ? [from, to] : [to, from]
        const blocked = (layout.columns ?? []).some(
          (column) =>
            column.staff === from.staff &&
            column.tick > first.tick &&
            column.tick < last.tick &&
            !column.tip?.beams,
        )
        if (blocked) {
          say(t('beamBlocked'))
          return
        }
        beamNow(staffLayer(from.staff), line.start + first.tick, line.start + last.tick)
      },
    )
  }
  const beams = new Map<string, Tipped[]>()
  for (const column of tips) {
    if (column.tip.beam === undefined) continue
    const key = `${column.staff} ${column.tip.beam}`
    beams.set(key, [...(beams.get(key) ?? []), column])
  }
  const headsOf = (columns: readonly Tipped[]) =>
    (layout.heads ?? []).filter((head) =>
      columns.some((column) => column.staff === head.staff && column.tick === head.tick),
    )
  const grabBeam =
    (key: string, columns: readonly Tipped[]) => (event: PointerEvent<HTMLSpanElement>) => {
      const first = columns[0]
      const last = columns.at(-1)
      if (event.button !== 0 || !first || !last) return
      event.stopPropagation()
      event.preventDefault()
      const box = event.currentTarget.getBoundingClientRect()
      const laid = event.currentTarget.offsetWidth
      const zoom = laid > 0 && box.width > 0 ? box.width / laid : 1
      const y = event.clientY
      const heads = headsOf(columns)
      const lowest = Math.max(...heads.map((head) => head.bottom))
      const highest = Math.min(...heads.map((head) => head.top))
      const middle = (first.tip.y + last.tip.y) / 2
      const at = (moved: globalThis.PointerEvent) => middle + (moved.clientY - y) / zoom
      followPointer(
        (moved) => setLifted({ beam: key, y: at(moved) }),
        (ended) => {
          setLifted(null)
          const end = at(ended)
          if (first.tip.up ? end <= lowest : end >= highest) return
          stemNow(
            staffLayer(first.staff),
            line.start + first.tick,
            first.tip.up ? 'down' : 'up',
            line.start + last.tick,
          )
        },
      )
    }
  return (
    <>
      {[...beams].map(([key, group]) => {
        const columns = group.toSorted((a, b) => a.tick - b.tick)
        const first = columns[0]
        const last = columns.at(-1)
        if (!first || !last || columns.length < 2) return null
        const top = Math.min(first.tip.y, last.tip.y)
        const shown =
          lifted !== null && lifted.beam === key ? lifted.y - (first.tip.y + last.tip.y) / 2 : 0
        return (
          <span
            key={key}
            role="presentation"
            title={t('beamFlip')}
            data-slot="beam-grip"
            onPointerDown={grabBeam(key, columns)}
            className="absolute z-30 cursor-ns-resize touch-none"
            style={{
              left: first.tip.x,
              top: top - BAND - (first.tip.up ? 0 : 2 * half) + shown,
              width: last.tip.x - first.tip.x,
              height: Math.abs(last.tip.y - first.tip.y) + 2 * BAND + 2 * half,
            }}
          >
            {lifted?.beam === key ? (
              <svg
                aria-hidden
                className="pointer-events-none absolute inset-0 overflow-visible"
                width="100%"
                height="100%"
              >
                <line
                  x1={0}
                  y1={first.tip.y - top + BAND + (first.tip.up ? 0 : 2 * half)}
                  x2={last.tip.x - first.tip.x}
                  y2={last.tip.y - top + BAND + (first.tip.up ? 0 : 2 * half)}
                  className="stroke-ring"
                  strokeWidth={5}
                  strokeLinecap="round"
                />
              </svg>
            ) : null}
          </span>
        )
      })}
      {tips.map((column) => (
        <span
          key={`${column.staff}-${column.tick}`}
          role="presentation"
          title={t('stemTip')}
          data-slot="stem-tip"
          onPointerDown={grab(column)}
          className="absolute z-40 cursor-crosshair touch-none rounded-pill after:absolute after:inset-[7px] after:rounded-pill after:bg-ring after:opacity-0 after:transition-opacity hover:after:opacity-100"
          style={{
            left: column.tip.x - TIP / 2,
            top: column.tip.y - TIP / 2,
            width: TIP,
            height: TIP,
          }}
        >
          {chosen && chosen.tick === column.tick && chosen.staff === column.staff ? (
            <span
              aria-hidden
              className="absolute inset-[6px] rounded-pill border-[1.5px] border-ring bg-background"
            />
          ) : null}
        </span>
      ))}
      {pen ? (
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 z-40 overflow-visible"
          width="100%"
          height="100%"
        >
          <line
            x1={pen.from.tip.x}
            y1={pen.from.tip.y}
            x2={along(pen.from, pen) ? pen.from.tip.x : pen.x}
            y2={pen.y}
            className="stroke-ring"
            strokeWidth={3}
            strokeLinecap="round"
          />
        </svg>
      ) : null}
    </>
  )
}
