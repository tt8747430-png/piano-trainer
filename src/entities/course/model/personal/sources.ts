import { bothLanguages, inLocale, localText } from '@/shared/i18n'
import { freshNumber, keptText } from '@/shared/lib'
import {
  blankLesson,
  type Lesson,
  type LessonEditing,
  type LessonSource,
  type Lessons,
} from '@/entities/lesson/@x/course'
import type { CourseEditing, CourseMaking, CourseSource } from '../courses'
import type { Course } from '../types'
import {
  copiedName,
  courseLook,
  isPersonalCourseId,
  isPersonalLessonId,
  keptName,
  keptSummary,
  markedName,
  personalCourseId,
  personalLessonId,
  MOST_PERSONAL_ITEMS,
  type PersonalCourse,
} from './ids'
import type { PersonalState, PersonalStore } from './store'

const lessonsHeld = ({ lessons, unread }: PersonalState): readonly string[] =>
  [...lessons, ...unread].map(({ id }) => id)

function withLessonsHeld(course: PersonalCourse, state: PersonalState): PersonalCourse {
  const held = new Set(lessonsHeld(state))
  return {
    ...course,
    lessons: [...new Set(course.lessons)].filter((id) => !isPersonalLessonId(id) || held.has(id)),
  }
}

export function personalLessonSource(store: PersonalStore): LessonSource {
  const lessonAt = (id: string) => store.getState().lessons.find((each) => each.id === id)
  const save = (lesson: Lesson): boolean => {
    const { lessons } = store.getState()
    if (!lessons.some((each) => each.id === lesson.id)) return false
    store.setState({ lessons: lessons.map((each) => (each.id === lesson.id ? lesson : each)) })
    return true
  }
  const putAfter = (id: string, lesson: Lesson): boolean => {
    const { lessons } = store.getState()
    const at = lessons.findIndex((each) => each.id === id)
    if (at < 0 || lessonsHeld(store.getState()).length >= MOST_PERSONAL_ITEMS) return false
    store.setState({ lessons: lessons.toSpliced(at + 1, 0, lesson) })
    return true
  }
  const editing: LessonEditing = {
    save,
    keepBeside: (lesson, mark) =>
      putAfter(lesson.id, {
        ...lesson,
        id: personalLessonId(freshNumber()),
        title: {
          en: markedName(lesson.title.en, mark),
          ru: markedName(lesson.title.ru, mark),
        },
      }),
    rename: (id, name, locale) => {
      const kept = keptName(name)
      const lesson = lessonAt(id)
      return kept && lesson
        ? save({ ...lesson, title: inLocale(lesson.title, locale, kept) })
        : false
    },
    duplicate: (id, copyOf, locale) => {
      const lesson = lessonAt(id)
      const kept = lesson && keptName(copiedName(localText(lesson.title, locale), copyOf))
      if (!kept) return null
      const copy: Lesson = {
        ...lesson,
        id: personalLessonId(freshNumber()),
        title: inLocale(lesson.title, locale, kept),
      }
      return putAfter(id, copy) ? copy.id : null
    },
    remove: (id) => {
      const before = store.getState()
      const lesson = before.lessons.find((each) => each.id === id)
      if (!lesson) return null
      store.setState({
        lessons: before.lessons.filter((each) => each.id !== id),
        courses: before.courses.map((course) =>
          course.lessons.includes(id)
            ? { ...course, lessons: course.lessons.filter((each) => each !== id) }
            : course,
        ),
      })
      return () => putLessonBack(store, before, lesson)
    },
  }
  return {
    items: () => store.getState().lessons,
    subscribe: (listener) => store.subscribe(listener),
    holds: isPersonalLessonId,
    editing,
    making: {
      create: (name) => {
        const kept = keptName(name)
        const { lessons } = store.getState()
        if (!kept || lessonsHeld(store.getState()).length >= MOST_PERSONAL_ITEMS) return null
        const id = personalLessonId(freshNumber())
        const lesson: Lesson = { ...blankLesson(id), title: bothLanguages(kept) }
        store.setState({ lessons: [...lessons, lesson] })
        return id
      },
    },
  }
}

function putLessonBack(store: PersonalStore, before: PersonalState, lesson: Lesson): void {
  const { lessons, courses } = store.getState()
  if (lessons.some((each) => each.id === lesson.id)) return
  const at = before.lessons.findIndex((each) => each.id === lesson.id)
  store.setState({
    lessons: lessons.toSpliced(at, 0, lesson),
    courses: courses.map((course) => {
      const was = before.courses.find((each) => each.id === course.id)
      const index = was ? was.lessons.indexOf(lesson.id) : -1
      return index < 0
        ? course
        : {
            ...course,
            lessons: course.lessons.toSpliced(index, 0, lesson.id),
          }
    }),
  })
}

const courseOf = (record: PersonalCourse, lessons: Lessons): Course => ({
  id: record.id,
  lessonsAre: 'gathered',
  look: record.look,
  ...(record.shelf === null ? {} : { shelf: record.shelf }),
  title: record.title,
  line: record.summary,
  summary: record.summary,
  lessons: record.lessons.flatMap((id) => lessons.item(id) ?? []),
  songs: [],
})

