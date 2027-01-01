import type { PointerEvent as Press } from 'react'
import { useTranslation } from 'react-i18next'
import { STAFF_SPACE } from '@/entities/piece'
import { GRIP_HOOK } from '@piano/ui/lib'
import { spaceOf, type ScoreLayout } from '@piano/ui/score'
import type { SheetGestures } from '../model/sheet-gestures'
import { stackedStaves } from '../model/stacked-staves'
import { useScoreDrag } from '../model/use-score-drag'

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
  const drag = useScoreDrag()
  const staves = stackedStaves(layout)
  const tops = staves.slice(1).map((lower, index) => {
    const above = staves[index]?.bottom ?? lower.top
    const words = (layout.syllables ?? [])
      .filter((syllable) => syllable.top >= above && syllable.bottom <= lower.top)
      .reduce((lowest, syllable) => Math.max(lowest, syllable.bottom), above)
    return (words + lower.top - GRIP) / 2
  })
  const grab = (press: Press<HTMLDivElement>) => {
    if (press.button !== 0 || press.pointerType === 'touch') return
    let shown = gap
    let joins = false
    drag(press, {
      move: ({ dy }) => {
        const moved = dy / spaceOf(layout)
        const stepped = gap + Math.round(moved / STAFF_SPACE.step) * STAFF_SPACE.step
        const spaces = Math.min(STAFF_SPACE.max, Math.max(STAFF_SPACE.min, stepped))
        if (spaces === shown) return
        onSpace(spaces, joins)
        shown = spaces
        joins = true
      },
    })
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
    />
  ))
}
