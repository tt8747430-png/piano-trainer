import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  isSingleStaff,
  staffPlace,
  type PrintedName,
  type StaffId,
  type StaffLabels,
} from '@/shared/lib/notation'
import { useSameWhileEqual } from '../use-same-while-equal'

const NO_NAMES: readonly (PrintedName | undefined)[] = []

export function useStaffLabels(
  staves: readonly StaffId[],
  names: readonly (PrintedName | undefined)[] = NO_NAMES,
  pianoAlone = false,
): StaffLabels {
  const { t } = useTranslation('music')
  const single = staves.filter(isSingleStaff)
  const piano = staves.some((staff) => !isSingleStaff(staff)) && (pianoAlone || single.length > 0)
  const named = single.flatMap((staff) => {
    const name = names[staffPlace(staff)]
    return name ? [[staff, name] as const] : []
  })
  const shown = useSameWhileEqual(named)
  return useMemo(
    (): StaffLabels => ({
      ...Object.fromEntries(shown),
      ...(piano
        ? { piano: { text: t('sheet.staves.piano'), short: t('sheet.staves.pianoShort') } }
        : {}),
    }),
    [t, shown, piano],
  )
}
