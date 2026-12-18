import { readText } from '@/shared/lib'
import type { LearnEdit, PersonalLibraryView } from '@/widgets/collection'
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

const YOURS_DEFAULTS: PersonalLibraryView = { q: '', kind: 'all', sort: 'recent' }
export function readYoursSearch(raw: Raw): PersonalLibraryView {
  return {
    q: readText(raw.q, YOURS_DEFAULTS.q),
    kind: raw.kind === 'lessons' || raw.kind === 'courses' ? raw.kind : YOURS_DEFAULTS.kind,
    sort: raw.sort === 'name' ? 'name' : YOURS_DEFAULTS.sort,
  }
}
export const YOURS_KEPT = ['sort'] as const satisfies readonly (keyof PersonalLibraryView)[]
export const yoursSearch = routeSearch(readYoursSearch, YOURS_DEFAULTS)
