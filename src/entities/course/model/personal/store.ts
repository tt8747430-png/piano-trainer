import type { Lesson } from '@/entities/lesson/@x/course'
import type { StoreApi } from 'zustand/vanilla'
import { parseLessonDraft } from '@/entities/lesson/@x/course'
import { createSavedStore, isRecord, savedObject, type SavingOptions } from '@/shared/lib'
import {
  courseLook,
  isPersonalCourseId,
  isPersonalLessonId,
  keptName,
  keptSummary,
  keptText,
  personalNumber,
  MOST_PERSONAL_ITEMS,
  type PersonalCourse,
  type PersonalLessonId,
} from './ids'
import { PERSONAL_STEPS } from './steps'

export const PERSONAL_STORAGE_KEY = 'pt-personal-library'
export const PERSONAL_VERSION = 5

export interface PersonalState {
  readonly lessons: readonly Lesson[]
  readonly courses: readonly PersonalCourse[]
  readonly nextLesson: number
  readonly nextCourse: number
  readonly unread: readonly UnreadLesson[]
}

interface UnreadLesson {
  readonly id: PersonalLessonId
  readonly saved: unknown
}

type Report = (thrown: unknown, path: string) => void

export type PersonalStore = StoreApi<PersonalState>

const INITIAL_PERSONAL: PersonalState = {
  lessons: [],
  courses: [],
  nextLesson: 1,
  nextCourse: 1,
  unread: [],
}

export const createPersonalStore = (
  saving: SavingOptions = {},
  report: Report = () => undefined,
): PersonalStore =>
  createSavedStore(
    {
      key: PERSONAL_STORAGE_KEY,
      movedFrom: 'pt-own-lessons',
      version: PERSONAL_VERSION,
      initial: INITIAL_PERSONAL,
      read: (saved) => sanitize(saved, report),
      steps: PERSONAL_STEPS,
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

function readLesson(saved: unknown, report: Report): ReadLesson | null {
  const id = isRecord(saved) ? saved['id'] : undefined
  if (!isPersonalLessonId(id)) return null
  const parsed = parseLessonDraft(id, saved)
  if (parsed.ok) return { kind: 'read', lesson: { ...parsed.value, id } }
  report(
    new Error(
      `Personal lesson ${id} is kept unread at ${parsed.field || 'the lesson'}: ${parsed.problem}`,
    ),
    `personal/${id}`,
  )
  return { kind: 'unread', lesson: { id, saved } }
}

function readCourse(saved: unknown, keptLessons: ReadonlySet<string>): PersonalCourse | null {
  if (!isRecord(saved)) return null
  const { id, title, summary, look, shelf, lessons } = saved
  const name = keptText(title, keptName)
  const kept = keptText(summary, keptSummary)
  if (!isPersonalCourseId(id) || !name || !kept) return null
  const refs = (Array.isArray(lessons) ? lessons : []).filter(
    (ref): ref is string => isLessonRef(ref) && (!isPersonalLessonId(ref) || keptLessons.has(ref)),
  )
  return {
    id,
    title: name,
    summary: kept,
    look: courseLook(look),
    shelf: typeof shelf === 'string' ? shelf : null,
    lessons: [...new Set(refs)],
  }
}

function once<T extends { readonly id: string }>(items: readonly (T | null)[]): T[] {
  const seen = new Set<string>()
  return items.flatMap((item) => {
    if (!item || seen.has(item.id) || seen.size >= MOST_PERSONAL_ITEMS) return []
    seen.add(item.id)
    return [item]
  })
}

const counter = (value: unknown, past: number) =>
  Math.max(typeof value === 'number' && Number.isSafeInteger(value) ? value : 1, past, 1)

function sanitize(persisted: unknown, report: Report): PersonalState {
  const saved = savedObject<PersonalState>(persisted)
  const read = (Array.isArray(saved.lessons) ? saved.lessons : []).map((lesson) =>
    readLesson(lesson, report),
  )
  const all = once(read.map((each) => each?.lesson ?? null))
  const taken = new Set(all)
  const kept = read.flatMap((each) => (each && taken.has(each.lesson) ? [each] : []))
  const lessons = kept.flatMap((each) => (each.kind === 'read' ? [each.lesson] : []))
  const unread = kept.flatMap((each) => (each.kind === 'unread' ? [each.lesson] : []))
  const keptLessons = new Set(all.map((lesson) => lesson.id))
  const courses = once(
    (Array.isArray(saved.courses) ? saved.courses : []).map((course) =>
      readCourse(course, keptLessons),
    ),
  )
  return {
    lessons,
    courses,
    nextLesson: counter(saved.nextLesson, Math.max(0, ...all.map((l) => personalNumber(l.id))) + 1),
    nextCourse: counter(
      saved.nextCourse,
      Math.max(0, ...courses.map((c) => personalNumber(c.id))) + 1,
    ),
    unread,
  }
}
