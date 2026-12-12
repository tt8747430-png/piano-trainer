import { createContext, use } from 'react'
import type { ChosenInversions } from '@/entities/diagram-inversion'
import type { Inversion } from '@/shared/lib/music'

export interface PieceInversionChoice {
  readonly chosen: ChosenInversions
  choose(
    symbol: string,
    inversion: { readonly chosen: Inversion; readonly folded: Inversion },
  ): void
}

export const PieceInversionsContext = createContext<PieceInversionChoice | null>(null)

export const usePieceInversions = (): PieceInversionChoice | null => use(PieceInversionsContext)
