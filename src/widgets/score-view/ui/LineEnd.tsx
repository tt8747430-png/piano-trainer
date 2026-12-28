import type { PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, zoomOf } from '@piano/ui/lib'
import { spaceOf, type ScoreLayout } from '@piano/ui/score'
import type { SheetGestures } from '../model/sheet-gestures'
import { stackedStaves } from '../model/stacked-staves'
import { systemEnd, type SystemBars } from '../model/system-music'
import { leftToScroll } from '../model/tap-through'
import { useScoreDrag } from '../model/use-score-drag'
import { useTouchTarget } from './use-touch-target'

export function LineEnd({
  layout,
  system,
  chosen,
  onLineEnd,
}: {
  layout: ScoreLayout
  system: SystemBars
  chosen: boolean
  onLineEnd: SheetGestures['onLineEnd']
}) {
  const { t } = useTranslation('editor')
  const least = useTouchTarget()
  const drag = useScoreDrag()
  const staves = stackedStaves(layout)
  const first = staves[0]
  const last = staves.at(-1)
  if (!first || !last) return null
  const space = spaceOf(layout)
  const drop = (dx: number) => {
    const end = systemEnd(system)
    if (dx > least) {
      onLineEnd('pull', end, end)
      return
    }
    let room = -dx
    let moved = 0
    for (const measure of layout.measures.toReversed()) {
      if (room < measure.width / 2 || moved >= system.bars.length - 1) break
      room -= measure.width
      moved += 1
    }
    const from = system.bars[system.bars.length - moved]
    if (moved > 0 && from) onLineEnd('push', from.start, end)
  }
  const grab = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    if (leftToScroll(event, chosen)) return
    const x = event.clientX
    const zoom = zoomOf(event.currentTarget, event.currentTarget.getBoundingClientRect())
    drag(
      event,
      () => undefined,
      (ended) => drop((ended.clientX - x) / zoom),
    )
  }
  return (
    <span
      aria-hidden
      title={t('printed.systemEnd')}
      data-slot="line-end"
      className={cn(
        'group absolute z-score-target grid cursor-ew-resize place-items-center',
        chosen && 'touch-none',
      )}
      style={{
        left: layout.width - least / 2,
        top: first.top - space,
        width: least,
        height: last.bottom - first.top + 2 * space,
      }}
      onPointerDown={grab}
    >
      <span
        aria-hidden
        className="h-8 w-1 rounded-control opacity-0 transition-opacity group-hover:opacity-100 bg-chosen-edge"
      />
    </span>
  )
}
