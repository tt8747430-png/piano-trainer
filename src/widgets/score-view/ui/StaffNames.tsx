import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { PIANO_STAVES } from '@/shared/lib/notation'
import type { ScoreLayout } from '@/shared/ui/score'
import type { EditPrinted } from '../model/printed'
import { useSheetLayerName } from '../model/use-layer-name'
import { ScoreTarget } from './ScoreTarget'
import { useTouchTarget } from './use-touch-target'

const REACH = 6

export function StaffNames({ layout, edit }: { layout: ScoreLayout; edit: EditPrinted }) {
  const { t } = useTranslation('editor')
  const layerName = useSheetLayerName()
  const least = useTouchTarget()
  return (layout.labels ?? []).map((label) => {
    const named =
      label.staves === 'piano'
        ? PIANO_STAVES.map((staff) => layout.staves[staff])
        : [layout.staves[label.staves]]
    const tops = named.flatMap((staff) => (staff ? [staff.top] : []))
    const bottoms = named.flatMap((staff) => (staff ? [staff.bottom] : []))
    const spanTop = Math.min(label.top, ...tops) - REACH
    const spanBottom = Math.max(label.bottom, ...bottoms) + REACH
    const short = Math.max(0, least - (spanBottom - spanTop))
    const top = spanTop - short / 2
    const height = spanBottom - spanTop + short
    const right = label.right + REACH
    const left = Math.max(0, Math.min(label.left - REACH, right - least))
    const name = label.staves === 'piano' ? t('printed.pianoStaves') : layerName(label.staves)
    return (
      <Fragment key={label.staves}>
        {edit(
          { kind: 'staff', staves: label.staves },
          <ScoreTarget
            name={name}
            box={{ left, width: Math.max(least, right - left), top, height }}
            ring={{
              left: label.left,
              top: label.top,
              width: label.right - label.left,
              height: label.bottom - label.top,
            }}
          />,
        )}
      </Fragment>
    )
  })
}
