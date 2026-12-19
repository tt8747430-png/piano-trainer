import { parseLesson, type Lesson } from '@/entities/lesson'
import ROWS from './text-rows.fixture.json'

export { ROWS }

function rowAt(at: number) {
  const found = ROWS[at]
  if (!found) throw new Error('The fixture holds a lesson and a course')
  return found
}

export const LESSON_ROW = rowAt(0)
export const COURSE_ROW = rowAt(1)

const read = parseLesson(LESSON_ROW.id, LESSON_ROW.body)
if (!read.ok) throw new Error(`The fixture lesson is refused at ${read.field}: ${read.problem}`)
export const LESSON: Lesson = read.value

export function editedLesson(en: string): Lesson {
  const [section, ...sections] = LESSON.sections
  const [first, ...blocks] = section?.blocks ?? []
  if (!section || first?.kind !== 'text') throw new Error('The fixture starts with a text')
  return {
    ...LESSON,
    sections: [
      { ...section, blocks: [{ ...first, text: { ...first.text, en } }, ...blocks] },
      ...sections,
    ],
  }
}
