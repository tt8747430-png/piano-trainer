import { createStoreContext } from '@/shared/lib'
import type { PersonalPatternsState } from './personal/store'

const context = createStoreContext<PersonalPatternsState>('PatternsState')

export const PatternsStateProvider = context.Provider
export const usePatternsState = context.useSelector
export const usePatternsStateApi = context.useStoreApi
