import { createStoreContext } from '@/shared/lib'
import type { LearnerCoursesState } from './store'

const context = createStoreContext<LearnerCoursesState>('OwnLessons')

export const LearnerCoursesProvider = context.Provider
export const useDeviceCourses = context.useSelector
export const useDeviceCoursesApi = context.useStoreApi
