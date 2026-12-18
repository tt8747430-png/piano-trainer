import type { Lesson } from '@/entities/lesson/@x/course'
import type { StoreApi } from 'zustand/vanilla'
import { parseLessonDraft } from '@/entities/lesson/@x/course'
import { createSavedStore, isRecord, savedObject, type SavingOptions } from '@/shared/lib'
import {
  isDeviceCourseId,
  isDeviceLessonId,
  MOST_DEVICE_ITEMS,
  keptLine,
  courseLook,
  keptName,
  learnerNumber,
  keptText,
  type OwnCourse,
  type LearnerLessonId,
} from './types'
import { LEARNER_COURSES_STEPS } from './steps'

export const LEARNER_COURSES_STORAGE_KEY = 'pt-own-lessons'
export const LEARNER_COURSES_VERSION = 2

export interface LearnerCoursesState {
  readonly lessons: readonly Lesson[]
  readonly courses: readonly OwnCourse[]
  readonly nextLesson: number
  readonly nextCourse: number
  readonly unread: readonly UnreadLesson[]
}

interface UnreadLesson {
  readonly id: LearnerLessonId
  readonly saved: unknown
}

type Report = (thrown: unknown, path: string) => void

export type LearnerCoursesStore = StoreApi<LearnerCoursesState>

const INITIAL_DEVICE_COURSES: LearnerCoursesState = {
  lessons: [],
  courses: [],
  nextLesson: 1,
  nextCourse: 1,
  unread: [],
}

export const createDeviceCoursesStore = (
  saving: SavingOptions = {},
  report: Report = () => undefined,
): LearnerCoursesStore =>
  createSavedStore(
    {
      key: LEARNER_COURSES_STORAGE_KEY,
      version: LEARNER_COURSES_VERSION,
      initial: INITIAL_DEVICE_COURSES,
      read: (saved) => sanitize(saved, report),
      steps: LEARNER_COURSES_STEPS,
      write: ({ unread, ...state }) => ({
        ...state,
        lessons: [...state.lessons, ...unread.map((lesson) => lesson.saved)],
      }),
    },
    saving,
  )

const isLessonRef = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-z0-9][a-z0-9-]{0,99}$/.test(value)

type ReadLesson =
  | { readonly kind: 'read'; readonly lesson: Lesson }
  | { readonly kind: 'unread'; readonly lesson: UnreadLesson }

function ownLesson(saved: unknown, report: Report): ReadLesson | null {
  const id = isRecord(saved) ? saved['id'] : undefined
  if (!isDeviceLessonId(id)) return null
  const parsed = parseLessonDraft(id, saved)
  if (parsed.ok) return { kind: 'read', lesson: { ...parsed.value, id } }
  report(
    new Error(
      `Own lesson ${id} is kept unread at ${parsed.field || 'the lesson'}: ${parsed.problem}`,
    ),
    `own-lessons/${id}`,
  )
  return { kind: 'unread', lesson: { id, saved } }
}

function ownCourse(saved: unknown, own: ReadonlySet<string>): OwnCourse | null {
  if (!isRecord(saved)) return null
  const { id, title, line, look, lessons } = saved
  const name = keptText(title, keptName)
  if (!isDeviceCourseId(id) || !name) return null
  const refs = (Array.isArray(lessons) ? lessons : []).filter(
    (ref): ref is string => isLessonRef(ref) && (!isDeviceLessonId(ref) || own.has(ref)),
  )
  return {
    id,
    title: name,
    line: keptText(line, keptLine) ?? { en: '', ru: '' },
    look: courseLook(look),
    lessons: [...new Set(refs)],
  }
}

function once<T extends { readonly id: string }>(items: readonly (T | null)[]): T[] {
  const seen = new Set<string>()
  return items.flatMap((item) => {
    if (!item || seen.has(item.id) || seen.size >= MOST_DEVICE_ITEMS) return []
    seen.add(item.id)
    return [item]
  })
}

const counter = (value: unknown, past: number) =>
  Math.max(typeof value === 'number' && Number.isSafeInteger(value) ? value : 1, past, 1)

function sanitize(persisted: unknown, report: Report): LearnerCoursesState {
  const saved = savedObject<LearnerCoursesState>(persisted)
  const read = (Array.isArray(saved.lessons) ? saved.lessons : []).map((lesson) =>
    ownLesson(lesson, report),
  )
  const all = once(read.map((each) => each?.lesson ?? null))
  const taken = new Set(all)
  const kept = read.flatMap((each) => (each && taken.has(each.lesson) ? [each] : []))
  const lessons = kept.flatMap((each) => (each.kind === 'read' ? [each.lesson] : []))
  const unread = kept.flatMap((each) => (each.kind === 'unread' ? [each.lesson] : []))
  const own = new Set(all.map((lesson) => lesson.id))
  const courses = once(
    (Array.isArray(saved.courses) ? saved.courses : []).map((course) => ownCourse(course, own)),
  )
  return {
    lessons,
    courses,
    nextLesson: counter(saved.nextLesson, Math.max(0, ...all.map((l) => learnerNumber(l.id))) + 1),
    nextCourse: counter(
      saved.nextCourse,
      Math.max(0, ...courses.map((c) => learnerNumber(c.id))) + 1,
    ),
    unread,
  }
}
