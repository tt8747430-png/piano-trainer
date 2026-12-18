import { createStoreContext } from '@/shared/lib'
import type { CoursesState } from './store'

const context = createStoreContext<CoursesState>('OwnLessons')

export const CoursesProvider = context.Provider
export const useCoursesState = context.useSelector
export const useCoursesApi = context.useStoreApi
