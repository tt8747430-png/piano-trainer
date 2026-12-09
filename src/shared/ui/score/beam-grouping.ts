import { createContext } from 'react'
import type { BeamGrouping } from '@/shared/lib/notation'

export const BeamGroupingStyle = createContext<BeamGrouping>('meter')
