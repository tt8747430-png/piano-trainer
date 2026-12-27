import { Fragment, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { staffLayer } from '@/entities/piece'
import { hasFinePointer } from '@/shared/lib'
import { printedBarNumber } from '@/shared/lib/music'
import type { StaffId } from '@/shared/lib/notation'
import type { ScoreLayout } from '@/shared/ui/score'
import { headTargets, signTargets, type EditPrinted, type Printed } from '../model/printed'
import { useSheetLayerName } from '@/features/edit-score'
import { useDragAlong } from './use-drag-along'
import { ScoreTarget } from './ScoreTarget'
import { around } from '../model/target-box'
import { useTouchTarget } from './use-touch-target'

export function PrintedSigns({
  layout,
  bars,
  pickup,
  numbers,
  keyless,
  edit,
  chosenBar,
  onClefMove,
}: {
  onClefMove?: ((staff: StaffId, from: number, to: number, joins: boolean) => boolean) | undefined
  layout: ScoreLayout
  bars: readonly number[]
  pickup: boolean
  numbers: readonly number[]
  keyless: boolean
  edit: EditPrinted
  chosenBar: (bar: number) => boolean
}) {
  const { t } = useTranslation('editor')
  const layerName = useSheetLayerName()
  const [touch] = useState(() => !hasFinePointer())
  const name = (printed: Printed) => {
    const index = 'bar' in printed ? printed.bar : 0
    const bar = numbers[index] ?? printedBarNumber([], index, pickup)
    if (printed.kind === 'clef')
      return t('printed.clefAt', { staff: layerName(staffLayer(printed.staff)), bar })
    if (printed.kind === 'signs')
      return t('printed.signsAt', { staff: layerName(staffLayer(printed.staff)), bar })
    return printed.kind === 'time' ? t('printed.timeAt', { bar }) : t('printed.keyAt', { bar })
  }
  const barX = (bar: number) => layout.measures[bars.indexOf(bar)]?.x ?? 0
  const drag = useDragAlong<{ from: number; x: number; staff: StaffId }>({
    places: bars,
    xOf: barX,
    onMove: (item, to, joins) => onClefMove?.(item.staff, item.from, to, joins) ?? false,
    chosen: (item) => chosenBar(item.from),
  })
  const least = useTouchTarget()
  const signs = signTargets(layout, bars, keyless)
  const targets = touch && bars[0] !== undefined ? headTargets(signs, bars[0], least) : signs
  return targets.map(({ printed, box, staff }) => (
    <Fragment key={`${printed.kind} ${staff} ${'bar' in printed ? printed.bar : ''}`}>
      {edit(
        printed,
        <ScoreTarget
          name={name(printed)}
          box={around(box)}
          onPointerDown={
            onClefMove && printed.kind === 'clef' && printed.bar > 0
              ? drag({ from: printed.bar, x: barX(printed.bar), staff: printed.staff })
              : undefined
          }
        />,
      )}
    </Fragment>
  ))
}
