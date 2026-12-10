import { useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { staffLayer, type NoteLayer } from '@/features/score-editor'
import { followPointer, useLatestCallback } from '@/shared/lib'
import type { Tick } from '@/shared/lib/music'
import { spaceOf, xAtTick, type Marked, type ScoreLayout } from '@/shared/ui/score'
import type { SheetLineBars } from '../model/line-music'

export type Wedge = 'cresc' | 'dim'

const RING = 4
const TOUCH = 32

export function HairpinGrip({
  layout,
  line,
  dynamic,
  onWedge,
}: {
  layout: ScoreLayout
  line: SheetLineBars
  dynamic: Marked
  onWedge: (layer: NoteLayer, from: Tick, to: Tick, wedge: Wedge) => void
}) {
  const { t } = useTranslation('editor')
  const wedgeNow = useLatestCallback(onWedge)
  const [pen, setPen] = useState<{ wedge: Wedge; x: number } | null>(null)
  const space = spaceOf(layout)
  const start = dynamic.right + 1.2 * space
  const y = dynamic.bottom - 0.5 * space
  const tall = 0.45 * space
  const onsets = (layout.columns ?? [])
    .filter((column) => column.staff === dynamic.staff && column.tick > dynamic.tick)
    .map((column) => ({ tick: column.tick, x: xAtTick(layout, column.tick) }))
  const grab = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    event.preventDefault()
    const box = event.currentTarget.getBoundingClientRect()
    const laid = event.currentTarget.offsetWidth
    const zoom = laid > 0 && box.width > 0 ? box.width / laid : 1
    const x = event.clientX
    const at = (moved: globalThis.PointerEvent) => start + (moved.clientX - x) / zoom
    const wedgeOf = (moved: globalThis.PointerEvent): Wedge => (moved.shiftKey ? 'dim' : 'cresc')
    followPointer(
      (moved) => setPen({ wedge: wedgeOf(moved), x: Math.max(start, at(moved)) }),
      (ended) => {
        setPen(null)
        const drop = at(ended)
        const onto = onsets
          .filter((onset) => Math.abs(onset.x - drop) <= 2 * space)
          .toSorted((a, b) => Math.abs(a.x - drop) - Math.abs(b.x - drop))[0]
        if (!onto) return
        wedgeNow(
          staffLayer(dynamic.staff),
          line.start + dynamic.tick,
          line.start + onto.tick,
          wedgeOf(ended),
        )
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
        {pen ? (
          <path
            d={shape(pen.wedge, start, pen.x)}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}
        <circle
          cx={pen ? pen.x : start}
          cy={y}
          r={RING}
          className={pen ? 'fill-ring' : 'fill-background'}
          stroke="currentColor"
          strokeWidth={1.5}
        />
      </svg>
      <span
        role="presentation"
        title={t('hairpinGrip')}
        data-slot="hairpin-grip"
        onPointerDown={grab}
        className="absolute z-40 cursor-crosshair touch-none rounded-pill"
        style={{ left: start - TOUCH / 2, top: y - TOUCH / 2, width: TOUCH, height: TOUCH }}
      />
    </>
  )
}
