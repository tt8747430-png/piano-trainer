import { useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { staffLayer, type NoteLayer } from '@/features/score-editor'
import { followPointer, useLatestCallback } from '@/shared/lib'
import type { Tick } from '@/shared/lib/music'
import type { StaffId } from '@/shared/lib/notation'
import { spaceOf, xAtTick, type ScoreLayout } from '@/shared/ui/score'
import type { SheetLineBars } from '../model/line-music'

type Wedge = 'cresc' | 'dim'

const WEDGES: readonly Wedge[] = ['cresc', 'dim']

export function WedgeGrips({
  layout,
  line,
  caret,
  staff,
  onWedge,
}: {
  layout: ScoreLayout
  line: SheetLineBars
  caret: Tick
  staff: StaffId
  onWedge: (layer: NoteLayer, from: Tick, to: Tick, wedge: Wedge) => void
}) {
  const { t } = useTranslation('editor')
  const wedgeNow = useLatestCallback(onWedge)
  const [pen, setPen] = useState<{ wedge: Wedge; x: number } | null>(null)
  const lines = layout.staves[staff]
  if (!lines) return null
  const space = spaceOf(layout)
  const centre = xAtTick(layout, caret)
  const under = (layout.marks ?? [])
    .filter((mark) => mark.staff === staff && mark.tick === caret && mark.top >= lines.bottom)
    .reduce((lowest, mark) => Math.max(lowest, mark.bottom + 0.8 * space), 0)
  const y = Math.max(lines.bottom + 1.6 * space, under)
  const wide = space
  const tall = 0.35 * space
  const onsets = (layout.columns ?? [])
    .filter((column) => column.staff === staff && column.tick !== caret)
    .map((column) => ({ tick: column.tick, x: xAtTick(layout, column.tick) }))
  const startOf = (wedge: Wedge) =>
    wedge === 'cresc' ? centre - 1.2 * space - wide : centre + 1.2 * space
  const grab = (wedge: Wedge) => (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    event.preventDefault()
    const box = event.currentTarget.getBoundingClientRect()
    const laid = event.currentTarget.offsetWidth
    const zoom = laid > 0 && box.width > 0 ? box.width / laid : 1
    const x = event.clientX
    const at = (moved: globalThis.PointerEvent) => centre + (moved.clientX - x) / zoom
    followPointer(
      (moved) => setPen({ wedge, x: at(moved) }),
      (ended) => {
        setPen(null)
        const drop = at(ended)
        const onto = onsets.toSorted((a, b) => Math.abs(a.x - drop) - Math.abs(b.x - drop))[0]
        if (!onto || Math.abs(onto.x - drop) > 2 * space) return
        const [from, to] = onto.tick > caret ? [caret, onto.tick] : [onto.tick, caret]
        wedgeNow(staffLayer(staff), line.start + from, line.start + to, wedge)
      },
    )
  }
  const shape = (wedge: Wedge, from: number, to: number) => {
    const [open, shut] = wedge === 'cresc' ? [to, from] : [from, to]
    return `M${open} ${y - tall} L${shut} ${y} L${open} ${y + tall}`
  }
  return (
    <>
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 z-40 overflow-visible text-ring"
        width="100%"
        height="100%"
      >
        {WEDGES.map((wedge) => {
          const from = startOf(wedge)
          const drawn = pen?.wedge === wedge
          const [a, b] = drawn
            ? [Math.min(centre, pen.x), Math.max(centre, pen.x)]
            : [from, from + wide]
          return (
            <path
              key={wedge}
              d={shape(wedge, a, b)}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )
        })}
      </svg>
      {WEDGES.map((wedge) => (
        <span
          key={wedge}
          role="presentation"
          title={t(wedge === 'cresc' ? 'wedgeCresc' : 'wedgeDim')}
          data-slot="wedge-grip"
          onPointerDown={grab(wedge)}
          className="absolute z-40 cursor-crosshair touch-none rounded-control"
          style={{ left: startOf(wedge) - 4, top: y - 10, width: wide + 8, height: 20 }}
        />
      ))}
    </>
  )
}
