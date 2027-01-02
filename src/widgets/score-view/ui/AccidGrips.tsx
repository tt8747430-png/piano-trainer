import { SLOT_HOOK, useLatestCallback } from '@piano/ui/lib'
import { useHandleReach } from './use-handle-reach'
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

const accidOf = (grip: Element, head: Head) =>
  grip.closest(SLOT_HOOK.is('sheet-system'))?.querySelector(`#${CSS.escape(head.id)} g.accid`)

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
  const reach = useHandleReach(useTouchTarget())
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
    const glyph = accidOf(event.currentTarget, head)
    drag(event, {
      move: ({ dx, dy }) => {
        glyph?.setAttribute('opacity', '0.3')
        setHeld({ id: head.id, dx, dy })
      },
      drop: ({ dx, dy, event: ended }) => {
        if (isTap(event, ended)) return tapUnder(ended)
        if (Math.hypot(dx, dy) < OFF) return
        offNow(staffLayer(staff), system.start + caret, key)
      },
      finish: () => {
        glyph?.removeAttribute('opacity')
        setHeld(null)
      },
    })
  }
  return (
    <>
      {heads.map((head) => {
        const accid = head.accid
        if (!accid) return null
        const width = accid.right - accid.left
        const height = accid.bottom - accid.top
        const middle = (accid.left + accid.right) / 2
        const left = middle - Math.max(width, reach) / 2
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
                top: (accid.top + accid.bottom) / 2 - Math.max(height, reach) / 2,
                width: Math.min(Math.max(width, reach), head.left - left),
                height: Math.max(height, reach),
              }}
            />
          </span>
        )
      })}
    </>
  )
}
