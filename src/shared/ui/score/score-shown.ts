import { createContext } from 'react'
import type { Moves } from '@/shared/lib/notation'
import type { BarNumberLook } from './bar-labels'

export const NO_MOVES: Moves = {}

export const MovesShown = createContext<Moves>(NO_MOVES)

export const ChordsBetween = createContext(false)

export const TranslatedVerses = createContext<readonly number[]>([])

export const TempoLookShown = createContext<'mark' | 'approx' | 'words'>('mark')

export const BarNumbersShown = createContext<BarNumberLook>({ numbering: 'system', frame: 'none' })

export const HEAD_STEP = 4
