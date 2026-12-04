import { Fragment, useRef, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  movesAlong,
  staffLayer,
  stretches,
  type Layer,
  type MarkEnd,
  type MarkRef,
} from '@/features/score-editor'
import { ARTICULATIONS, barNumber, type Tick } from '@/shared/lib/music'
import type { Marked, ScoreLayout } from '@/shared/ui/score'
import type { SheetField } from '../model/field-place'
import type { EditPrinted } from '../model/printed'
import type { SheetLineBars } from '../model/line-music'

export interface SheetMarks {
  readonly chosen: MarkRef | null
  readonly onChoose: (mark: MarkRef) => void
  readonly onMove: (to: Tick, joins: boolean) => void
  readonly onStretch: (end: MarkEnd, to: Tick, joins: boolean) => void
}

const REACH = 6
const SLIP = 8
const GRIP = 44
const KNOB = 10

type Stretch = {
  readonly mark: Marked
  readonly end: MarkEnd
  readonly x: number
  readonly zoom: number
  readonly at: Tick | undefined
  readonly joins: boolean
}

type Held = {
  readonly mark: Marked
  readonly x: number
  readonly zoom: number
  readonly at: Tick
  readonly moved: boolean
  readonly joins: boolean
}

const centre = (box: { readonly left: number; readonly right: number }) =>
  (box.left + box.right) / 2

const articulationOf = (kind: string) => ARTICULATIONS.find((each) => each === kind)

