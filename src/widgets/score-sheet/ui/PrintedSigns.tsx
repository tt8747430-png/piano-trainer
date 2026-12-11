import { Fragment, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { staffLayer } from '@/features/score-editor'
import { hasFinePointer } from '@/shared/lib'
import { barNumber } from '@/shared/lib/music'
import type { StaffId } from '@/shared/lib/notation'
import type { ScoreLayout } from '@/shared/ui/score'
import { headTargets, signTargets, type EditPrinted, type Printed } from '../model/printed'
import { useSheetLayerName } from '../model/use-layer-name'
import { useDragAlong } from './use-drag-along'

export function PrintedSigns({
  layout,
  bars,
  pickup,
  keyless,
  edit,
  onClefMove,
}: {
  onClefMove?: ((staff: StaffId, from: number, to: number, joins: boolean) => boolean) | undefined
  layout: ScoreLayout
  bars: readonly number[]
  pickup: boolean
  keyless: boolean
  edit: EditPrinted
}) {
  const { t } = useTranslation('editor')
  const layerName = useSheetLayerName()
  const [touch] = useState(() => !hasFinePointer())
  const name = (printed: Printed) => {
    const bar = barNumber('bar' in printed ? printed.bar : 0, pickup)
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
  })
  const signs = signTargets(layout, bars, keyless)
  const targets = touch && bars[0] !== undefined ? headTargets(signs, bars[0]) : signs
  return targets.map(({ printed, box, staff }) => (
    <Fragment key={`${printed.kind} ${staff} ${'bar' in printed ? printed.bar : ''}`}>
      {edit(
        printed,
        <button
          type="button"
          tabIndex={-1}
          aria-label={name(printed)}
          title={name(printed)}
          onPointerDown={
            onClefMove && printed.kind === 'clef' && printed.bar > 0
              ? drag({ from: printed.bar, x: barX(printed.bar), staff: printed.staff })
              : undefined
          }
          className="absolute z-30 cursor-pointer rounded-control transition-colors duration-200 ease-out hover:bg-foreground/5"
          style={{
            left: box.left,
            top: box.top,
            width: box.right - box.left,
            height: box.bottom - box.top,
          }}
        />,
      )}
    </Fragment>
  ))
}
