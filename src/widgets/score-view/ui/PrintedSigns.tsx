import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { staffLayer } from '@/entities/piece'
import { hasFinePointer } from '@/shared/lib'
import type { StaffId } from '@piano/music/notation'
import type { ScoreLayout } from '@piano/ui/score'
import { headTargets, signTargets, type Printed } from '../model/printed'
import type { SheetGestures } from '../model/sheet-gestures'
import { barNumberOf } from '../model/system-bars'
import type { SystemBars } from '../model/system-music'
import { useSheetLayerName } from '@/features/edit-score'
import { useDragAlong } from './use-drag-along'
import { PrintedEdit } from './PrintedEdit'
import { ScoreTarget } from './ScoreTarget'
import { boxAround } from '../model/target-box'
import { useTouchTarget } from './use-touch-target'

export function PrintedSigns({
  layout,
  system,
  keyless,
  caretBar,
  onClefMove,
}: {
  layout: ScoreLayout
  system: SystemBars
  keyless: boolean
  caretBar: number | undefined
  onClefMove: SheetGestures['onClefMove']
}) {
  const { t } = useTranslation('editor')
  const layerName = useSheetLayerName()
  const [touch] = useState(() => !hasFinePointer())
  const name = (printed: Printed) => {
    const bar = barNumberOf(system, 'bar' in printed ? printed.bar : 0)
    if (printed.kind === 'clef')
      return t('printed.clefAt', { staff: layerName(staffLayer(printed.staff)), bar })
    if (printed.kind === 'signs')
      return t('printed.signsAt', { staff: layerName(staffLayer(printed.staff)), bar })
    return printed.kind === 'time' ? t('printed.timeAt', { bar }) : t('printed.keyAt', { bar })
  }
  const bars = system.bars.map((placed) => placed.index)
  const barX = (bar: number) => layout.measures[bars.indexOf(bar)]?.x ?? 0
  const drag = useDragAlong<{ from: number; x: number; staff: StaffId }>({
    places: bars,
    xOf: barX,
    onMove: (item, to, joins) => onClefMove(item.staff, item.from, to, joins),
    chosen: (item) => item.from === caretBar,
  })
  const least = useTouchTarget()
  const signs = signTargets(layout, bars, keyless)
  const targets = touch && bars[0] !== undefined ? headTargets(signs, bars[0], least) : signs
  return targets.map(({ printed, box, staff }) => (
    <PrintedEdit
      key={`${printed.kind} ${staff} ${'bar' in printed ? printed.bar : ''}`}
      printed={printed}
      trigger={
        <ScoreTarget
          name={name(printed)}
          box={boxAround(box)}
          onPointerDown={
            printed.kind === 'clef' && printed.bar > 0
              ? drag({ from: printed.bar, x: barX(printed.bar), staff: printed.staff })
              : undefined
          }
        />
      }
    />
  ))
}
