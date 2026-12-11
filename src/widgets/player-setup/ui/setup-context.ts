import { createContext, use } from 'react'
import type { AccompanimentChoice, PatternFit } from '@/entities/pattern'
import type { FigureChange } from '../model/setup-params'

export type SetupPage = 'pattern' | 'patternFilter' | 'rh' | 'lh' | (string & {})

interface SetupContextValue {
  readonly figures: AccompanimentChoice
  readonly fit: PatternFit
  openPage(page: SetupPage): void
  onFigures(change: FigureChange): void
}

export const SetupContext = createContext<SetupContextValue | null>(null)

export function useSetup(): SetupContextValue {
  const setup = use(SetupContext)
  if (!setup) throw new Error('A Setup row is used inside PlayerSetup')
  return setup
}
