import { createStoreContext } from '@/shared/lib'
import type { DeviceCoursesState } from './store'

const context = createStoreContext<DeviceCoursesState>('OwnLessons')

export const DeviceCoursesProvider = context.Provider
export const useDeviceCourses = context.useSelector
export const useDeviceCoursesApi = context.useStoreApi
