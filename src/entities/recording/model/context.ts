import { createStoreContext } from '@/shared/lib'
import type { RecordingsState } from './store'

const context = createStoreContext<RecordingsState>('Recordings')

export const RecordingsStoreProvider = context.Provider
export const useRecordings = context.useSelector
export const useRecordingsStoreApi = context.useStoreApi
