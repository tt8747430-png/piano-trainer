import { createStoreContext } from '@/shared/lib'
import type { VoicingsState } from './store'

const context = createStoreContext<VoicingsState>('Voicings')

export const VoicingsStoreProvider = context.Provider
export const useVoicings = context.useSelector
export const useVoicingsStoreApi = context.useStoreApi
