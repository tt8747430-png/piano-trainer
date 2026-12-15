import { createStoreContext } from '@/shared/lib'
import type { HistoryState } from './history'
import type { PiecesState } from './store'

const context = createStoreContext<PiecesState>('Pieces')

export const PiecesStoreProvider = context.Provider
export const usePieces = context.useSelector
export const usePiecesStoreApi = context.useStoreApi

const history = createStoreContext<HistoryState>('History')

export const HistoryStoreProvider = history.Provider
export const useHistory = history.useSelector
export const useHistoryStoreApi = history.useStoreApi
