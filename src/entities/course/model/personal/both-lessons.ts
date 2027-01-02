import { freshNumber, isRecord, recordsOf, sameValue } from '@/shared/lib'
import type { MergedSides } from '@/shared/lib/sync'
import { markedName, MOST_PERSONAL_ITEMS, personalLessonId } from './ids'

type Saved = Readonly<Record<string, unknown>>

function textOf(lesson: Saved | undefined): Saved | undefined {
  if (!lesson) return undefined
  const { title: _title, ...text } = lesson
  return text
}

function titled(title: unknown, mark: string): unknown {
  if (!isRecord(title)) return title
  return Object.fromEntries(
    Object.entries(title).map(([locale, name]) => [
      locale,
      typeof name === 'string' ? markedName(name, mark) : name,
    ]),
  )
}

export function bothLessonsKept(sides: MergedSides, mark: string): { data: Saved; kept: number } {
  const lessons = recordsOf(sides.merged.lessons)
  const [mine, theirs, base] = [sides.mine, sides.theirs, sides.base].map(
    (side) => new Map(recordsOf(side.lessons).map((lesson) => [lesson.id, lesson])),
  )
  let kept = 0
  const together = lessons.flatMap((lesson) => {
    const [one, other, before] = [mine, theirs, base].map((side) => side?.get(lesson.id))
    const [text, others, was] = [one, other, before].map(textOf)
    if (!one || !other || sameValue(text, others)) return [lesson]
    if (sameValue(text, was) || sameValue(others, was)) return [lesson]
    const lost = sameValue(textOf(lesson), text) ? other : one
    if (lessons.length + kept >= MOST_PERSONAL_ITEMS) return [lesson]
    kept += 1
    return [
      lesson,
      { ...lost, id: personalLessonId(freshNumber()), title: titled(lost.title, mark) },
    ]
  })
  return { data: kept > 0 ? { ...sides.merged, lessons: together } : sides.merged, kept }
}
