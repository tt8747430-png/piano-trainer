import { createContext, useMemo } from 'react'
import { staffNamingOf } from '@/entities/piece'
import { systemLabels, type StaffLabels, type StaffNaming } from '@/shared/lib/notation'

export const StaffNamesShown = createContext<StaffNaming | undefined>(undefined)

export interface SystemNames {
  readonly first: StaffLabels
  readonly later: StaffLabels
}

export function useSystemNames(
  labels: StaffLabels,
  staffNames: StaffNaming | undefined,
): SystemNames {
  const { first, later } = staffNamingOf(staffNames && { staffNames }, Object.keys(labels).length)
  return useMemo(
    () => ({ first: systemLabels(labels, first), later: systemLabels(labels, later) }),
    [labels, first, later],
  )
}
