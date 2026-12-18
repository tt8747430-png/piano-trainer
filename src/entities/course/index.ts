export {
  blankCourse,
  COURSE_WEEKS,
  courseLessonStep,
  courseRecord,
  SHELVES,
  type Course,
  type CourseRecord,
  type CourseSaved,
  type Shelf,
} from './model/types'
export {
  allCourses,
  courseById,
  courseIds,
  courseLesson,
  coursesOn,
  courseStepIds,
  coursesAbout,
  isBundledCourse,
  nextCourseLesson,
  pieceStage,
} from './model/selectors'
export { COURSE_ORDER_ID } from './model/order'
export {
  courseOrderSchema,
  courseRecordSchema,
  parseCourseOrder,
  parseCourseOrderDraft,
  parseCourseRecord,
  parseCourseRecordDraft,
  type CourseOrder,
} from './model/course-schema'
export {
  compileCatalog,
  compileCourse,
  decompileCatalog,
  decompileCourse,
} from './model/course-source'
export { coursePaint, SHELF_PAINT } from './ui/course-look'
export { useStepTitle } from './ui/use-step-title'

export {
  isDeviceCourseId,
  isDeviceLessonId,
  MOST_DEVICE_ITEMS,
  DEFAULT_COURSE_LOOK,
  COURSE_LINE_MAX,
  ITEM_NAME_MAX,
  deviceCourseId,
  deviceLessonId,
  keptName,
  keptLine,
  keptText,
  bothLanguages,
  type OwnCourse,
  type DeviceCourseId,
  type DeviceLessonId,
} from './model/device/types'
export {
  createDeviceCoursesStore,
  DEVICE_COURSES_STORAGE_KEY,
  DEVICE_COURSES_VERSION,
  type DeviceCoursesStore,
} from './model/device/store'
export {
  deviceCourse,
  deviceCourseLessons,
  selectDeviceCourse,
  selectDeviceCourses,
  selectDeviceLesson,
  selectDeviceLessons,
  type CourseLesson,
} from './model/device/selectors'
export {
  DeviceCoursesProvider,
  useDeviceCourses,
  useDeviceCoursesApi,
} from './model/device/context'
export {
  courseTemplates,
  parseTemplate,
  templateSchema,
  type CourseTemplate,
} from './model/device/template'
export { useCourse } from './model/use-course'
