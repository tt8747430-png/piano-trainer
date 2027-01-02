import { ScoreEditHandle } from './ScoreEditHandle'
import { useHandleReach } from './use-handle-reach'
import { useEffect, useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { staffLayer } from '@/entities/piece'
import { cn, useLatestCallback, zoomOf } from '@piano/ui/lib'
import type { Tick } from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import { spaceOf, type Column, type ScoreLayout } from '@piano/ui/score'
import { voicePlaceOf, type SheetGestures, type StemGestures } from '../model/sheet-gestures'
import type { SystemBars } from '../model/system-music'
import { isTap, leftToScroll, tapUnder } from '../model/tap-through'
import { useScoreDrag, type Dragged } from '../model/use-score-drag'

const TIP = 20
const CATCH = 16
const AWAY = 24
const ALONG = 8
const BAND = 6
const STEM_LENGTH = 7
const HINT_MS = 2600

interface Tipped extends Column {
  readonly tip: NonNullable<Column['tip']>
}

const tipped = (column: Column): column is Tipped => column.tip !== undefined

const sameLine = (a: Pick<Column, 'staff' | 'voice'>, b: Pick<Column, 'staff' | 'voice'>) =>
  a.staff === b.staff && a.voice === b.voice

function StemTip({
  at,
  chosen,
  onGrab,
}: {
  at: Tipped['tip']
  chosen: boolean
  onGrab: (event: PointerEvent<HTMLSpanElement>) => void
}) {
  const { t } = useTranslation('editor')
  const [over, setOver] = useState(false)
  const reach = useHandleReach(TIP)
  return (
    <span
      role="presentation"
      title={t('stemTip')}
      data-slot="stem-tip"
      onPointerDown={onGrab}
      onPointerEnter={(event) => setOver(event.pointerType !== 'touch')}
      onPointerLeave={() => setOver(false)}
      className={cn(
        'group/handle absolute z-score-grip grid cursor-crosshair place-content-center',
        chosen && 'touch-none',
      )}
      style={{ left: at.x - reach / 2, top: at.y - reach / 2, width: reach, height: reach }}
    >
      {chosen || over ? <ScoreEditHandle kind="stem" /> : null}
    </span>
  )
}

export function StemTips({
  layout,
  system,
  chosen,
  onPlace,
  gestures,
}: {
  layout: ScoreLayout
  system: SystemBars
  chosen: { readonly tick: Tick; readonly staff: StaffId } | null
  onPlace: SheetGestures['places']['onPlace']
  gestures: StemGestures
}) {
  const { t } = useTranslation('editor')
  const drag = useScoreDrag()
  const beamNow = useLatestCallback(gestures.onBeam)
  const eighthsNow = useLatestCallback(gestures.onEighths)
  const stemNow = useLatestCallback(gestures.onStem)
  const lengthNow = useLatestCallback(gestures.onStemLength)
  const beamEndNow = useLatestCallback(gestures.onBeamEnd)
  const half = spaceOf(layout) / 2
  const [pen, setPen] = useState<{ from: Tipped; x: number; y: number } | null>(null)
  const [lifted, setLifted] = useState<{ beam: string; y: number } | null>(null)
  const [hint, setHint] = useState<{ x: number; y: number; line: string } | null>(null)
  useEffect(() => {
    if (!hint) return
    const gone = setTimeout(() => setHint(null), HINT_MS)
    return () => clearTimeout(gone)
  }, [hint])
  const tips = (layout.columns ?? []).filter(tipped)
  const baseOf = (from: Tipped) => {
    const heads = (layout.heads ?? []).filter(
      (head) => sameLine(head, from) && head.tick === from.tick,
    )
    return from.tip.up
      ? Math.min(...heads.map((head) => head.top), from.bottom) + half
      : Math.max(...heads.map((head) => head.bottom), from.top) - half
  }
  const along = (from: Tipped, end: { readonly x: number; readonly y: number }) =>
    !from.tip.beamed &&
    Math.abs(end.x - from.tip.x) <= ALONG &&
    Math.abs(end.y - from.tip.y) >= half / 2 &&
    (from.tip.up ? end.y < baseOf(from) : end.y > baseOf(from))
  const isChosen = (column: Tipped) => column.tick === chosen?.tick && column.staff === chosen.staff
  const grab = (from: Tipped) => (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    if (leftToScroll(event, isChosen(from), tapUnder)) return
    event.preventDefault()
    const at = ({ dx, dy }: Dragged) => ({ x: from.tip.x + dx, y: from.tip.y + dy })
    setHint(null)
    const on = voicePlaceOf(from)
    const base = baseOf(from)
    drag(event, {
      move: (by) => setPen({ from, ...at(by) }),
      drop: (by) => {
        if (isTap(event, by.event)) return tapUnder(by.event)
        const end = at(by)
        const beamed = tips
          .filter((other) => sameLine(other, from) && other.tip.beam === from.tip.beam)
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
          edge !== null &&
          Math.abs(end.x - from.tip.x) <= ALONG &&
          Math.abs(end.y - from.tip.y) >= half / 2
        ) {
          beamEndNow(
            on,
            system.start + (beamed[0]?.tick ?? from.tick),
            edge,
            Math.round(-(end.y - from.tip.y) / half),
          )
          return
        }
        if (along(from, end)) {
          const length = Math.max(2, Math.round(Math.abs(end.y - base) / half))
          lengthNow(on, system.start + from.tick, length - STEM_LENGTH)
          return
        }
        const to = tips
          .filter((other) => sameLine(other, from) && other.tick !== from.tick)
          .map((other) => ({ other, far: Math.hypot(other.tip.x - end.x, other.tip.y - end.y) }))
          .filter(({ far }) => far <= CATCH)
          .toSorted((a, b) => a.far - b.far)[0]?.other
        if (!to) {
          if (from.tip.up ? end.y > from.bottom : end.y < from.top) {
            stemNow(on, system.start + from.tick, from.tip.up ? 'down' : 'up')
            return
          }
          const away = Math.hypot(end.x - from.tip.x, end.y - from.tip.y) > AWAY
          if (away && from.tip.beamed) beamNow(on, system.start + from.tick, null)
          return
        }
        const [first, last] = from.tick < to.tick ? [from, to] : [to, from]
        const blocked = (layout.columns ?? []).some(
          (column) =>
            sameLine(column, from) &&
            column.tick > first.tick &&
            column.tick < last.tick &&
            !column.tip?.beams,
        )
        if (blocked) {
          setHint({ x: end.x, y: end.y, line: t('beamBlocked') })
          return
        }
        if (!from.tip.beams || !to.tip.beams) {
          const between = (layout.columns ?? []).some(
            (column) =>
              sameLine(column, from) && column.tick > first.tick && column.tick < last.tick,
          )
          if (between) setHint({ x: end.x, y: end.y, line: t('beamBlocked') })
          else eighthsNow(on, system.start + first.tick, system.start + last.tick)
          return
        }
        beamNow(on, system.start + first.tick, system.start + last.tick)
      },
      finish: () => setPen(null),
    })
  }
  const beams = new Map<string, Tipped[]>()
  for (const column of tips) {
    if (column.tip.beam === undefined) continue
    const key = `${column.staff} ${column.voice} ${column.tip.beam}`
    beams.set(key, [...(beams.get(key) ?? []), column])
  }
  const headsOf = (columns: readonly Tipped[]) =>
    (layout.heads ?? []).filter((head) =>
      columns.some((column) => sameLine(column, head) && column.tick === head.tick),
    )
  const grabBeam =
    (key: string, columns: readonly Tipped[]) => (event: PointerEvent<HTMLSpanElement>) => {
      const first = columns[0]
      const last = columns.at(-1)
      if (event.button !== 0 || !first || !last) return
      event.stopPropagation()
      const grip = event.currentTarget
      const along = first.tip.x + (event.clientX - grip.getBoundingClientRect().left) / zoomOf(grip)
      const chooseNearest = ({ shiftKey }: { readonly shiftKey: boolean }) => {
        const [nearest = first] = columns.toSorted(
          (a, b) => Math.abs(a.tip.x - along) - Math.abs(b.tip.x - along),
        )
        onPlace(system.start + nearest.tick, staffLayer(nearest.staff), shiftKey, {
          voice: nearest.voice,
        })
      }
      if (leftToScroll(event, columns.some(isChosen), chooseNearest)) return
      event.preventDefault()
      const heads = headsOf(columns)
      const lowest = Math.max(...heads.map((head) => head.bottom))
      const highest = Math.min(...heads.map((head) => head.top))
      const middle = (first.tip.y + last.tip.y) / 2
      drag(event, {
        move: ({ dy }) => setLifted({ beam: key, y: middle + dy }),
        drop: ({ dy, event: ended }) => {
          if (isTap(event, ended)) return chooseNearest(ended)
          const end = middle + dy
          if (first.tip.up ? end <= lowest : end >= highest) return
          stemNow(
            voicePlaceOf(first),
            system.start + first.tick,
            first.tip.up ? 'down' : 'up',
            system.start + last.tick,
          )
        },
        finish: () => setLifted(null),
      })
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
            className={cn(
              'absolute z-score-target cursor-ns-resize',
              columns.some(isChosen) && 'touch-none',
            )}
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
                  className="stroke-chosen-edge"
                  strokeWidth={5}
                  strokeLinecap="round"
                />
              </svg>
            ) : null}
          </span>
        )
      })}
      {tips.map((column) => (
        <StemTip
          key={`${column.staff}-${column.tick}-${column.voice}`}
          at={column.tip}
          chosen={chosen?.tick === column.tick && chosen.staff === column.staff}
          onGrab={grab(column)}
        />
      ))}
      {hint ? (
        <span
          role="status"
          className="pointer-events-none absolute z-score-grip w-max max-w-56 -translate-x-1/2 -translate-y-full rounded-control bg-foreground px-3 py-2 text-sm text-background"
          style={{ left: hint.x, top: hint.y - TIP }}
        >
          {hint.line}
        </span>
      ) : null}
      {pen ? (
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 z-score-grip overflow-visible"
          width="100%"
          height="100%"
        >
          <line
            x1={pen.from.tip.x}
            y1={pen.from.tip.y}
            x2={along(pen.from, pen) ? pen.from.tip.x : pen.x}
            y2={pen.y}
            className="stroke-chosen-edge"
            strokeWidth={3}
            strokeLinecap="round"
          />
        </svg>
      ) : null}
    </>
  )
}
