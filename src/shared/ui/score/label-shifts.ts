import { createContext } from 'react'
import type { LabelShifts } from '@/shared/lib/notation'

export const NO_LABEL_SHIFTS: LabelShifts = {}

export const LabelShiftsShown = createContext<LabelShifts>(NO_LABEL_SHIFTS)
