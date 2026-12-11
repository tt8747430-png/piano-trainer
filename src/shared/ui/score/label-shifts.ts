import { createContext } from 'react'
import type { LabelShifts } from '@/shared/lib/notation'

export const NO_LABEL_SHIFTS: LabelShifts = {}

export const LabelShiftsShown = createContext<LabelShifts>(NO_LABEL_SHIFTS)

export const ChordsBetween = createContext(false)

export const TranslatedVerses = createContext<readonly number[]>([])

export const TempoLookShown = createContext<'mark' | 'approx' | 'words'>('mark')

export const TITLE_SHIFT = 'title'
export const CREDITS_SHIFT = 'credits'
export const HEAD_STEP = 4
