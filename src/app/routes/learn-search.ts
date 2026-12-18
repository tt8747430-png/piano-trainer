import type { LearnEdit } from '@/widgets/collection'
import { routeSearch, type Raw } from './read-search'

function readLearnEdit(raw: Raw): LearnEdit {
  return { edit: raw.edit === true || raw.edit === 1 || raw.edit === '1' }
}
const LEARN_EDIT_DEFAULTS: LearnEdit = { edit: false }
export const learnEditSearch = routeSearch(readLearnEdit, LEARN_EDIT_DEFAULTS)

interface LessonSearch {
  readonly course?: string
}
const LESSON_DEFAULTS: LessonSearch = {}
const readLessonSearch = (raw: Raw): LessonSearch =>
  typeof raw.course === 'string' && raw.course !== '' ? { course: raw.course } : {}
export const lessonSearch = routeSearch(readLessonSearch, LESSON_DEFAULTS)
