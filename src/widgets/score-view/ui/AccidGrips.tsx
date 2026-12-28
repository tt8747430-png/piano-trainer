import { useLatestCallback, zoomOf } from '@piano/ui/lib'
import { useTouchTarget } from './use-touch-target'
import { useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { staffLayer } from '@/entities/piece'
import type { Tick } from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import type { Head, ScoreLayout } from '@piano/ui/score'
import type { SheetGestures } from '../model/sheet-gestures'
import type { SystemBars } from '../model/system-music'
import { isTap, tapUnder } from '../model/tap-through'
import { useScoreDrag } from '../model/use-score-drag'

const OFF = 12

interface Held {
  readonly id: string
  readonly dx: number
  readonly dy: number
}

const accidOf = (head: Head) => document.getElementById(head.id)?.querySelector('g.accid')

export function AccidGrips({
  layout,
  system,
  caret,
  staff,
  onAccidOff,
}: {
  layout: ScoreLayout
  system: SystemBars
  caret: Tick
  staff: StaffId
  onAccidOff: SheetGestures['onAccidOff']
}) {
  const drag = useScoreDrag()
  const touch = useTouchTarget()
  const { t } = useTranslation('editor')
  const offNow = useLatestCallback(onAccidOff)
  const [held, setHeld] = useState<Held | null>(null)
  const heads = (layout.heads ?? []).filter(
    (head) => head.staff === staff && head.tick === caret && head.accid && head.midi !== undefined,
  )
  if (heads.length === 0) return null
  const grab = (head: Head) => (event: PointerEvent<HTMLSpanElement>) => {
    const key = head.midi
    if (event.button !== 0 || key === undefined) return
    event.stopPropagation()
    event.preventDefault()
    const zoom = zoomOf(event.currentTarget)
    const x = event.clientX
    const y = event.clientY
    const glyph = accidOf(head)
    const by = (moved: globalThis.PointerEvent) => ({
      dx: (moved.clientX - x) / zoom,
      dy: (moved.clientY - y) / zoom,
    })
    drag(
      event,
      (moved) => {
        glyph?.setAttribute('opacity', '0.3')
        setHeld({ id: head.id, ...by(moved) })
      },
      (ended) => {
        if (isTap({ clientX: x, clientY: y }, ended)) return tapUnder(ended)
        const { dx, dy } = by(ended)
        if (Math.hypot(dx, dy) < OFF) return
        offNow(staffLayer(staff), system.start + caret, key)
      },
      () => {
        glyph?.removeAttribute('opacity')
        setHeld(null)
      },
    )
  }
  return (
    <>
      {heads.map((head) => {
        const accid = head.accid
        if (!accid) return null
        const width = accid.right - accid.left
        const height = accid.bottom - accid.top
        const middle = (accid.left + accid.right) / 2
        const left = middle - Math.max(width, touch) / 2
        const moving = held?.id === head.id ? held : null
        return (
          <span key={head.id}>
            {moving ? (
              <span
                aria-hidden
                className="pointer-events-none absolute z-score-grip rounded-control border border-dashed border-chosen-edge"
                style={{
                  left: accid.left + moving.dx - 2,
                  top: accid.top + moving.dy - 2,
                  width: width + 4,
                  height: height + 4,
                }}
              />
            ) : null}
            <span
              role="presentation"
              title={t('accidOff')}
              data-slot="accid-grip"
              onPointerDown={grab(head)}
              className="absolute z-score-grip cursor-grab touch-none rounded-control active:cursor-grabbing"
              style={{
                left,
                top: (accid.top + accid.bottom) / 2 - Math.max(height, touch) / 2,
                width: Math.min(Math.max(width, touch), head.left - left),
                height: Math.max(height, touch),
              }}
            />
          </span>
        )
      })}
    </>
  )
}
