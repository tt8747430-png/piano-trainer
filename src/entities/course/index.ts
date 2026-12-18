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
  learnerCourseId,
  learnerLessonId,
  keptName,
  keptLine,
  keptText,
  bothLanguages,
  type OwnCourse,
  type LearnerCourseId,
  type LearnerLessonId,
} from './model/learner/types'
export {
  createDeviceCoursesStore,
  LEARNER_COURSES_STORAGE_KEY,
  LEARNER_COURSES_VERSION,
  type LearnerCoursesStore,
} from './model/learner/store'
export {
  learnerCourse,
  learnerCourseLessons,
  selectDeviceCourse,
  selectDeviceCourses,
  selectDeviceLesson,
  selectDeviceLessons,
  type CourseLesson,
} from './model/learner/selectors'
export {
  LearnerCoursesProvider,
  useDeviceCourses,
  useDeviceCoursesApi,
} from './model/learner/context'
export {
  courseTemplates,
  parseTemplate,
  templateSchema,
  type CourseTemplate,
} from './model/learner/template'
export { useCourse } from './model/use-course'