export function personalCourseSource(store: PersonalStore, lessons: Lessons): CourseSource {
  let held:
    | { courses: readonly PersonalCourse[]; all: readonly Lesson[]; items: readonly Course[] }
    | undefined
  const items = (): readonly Course[] => {
    const { courses } = store.getState()
    const all = lessons.items()
    if (held?.courses === courses && held.all === all) return held.items
    held = { courses, all, items: courses.map((record) => courseOf(record, lessons)) }
    return held.items
  }
  const recordAt = (id: string) => store.getState().courses.find((each) => each.id === id)
  const write = (record: PersonalCourse): boolean => {
    const { courses } = store.getState()
    if (!courses.some((each) => each.id === record.id)) return false
    const kept = withLessonsHeld(record, store.getState())
    store.setState({ courses: courses.map((each) => (each.id === record.id ? kept : each)) })
    return true
  }
  const editing: CourseEditing = {
    save: (id, change) => {
      const record = recordAt(id)
      if (!record) return false
      const title = keptText(change.title, keptName)
      const summary = keptText(change.summary, keptSummary) ?? record.summary
      const written = write({
        ...record,
        title: title ?? record.title,
        summary,
        lessons: change.lessons ?? record.lessons,
      })
      return written && (title !== null || change.title === undefined)
    },
    lessonIds: (id) => recordAt(id)?.lessons ?? [],
    holdLesson: (id, lessonId, held) => {
      const record = recordAt(id)
      if (!record) return false
      const others = record.lessons.filter((each) => each !== lessonId)
      return write({ ...record, lessons: held ? [...others, lessonId] : others })
    },
    rename: (id, name, locale) => {
      const kept = keptName(name)
      const record = recordAt(id)
      return kept && record
        ? write({ ...record, title: inLocale(record.title, locale, kept) })
        : false
    },
    setLook: (id, look) => {
      const record = recordAt(id)
      return record ? write({ ...record, look: courseLook(look) }) : false
    },
    setShelf: (id, shelf) => {
      const record = recordAt(id)
      return record ? write({ ...record, shelf }) : false
    },
    duplicate: (id, copyOf, locale) => {
      const { courses } = store.getState()
      const at = courses.findIndex((each) => each.id === id)
      const record = courses[at]
      const kept = record && keptName(copiedName(localText(record.title, locale), copyOf))
      if (!kept || courses.length >= MOST_PERSONAL_ITEMS) return null
      const copy: PersonalCourse = {
        ...record,
        id: personalCourseId(freshNumber()),
        title: inLocale(record.title, locale, kept),
      }
      store.setState({ courses: courses.toSpliced(at + 1, 0, copy) })
      return copy.id
    },
    remove: (id) => {
      const { courses } = store.getState()
      const at = courses.findIndex((each) => each.id === id)
      const record = courses[at]
      if (!record) return null
      store.setState({ courses: courses.filter((each) => each.id !== id) })
      return () => {
        const now = store.getState()
        if (now.courses.some((each) => each.id === id)) return
        store.setState({ courses: now.courses.toSpliced(at, 0, withLessonsHeld(record, now)) })
      }
    },
  }
  const making: CourseMaking = {
    create: (name, look, shelf) => {
      const kept = keptName(name)
      const { courses } = store.getState()
      if (!kept || courses.length >= MOST_PERSONAL_ITEMS) return null
      const id = personalCourseId(freshNumber())
      const record: PersonalCourse = {
        id,
        title: bothLanguages(kept),
        summary: bothLanguages(''),
        look: courseLook(look),
        shelf,
        lessons: [],
      }
      store.setState({ courses: [...courses, record] })
      return id
    },
    createFrom: (template, name, look, shelf) => {
      const kept = keptName(name)
      const { lessons: personal, courses } = store.getState()
      if (
        !kept ||
        courses.length >= MOST_PERSONAL_ITEMS ||
        lessonsHeld(store.getState()).length + template.lessons.length > MOST_PERSONAL_ITEMS
      )
        return null
      const copies: Lesson[] = template.lessons.map(({ after: _after, ...lesson }) => ({
        ...lesson,
        id: personalLessonId(freshNumber()),
      }))
      const id = personalCourseId(freshNumber())
      const record: PersonalCourse = {
        id,
        title: bothLanguages(kept),
        summary: template.line,
        look: courseLook(look),
        shelf,
        lessons: copies.map((copy) => copy.id),
      }
      store.setState({
        lessons: [...personal, ...copies],
        courses: [...courses, record],
      })
      return id
    },
  }
  return {
    items,
    subscribe: (listener) => {
      const stopStore = store.subscribe(listener)
      const stopLessons = lessons.subscribe(listener)
      return () => {
        stopStore()
        stopLessons()
      }
    },
    holds: isPersonalCourseId,
    editing,
    making,
  }
}