export function MarkTargets({
  layout,
  line,
  marks,
  edit,
  onField,
}: {
  edit: EditPrinted
  layout: ScoreLayout
  line: SheetLineBars
  marks: SheetMarks
  onField?: ((field: SheetField, tick: Tick, layer: Layer) => void) | undefined
}) {
  const { t } = useTranslation('editor')
  const held = useRef<Held | null>(null)
  const stretching = useRef<Stretch | null>(null)
  const nameOf = (kind: string) => {
    const articulation = articulationOf(kind)
    if (articulation) return t(`marks.${articulation}`)
    if (kind.startsWith('finger')) return t('printed.mark.fingering')
    switch (kind) {
      case 'dynamic':
      case 'expression':
      case 'swing':
      case 'tempo':
      case 'numeral':
      case 'text':
      case 'ornament':
      case 'arpeggio':
      case 'glissando':
      case 'octave':
      case 'slur':
      case 'hairpin':
      case 'pedal':
        return t(`printed.mark.${kind}`)
      default:
        return kind
    }
  }
  const barOf = (tick: Tick) => {
    const at = line.start + tick
    const placed = line.bars.find((each) => at >= each.start && at < each.start + each.bar.ticks)
    return barNumber(placed?.index ?? line.bars[0]?.index ?? 0, line.pickup)
  }
  const refOf = (mark: Marked, tick: Tick): MarkRef => ({
    layer: staffLayer(mark.staff),
    tick: line.start + tick,
    kind: mark.kind,
  })
  const nearest = (mark: Marked, x: number): Tick | undefined =>
    (layout.columns ?? [])
      .filter((column) => column.staff === mark.staff)
      .sort((a, b) => Math.abs(centre(a) - x) - Math.abs(centre(b) - x))[0]?.tick
  const down = (mark: Marked) => (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const box = event.currentTarget.getBoundingClientRect()
    const laid = event.currentTarget.offsetWidth
    event.currentTarget.setPointerCapture(event.pointerId)
    held.current = {
      mark,
      x: event.clientX,
      zoom: laid > 0 && box.width > 0 ? box.width / laid : 1,
      at: mark.tick,
      moved: false,
      joins: false,
    }
    if (mark.kind.startsWith('finger')) {
      onField?.({ kind: 'fingering' }, line.start + mark.tick, staffLayer(mark.staff))
      return
    }
    marks.onChoose(refOf(mark, mark.tick))
  }
  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const now = held.current
    if (!now || !movesAlong(now.mark.kind)) return
    const dx = (event.clientX - now.x) / now.zoom
    if (!now.moved && Math.abs(dx) < SLIP) return
    const tick = nearest(now.mark, centre(now.mark) + dx)
    if (tick === undefined || tick === now.at) {
      held.current = { ...now, moved: true }
      return
    }
    marks.onMove(line.start + tick, now.joins)
    held.current = { ...now, at: tick, moved: true, joins: true }
  }
  const up = () => {
    held.current = null
  }
  const edgeOf = (mark: Marked, end: MarkEnd) => (end === 'start' ? mark.left : mark.right)
  const grab = (mark: Marked, end: MarkEnd) => (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const box = event.currentTarget.getBoundingClientRect()
    const laid = event.currentTarget.offsetWidth
    event.currentTarget.setPointerCapture(event.pointerId)
    stretching.current = {
      mark,
      end,
      x: event.clientX,
      zoom: laid > 0 && box.width > 0 ? box.width / laid : 1,
      at: nearest(mark, edgeOf(mark, end)),
      joins: false,
    }
  }
  const stretch = (event: PointerEvent<HTMLSpanElement>) => {
    const now = stretching.current
    if (!now) return
    const tick = nearest(now.mark, edgeOf(now.mark, now.end) + (event.clientX - now.x) / now.zoom)
    if (tick === undefined || tick === now.at) return
    marks.onStretch(now.end, line.start + tick, now.joins)
    stretching.current = { ...now, at: tick, joins: true }
  }
  const release = () => {
    stretching.current = null
  }
  const openText = (mark: Marked) => () => {
    if (mark.kind === 'text')
      onField?.({ kind: 'text' }, line.start + mark.tick, staffLayer(mark.staff))
  }
  return (layout.marks ?? []).map((mark) => {
    const ref = refOf(mark, mark.tick)
    const chosen =
      marks.chosen !== null &&
      marks.chosen.kind === ref.kind &&
      marks.chosen.tick === ref.tick &&
      (ref.kind === 'pedal' || marks.chosen.layer === ref.layer)
    const name = t('printed.markAt', { mark: nameOf(mark.kind), bar: barOf(mark.tick) })
    const target = (
      <button
        type="button"
        tabIndex={-1}
        aria-label={name}
        aria-pressed={chosen}
        title={name}
        data-slot="mark-target"
        onPointerDown={down(mark)}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onClick={(event) => event.stopPropagation()}
        onDoubleClick={openText(mark)}
        className="absolute z-30 cursor-pointer touch-none rounded-control transition-colors duration-200 ease-out hover:bg-foreground/5"
        style={{
          left: mark.left - REACH,
          top: mark.top - REACH,
          width: mark.right - mark.left + 2 * REACH,
          height: mark.bottom - mark.top + 2 * REACH,
        }}
      />
    )
    const grips =
      chosen && stretches(mark.kind)
        ? (['start', 'end'] as const).map((end) => {
            const label = t(end === 'start' ? 'printed.markStart' : 'printed.markEnd', {
              mark: nameOf(mark.kind),
            })
            return (
              <span
                key={end}
                role="presentation"
                title={label}
                aria-label={label}
                data-slot="mark-end"
                onPointerDown={grab(mark, end)}
                onPointerMove={stretch}
                onPointerUp={release}
                onPointerCancel={release}
                onClick={(event) => event.stopPropagation()}
                className="absolute z-40 grid cursor-ew-resize touch-none place-items-center"
                style={{
                  left: edgeOf(mark, end) - GRIP / 2,
                  top: (mark.ends?.[end] ?? (mark.top + mark.bottom) / 2) - GRIP / 2,
                  width: GRIP,
                  height: GRIP,
                }}
              >
                <span
                  aria-hidden
                  className="rounded-pill bg-ring ring-2 ring-background"
                  style={{ width: KNOB, height: KNOB }}
                />
              </span>
            )
          })
        : null
    return (
      <Fragment key={mark.id}>
        {mark.kind === 'tempo' ? edit({ kind: 'tempoChange' }, target) : target}
        {grips}
      </Fragment>
    )
  })
}
