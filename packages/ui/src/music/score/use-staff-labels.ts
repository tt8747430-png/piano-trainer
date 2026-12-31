import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  isSingleStaff,
  shortStaffName,
  staffPlace,
  type PrintedName,
  type StaffId,
  type StaffLabels,
} from '@piano/music/notation'
import { useSameWhileEqual } from '../../use-same-while-equal'

const NO_NAMES: readonly (PrintedName | undefined)[] = []

export function useStaffLabels(
  staves: readonly StaffId[],
  names: readonly (PrintedName | undefined)[] = NO_NAMES,
  pianoName?: string,
): StaffLabels {
  const { t } = useTranslation('music')
  const single = staves.filter(isSingleStaff)
  const piano = staves.some((staff) => !isSingleStaff(staff))
  const named = single.flatMap((staff) => {
    const name = names[staffPlace(staff)]
    return name ? [[staff, name] as const] : []
  })
  const shown = useSameWhileEqual(named)
  return useMemo(
    (): StaffLabels => ({
      ...Object.fromEntries(shown),
      ...(piano
        ? {
            piano:
              pianoName === undefined
                ? { text: t('sheet.staves.piano'), short: t('sheet.staves.pianoShort') }
                : { text: pianoName, short: shortStaffName(pianoName) },
          }
        : {}),
    }),
    [t, shown, piano, pianoName],
  )
}
