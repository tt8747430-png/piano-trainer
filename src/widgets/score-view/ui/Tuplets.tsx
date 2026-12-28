import type { PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { staffLayer } from '@/entities/piece'
import { TUPLET_WORDS } from '@/features/edit-score'
import { zoomOf } from '@piano/ui/lib'
import type { Tick } from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import type { ScoreLayout } from '@piano/ui/score'
import type { SheetGestures } from '../model/sheet-gestures'
import { barNumberAt } from '../model/system-bars'
import type { SystemBars } from '../model/system-music'
import { leftToScroll } from '../model/tap-through'
import { around } from '../model/target-box'
import { useScoreDrag } from '../model/use-score-drag'
import { ScoreTarget } from './ScoreTarget'

const REACH = 6

type Tuplet = NonNullable<ScoreLayout['tuplets']>[number]

export function Tuplets({
  layout,
  system,
  caret,
  onPlace,
  onSide,
}: {
  layout: ScoreLayout
  system: SystemBars
  caret: { readonly staff: StaffId; readonly tick: Tick } | null
  onPlace: SheetGestures['places']['onPlace']
  onSide: SheetGestures['onTupletSide']
}) {
  const { t } = useTranslation('editor')
  const drag = useScoreDrag()
  const grab = (group: Tuplet, chosen: boolean) => (event: PointerEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    if (event.button !== 0 || leftToScroll(event, chosen)) return
    const heads = (layout.heads ?? []).filter(
      (head) => head.staff === group.staff && head.tick >= group.from && head.tick <= group.last,
    )
    if (heads.length === 0) return
    const highest = Math.min(...heads.map((head) => head.top))
    const lowest = Math.max(...heads.map((head) => head.bottom))
    const above = group.bottom <= highest
    const zoom = zoomOf(event.currentTarget, event.currentTarget.getBoundingClientRect())
    const y = event.clientY
    drag(
      event,
      () => undefined,
      (ended) => {
        const end = (group.top + group.bottom) / 2 + (ended.clientY - y) / zoom
        if (above ? end > lowest : end < highest)
          onSide(staffLayer(group.staff), system.start + group.from, above ? 'below' : 'above')
      },
    )
  }
  return (layout.tuplets ?? []).map((group) => {
    const chosen =
      caret?.staff === group.staff && caret.tick >= group.from && caret.tick <= group.last
    return (
      <ScoreTarget
        key={`${group.staff} ${group.from}`}
        name={t('printed.markAt', {
          mark: t(`tuplets.${TUPLET_WORDS[group.num]}`),
          bar: barNumberAt(system, system.start + group.from),
        })}
        box={around(group, REACH)}
        data-slot="tuplet-target"
        drags={chosen}
        onPointerDown={grab(group, chosen)}
        onClick={(event) => {
          event.stopPropagation()
          onPlace(system.start + group.from, staffLayer(group.staff), false)
          onPlace(system.start + group.last, staffLayer(group.staff), true)
        }}
      />
    )
  })
}
