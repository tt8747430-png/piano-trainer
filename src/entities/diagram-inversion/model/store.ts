import type { StoreApi } from 'zustand/vanilla'
import { createSavedStore, isRecord, savedObject, type SavingOptions } from '@/shared/lib'
import { isInversion, readChordSymbol } from '@/shared/lib/music'
import { latestPieces, type ChosenInversions, type PieceInversions } from './chosen'
import { DIAGRAM_INVERSIONS_STEPS } from './steps'

export const DIAGRAM_INVERSIONS_STORAGE_KEY = 'pt-diagram-inversions'
export const DIAGRAM_INVERSIONS_VERSION = 2

export interface DiagramInversionsState {
  readonly pieces: PieceInversions
}

export type DiagramInversionsStore = StoreApi<DiagramInversionsState>

export const createDiagramInversionsStore = (saving: SavingOptions = {}): DiagramInversionsStore =>
  createSavedStore(
    {
      key: DIAGRAM_INVERSIONS_STORAGE_KEY,
      version: DIAGRAM_INVERSIONS_VERSION,
      initial: { pieces: {} },
      read: sanitize,
      steps: DIAGRAM_INVERSIONS_STEPS,
    },
    saving,
  )

function chosenOf(saved: unknown): ChosenInversions {
  if (!isRecord(saved)) return {}
  return Object.fromEntries(
    Object.entries(saved).flatMap(([symbol, inversion]) =>
      readChordSymbol(symbol) !== null && isInversion(inversion) ? [[symbol, inversion]] : [],
    ),
  )
}

function sanitize(persisted: unknown): DiagramInversionsState {
  const saved = savedObject<DiagramInversionsState>(persisted).pieces
  return {
    pieces: latestPieces(
      Object.entries(isRecord(saved) ? saved : {}).flatMap(([pieceId, chords]) => {
        const chosen = chosenOf(chords)
        return pieceId !== '' && Object.keys(chosen).length > 0 ? [[pieceId, chosen] as const] : []
      }),
    ),
  }
}
