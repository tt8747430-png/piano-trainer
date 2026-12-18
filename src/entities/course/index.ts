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
  MOST_OWN,
  OWN_COURSE_LOOK,
  OWN_LINE_MAX,
  OWN_NAME_MAX,
  deviceCourseId,
  deviceLessonId,
  ownName,
  ownLine,
  ownText,
  ownTitle,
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
  ownCourseLessons,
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
  ownCourseTemplates,
  parseTemplate,
  templateSchema,
  type OwnCourseTemplate,
} from './model/device/template'
export { useCourse } from './model/use-course'
