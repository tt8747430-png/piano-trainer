export {
  blankCourse,
  COURSE_WEEKS,
  courseLessonStep,
  courseRecord,
  SHELF_LOOK,
  SHELVES,
  type Course,
  type CourseRecord,
  type CourseLessonsAre,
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
export { useStepTitle } from './ui/use-step-title'

export {
  catalogCourseSource,
  composeCourses,
  CoursesProvider,
  useCourse,
  useCourseEditing,
  useEditableCourses,
  useCourseMaking,
  useCourses,
  useCoursesRepository,
  type CourseChange,
  type CourseEditing,
  type CourseMaking,
  type Courses,
  type CourseSource,
} from './model/courses'
export { COURSE_SUMMARY_MAX, DEFAULT_COURSE_LOOK, ITEM_NAME_MAX } from './model/personal/ids'
export {
  createPersonalStore,
  PERSONAL_STORAGE_KEY,
  PERSONAL_VERSION,
  type PersonalStore,
} from './model/personal/store'
export { personalCourseSource, personalLessonSource } from './model/personal/sources'
export {
  courseTemplates,
  parseTemplate,
  templateSchema,
  type CourseTemplate,
} from './model/personal/template'
