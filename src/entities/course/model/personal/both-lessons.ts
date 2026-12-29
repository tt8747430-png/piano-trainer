import { freshNumber, isRecord, sameValue } from '@/shared/lib'
import type { MergedSides } from '@/shared/lib/sync'
import { ITEM_NAME_MAX, MOST_PERSONAL_ITEMS, personalLessonId } from './ids'

type Saved = Readonly<Record<string, unknown>>

const listOf = (value: unknown): readonly Saved[] =>
  Array.isArray(value) ? value.filter(isRecord) : []

const textOf = ({ title: _title, ...text }: Saved): Saved => text

function titled(title: unknown, mark: string): unknown {
  if (!isRecord(title)) return title
  return Object.fromEntries(
    Object.entries(title).map(([locale, name]) => [
      locale,
      typeof name === 'string'
        ? `${name.slice(0, ITEM_NAME_MAX - mark.length - 3).trimEnd()} (${mark})`
        : name,
    ]),
  )
}

export function bothLessonsKept(sides: MergedSides, mark: string): { data: Saved; kept: number } {
  const lessons = listOf(sides.merged.lessons)
  const [mine, theirs, base] = [sides.mine, sides.theirs, sides.base].map(
    (side) => new Map(listOf(side.lessons).map((lesson) => [lesson.id, lesson])),
  )
  let kept = 0
  const together = lessons.flatMap((lesson) => {
    const [one, other, before] = [mine, theirs, base].map((side) => side?.get(lesson.id))
    if (!one || !other || sameValue(one, before) || sameValue(other, before)) return [lesson]
    const lost = sameValue(lesson, one) ? other : one
    if (sameValue(textOf(lesson), textOf(lost))) return [lesson]
    if (lessons.length + kept >= MOST_PERSONAL_ITEMS) return [lesson]
    kept += 1
    return [
      lesson,
      { ...lost, id: personalLessonId(freshNumber()), title: titled(lost.title, mark) },
    ]
  })
  return { data: kept > 0 ? { ...sides.merged, lessons: together } : sides.merged, kept }
}
