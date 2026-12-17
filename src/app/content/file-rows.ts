import { courseRecord, type Course } from '@/entities/course'
import type { Journey, Lesson } from '@/entities/lesson'
import { pieceRecordBody, pieceRecordMeta, type Piece } from '@/entities/piece'
import { record, type TsRecord } from './ts-rows'

export interface ContentFiles {
  readonly pieces: readonly Piece[]
  readonly lessons: readonly Lesson[]
  readonly courses: readonly Course[]
  readonly journeys: readonly Journey[]
}

export const fileRows = ({
  pieces,
  lessons,
  courses,
  journeys,
}: ContentFiles): readonly TsRecord[] => [
  ...pieces.map((piece) =>
    record('piece', piece.id, pieceRecordMeta(piece), pieceRecordBody(piece)),
  ),
  ...lessons.map((lesson) => record('lesson', lesson.id, { title: lesson.title }, lesson)),
  ...courses.flatMap((course) =>
    course.lessons.map((lesson) =>
      record('lesson', `${course.id}/${lesson.id}`, { title: lesson.title }, lesson),
    ),
  ),
  ...courses.map((course) =>
    record('course', course.id, { title: course.title }, courseRecord(course)),
  ),
  ...journeys.map((journey) => record('journey', journey.id, { title: journey.title }, journey)),
]
