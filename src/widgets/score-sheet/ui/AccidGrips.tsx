import { useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { staffLayer, type NoteLayer } from '@/features/score-editor'
import { followPointer, useLatestCallback } from '@/shared/lib'
import type { Midi, Tick } from '@/shared/lib/music'
import type { StaffId } from '@/shared/lib/notation'
import type { Head, ScoreLayout } from '@/shared/ui/score'
import type { SheetLineBars } from '../model/line-music'

const TOUCH = 24
const OFF = 12

type Held = { readonly id: string; readonly dx: number; readonly dy: number }

const accidOf = (head: Head) => document.getElementById(head.id)?.querySelector('g.accid')

export function AccidGrips({
  layout,
  line,
  caret,
  staff,
  onAccidOff,
}: {
  layout: ScoreLayout
  line: SheetLineBars
  caret: Tick
  staff: StaffId
  onAccidOff: (layer: NoteLayer, at: Tick, key: Midi) => void
}) {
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
    const box = event.currentTarget.getBoundingClientRect()
    const laid = event.currentTarget.offsetWidth
    const zoom = laid > 0 && box.width > 0 ? box.width / laid : 1
    const x = event.clientX
    const y = event.clientY
    const glyph = accidOf(head)
    const by = (moved: globalThis.PointerEvent) => ({
      dx: (moved.clientX - x) / zoom,
      dy: (moved.clientY - y) / zoom,
    })
    followPointer(
      (moved) => {
        glyph?.setAttribute('opacity', '0.3')
        setHeld({ id: head.id, ...by(moved) })
      },
      (ended) => {
        glyph?.removeAttribute('opacity')
        setHeld(null)
        const { dx, dy } = by(ended)
        if (ended.type === 'pointercancel' || Math.hypot(dx, dy) < OFF) return
        offNow(staffLayer(staff), line.start + caret, key)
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
        const moving = held?.id === head.id ? held : null
        return (
          <span key={head.id}>
            {moving ? (
              <span
                aria-hidden
                className="pointer-events-none absolute z-40 rounded-control border border-dashed border-ring"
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
              className="absolute z-40 cursor-grab touch-none rounded-control active:cursor-grabbing"
              style={{
                left: (accid.left + accid.right) / 2 - Math.max(width, TOUCH) / 2,
                top: (accid.top + accid.bottom) / 2 - Math.max(height, TOUCH) / 2,
                width: Math.max(width, TOUCH),
                height: Math.max(height, TOUCH),
              }}
            />
          </span>
        )
      })}
    </>
  )
}
