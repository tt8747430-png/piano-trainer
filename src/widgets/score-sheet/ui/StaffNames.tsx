import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { PIANO_STAVES } from '@/shared/lib/notation'
import type { ScoreLayout } from '@/shared/ui/score'
import { TOUCH_TARGET, type EditPrinted } from '../model/printed'
import { useSheetLayerName } from '../model/use-layer-name'

const REACH = 6

export function StaffNames({ layout, edit }: { layout: ScoreLayout; edit: EditPrinted }) {
  const { t } = useTranslation('editor')
  const layerName = useSheetLayerName()
  return (layout.labels ?? []).map((label) => {
    const named =
      label.staves === 'piano'
        ? PIANO_STAVES.map((staff) => layout.staves[staff])
        : [layout.staves[label.staves]]
    const tops = named.flatMap((staff) => (staff ? [staff.top] : []))
    const bottoms = named.flatMap((staff) => (staff ? [staff.bottom] : []))
    const spanTop = Math.min(label.top, ...tops) - REACH
    const spanBottom = Math.max(label.bottom, ...bottoms) + REACH
    const short = Math.max(0, TOUCH_TARGET - (spanBottom - spanTop))
    const top = spanTop - short / 2
    const height = spanBottom - spanTop + short
    const name = label.staves === 'piano' ? t('printed.pianoStaves') : layerName(label.staves)
    return (
      <Fragment key={label.staves}>
        {edit(
          { kind: 'staff', staves: label.staves },
          <button
            type="button"
            tabIndex={-1}
            aria-label={name}
            title={name}
            className="absolute z-30 cursor-pointer rounded-control transition-colors duration-200 ease-out hover:bg-foreground/5"
            style={{
              left: Math.max(0, label.left - REACH),
              width: label.right + REACH - Math.max(0, label.left - REACH),
              top,
              height,
            }}
          />,
        )}
      </Fragment>
    )
  })
}
