import { useRef, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { STAFF_SPACE } from '@/entities/piece'
import { GRIP_HOOK, zoomOf } from '@piano/ui/lib'
import { spaceOf, type ScoreLayout } from '@piano/ui/score'
import type { SheetGestures } from '../model/sheet-gestures'
import { stackedStaves } from '../model/stacked-staves'

const GRIP = 12

export function StaffGaps({
  layout,
  gap,
  onSpace,
}: {
  layout: ScoreLayout
  gap: number
  onSpace: SheetGestures['onSpace']
}) {
  const { t } = useTranslation('editor')
  const held = useRef<{
    readonly y: number
    readonly start: number
    readonly shown: number
    readonly moved: boolean
  } | null>(null)
  const staves = stackedStaves(layout)
  const tops = staves.slice(1).map((lower, index) => {
    const above = staves[index]?.bottom ?? lower.top
    const words = (layout.syllables ?? [])
      .filter((syllable) => syllable.top >= above && syllable.bottom <= lower.top)
      .reduce((lowest, syllable) => Math.max(lowest, syllable.bottom), above)
    return (words + lower.top - GRIP) / 2
  })
  const letGo = () => {
    held.current = null
  }
  const grab = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return
    event.currentTarget.setPointerCapture(event.pointerId)
    held.current = { y: event.clientY, start: gap, shown: gap, moved: false }
  }
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const from = held.current
    if (!from) return
    const zoom = zoomOf(event.currentTarget, event.currentTarget.getBoundingClientRect())
    const moved = (event.clientY - from.y) / zoom / spaceOf(layout)
    const stepped = from.start + Math.round(moved / STAFF_SPACE.step) * STAFF_SPACE.step
    const spaces = Math.min(STAFF_SPACE.max, Math.max(STAFF_SPACE.min, stepped))
    if (spaces === from.shown) return
    onSpace(spaces, from.moved)
    held.current = { ...from, shown: spaces, moved: true }
  }
  return tops.map((top, index) => (
    <div
      key={index}
      aria-hidden
      data-slot="staff-gap"
      {...GRIP_HOOK.on()}
      title={t('sheet.staffGap')}
      className="absolute z-score-target cursor-row-resize"
      style={{ left: 0, width: layout.width, top, height: GRIP }}
      onPointerDown={grab}
      onPointerMove={move}
      onPointerUp={letGo}
      onPointerCancel={letGo}
    />
  ))
}
