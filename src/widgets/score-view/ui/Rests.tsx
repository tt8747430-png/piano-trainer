import { useTranslation } from 'react-i18next'
import { staffLayer, type Layer } from '@/entities/piece'
import type { Tick } from '@piano/music'
import { noteRef, REST, type StaffId } from '@piano/music/notation'
import type { ScoreLayout } from '@piano/ui/score'
import type { SheetGestures } from '../model/sheet-gestures'
import { barNumberAt, placeXOf } from '../model/system-bars'
import type { SystemBars } from '../model/system-music'
import { doubleTapThrough } from '../model/tap-through'
import { boxAround } from '../model/target-box'
import { AlongTargets } from './AlongTargets'
import { useLift } from './use-lift'

const REACH = 4

export function Rests({
  layout,
  system,
  chosen,
  staves,
  written,
  onPlace,
  onItemMove,
}: {
  layout: ScoreLayout
  system: SystemBars
  chosen: Tick | null
  staves: readonly Layer[]
  written: { readonly staff: StaffId; readonly tick: Tick } | null
  onPlace: SheetGestures['places']['onPlace']
  onItemMove: SheetGestures['onItemMove']
}) {
  const { t } = useTranslation('editor')
  const lift = useLift(layout, onItemMove)
  const items = (layout.rests ?? [])
    .filter((rest) => rest.tick !== written?.tick || rest.staff !== written.staff)
    .map((rest) => {
      const from = system.start + rest.tick
      const layer = staffLayer(rest.staff)
      return {
        key: `${rest.staff} ${from} ${rest.voice}`,
        target: { ref: noteRef(layer, from), part: REST },
        from,
        x: rest.left,
        box: boxAround(rest, REACH),
        name: t('printed.markAt', {
          mark: t('printed.mark.rest'),
          bar: barNumberAt(system, from),
        }),
        layer,
        voice: rest.voice,
      }
    })
  return (
    <AlongTargets
      slot="rest-target"
      items={items}
      places={[]}
      xOf={placeXOf(layout, system)}
      onMove={() => false}
      onLift={(item, by, joins) => lift(item.target, by, joins)}
      onTap={(item) => onPlace(item.from, item.layer, false, { voice: item.voice })}
      onDoubleTap={doubleTapThrough}
      chosen={(item) => item.from === chosen && staves.includes(item.layer)}
    />
  )
}
