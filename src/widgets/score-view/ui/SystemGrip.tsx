import type { PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { SYSTEM_ROOM } from '@/entities/piece'
import { cn } from '@piano/ui/lib'
import { spaceOf, type ScoreLayout } from '@piano/ui/score'
import type { SheetGestures } from '../model/sheet-gestures'
import { stackedStaves } from '../model/stacked-staves'
import type { SystemBars } from '../model/system-music'
import { leftToScroll } from '../model/tap-through'
import { useScoreDrag } from '../model/use-score-drag'
import { useHandleReach } from './use-handle-reach'
import { useTouchTarget } from './use-touch-target'

export function SystemGrip({
  layout,
  system,
  chosen,
  onSystemMove,
}: {
  layout: ScoreLayout
  system: SystemBars
  chosen: boolean
  onSystemMove: SheetGestures['onSystemMove']
}) {
  const { t } = useTranslation('editor')
  const least = useTouchTarget()
  const reach = useHandleReach(least)
  const drag = useScoreDrag()
  const staves = stackedStaves(layout)
  const first = staves[0]
  const last = staves.at(-1)
  const opening = system.bars[0]
  if (!first || !last || !opening) return null
  const room = opening.bar.systemRoom ?? 0
  const grab = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    if (leftToScroll(event, chosen)) return
    let shown = room
    let joins = false
    drag(event, {
      move: ({ dy }) => {
        const { step, min, max } = SYSTEM_ROOM
        const wanted = room + Math.round(dy / spaceOf(layout) / step) * step
        const next = Math.min(max, Math.max(min, wanted))
        if (next === shown) return
        onSystemMove(opening.index, next, joins)
        shown = next
        joins = true
      },
    })
  }
  return (
    <span
      aria-hidden
      title={t('printed.systemMove')}
      data-slot="system-grip"
      className={cn(
        'group absolute z-score-target grid cursor-ns-resize place-items-center',
        chosen && 'touch-none',
      )}
      style={{
        left: -(least + reach) / 2,
        top: first.top,
        width: reach,
        height: last.bottom - first.top,
      }}
      onPointerDown={grab}
    >
      <span
        aria-hidden
        className={cn(
          'h-8 w-1 rounded-control bg-chosen-edge opacity-0 transition-opacity group-hover:opacity-100',
          room !== 0 && chosen && 'opacity-100',
        )}
      />
    </span>
  )
}
