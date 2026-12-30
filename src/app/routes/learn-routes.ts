import { createRoute, lazyRouteComponent, notFound } from '@tanstack/react-router'
import { ensureContent, onDevice } from './content'
import { notFoundIn, type RouterContext, shellRoute } from './layout-routes'
import { learnEditSearch, lessonSearch } from './learn-search'
import { validateCheckSearch } from './practice-search'
import { querySearch } from './query-search'
import {
  homeScreens,
  searchScreens,
  learnScreens,
  lessonEditorScreens,
  practiceScreens,
} from './screens'

const learnRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/',
  staticData: { pending: 'learn' },
  component: lazyRouteComponent(homeScreens, 'LearnPage'),
})
const levelRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/levels/$levelId',
  notFoundComponent: notFoundIn('learn'),
  ...learnEditSearch,
  beforeLoad: async ({ params }) => {
    const { journeyById } = await learnScreens()
    if (!journeyById(params.levelId)) throw notFound()
  },
  staticData: { pending: 'level' },
  component: lazyRouteComponent(homeScreens, 'LevelPage'),
})
const coursesRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/courses',
  ...learnEditSearch,
  staticData: { pending: 'courses' },
  component: lazyRouteComponent(homeScreens, 'CoursesPage'),
})
const searchRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/search',
  ...querySearch,
  staticData: { pending: 'learn' },
  component: lazyRouteComponent(searchScreens, 'SearchPage'),
})
async function findLesson({ lessons }: RouterContext, lessonId: string): Promise<void> {
  if (!lessons.item(lessonId)) throw notFound()
  await onDevice(lessons.ready(lessonId), 'lesson', lessonId)
}
function findCourse({ courses }: RouterContext, courseId: string): void {
  if (!courses.item(courseId)) throw notFound()
}
const lessonRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/lessons/$lessonId',
  staticData: { pending: 'lesson' },
  notFoundComponent: notFoundIn('learn'),
  ...lessonSearch,
  beforeLoad: ({ params, context }) => findLesson(context, params.lessonId),
  component: lazyRouteComponent(learnScreens, 'LessonPage'),
})
const glossaryRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/glossary',
  ...querySearch,
  staticData: { pending: 'terms' },
  component: lazyRouteComponent(learnScreens, 'GlossaryPage'),
})
const courseRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/courses/$courseId',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: ({ params, context }) => findCourse(context, params.courseId),
  staticData: { pending: 'course' },
  component: lazyRouteComponent(learnScreens, 'CoursePage'),
})
const courseLessonRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/courses/$courseId/$lessonId',
  staticData: { pending: 'lesson' },
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ params, context }) => {
    const { courseLesson } = await learnScreens()
    if (!courseLesson(params.courseId, params.lessonId)) throw notFound()
    await ensureContent(context.content, 'lesson', `${params.courseId}/${params.lessonId}`)
  },
  component: lazyRouteComponent(learnScreens, 'CourseLessonPage'),
})
const courseEditRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/courses/$courseId/edit',
  staticData: { pending: 'lesson-editor' },
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: ({ params, context }) => {
    if (context.courses.missing(params.courseId)) throw notFound()
  },
  component: lazyRouteComponent(lessonEditorScreens, 'CourseEditorPage'),
})
const lessonEditRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/lessons/$lessonId/edit',
  staticData: { pending: 'lesson-editor' },
  notFoundComponent: notFoundIn('learn'),
  ...lessonSearch,
  beforeLoad: async ({ params, context }) => {
    if (context.lessons.missing(params.lessonId)) throw notFound()
    if (context.lessons.item(params.lessonId)) await findLesson(context, params.lessonId)
    else await ensureContent(context.content, 'lesson', params.lessonId)
  },
  component: lazyRouteComponent(lessonEditorScreens, 'LessonEditorPage'),
})
const courseLessonEditRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/courses/$courseId/$lessonId/edit',
  staticData: { pending: 'lesson-editor' },
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ params, context }) => {
    await ensureContent(context.content, 'lesson', `${params.courseId}/${params.lessonId}`)
  },
  component: lazyRouteComponent(lessonEditorScreens, 'CourseLessonEditorPage'),
})
const checkRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/check',
  notFoundComponent: notFoundIn('learn'),
  validateSearch: validateCheckSearch,
  beforeLoad: async ({ search }) => {
    const { checkIn } = await practiceScreens()
    if (!search.of || !checkIn(search.of)) throw notFound()
  },
  component: lazyRouteComponent(practiceScreens, 'CheckPage'),
})

export const learnRoutes = {
  shell: {
    learnRoute,
    levelRoute,
    coursesRoute,
    searchRoute,
    lessonRoute,
    glossaryRoute,
    courseRoute,
    courseLessonRoute,
    courseEditRoute,
    lessonEditRoute,
    courseLessonEditRoute,
    checkRoute,
  },
}
