import { parseCourseOrder, parseCourseRecord } from '@/entities/course'
import { parseJourney } from '@/entities/lesson'
import type { ContentKind } from '@/shared/api/content'

interface Listed {
  readonly kind: ContentKind
  readonly ids: readonly string[]
}

const LISTS = ['course', 'journey', 'catalog'] as const
type ListKind = (typeof LISTS)[number]

export const isList = (kind: ContentKind): kind is ListKind => LISTS.some((each) => each === kind)

export function listedItems(kind: ListKind, id: string, body: unknown): Listed {
  switch (kind) {
    case 'course': {
      const course = parseCourseRecord(id, body)
      const lessons = course.ok ? (course.value.lessons ?? []) : []
      return { kind: 'lesson', ids: lessons.map((each) => `${id}/${each}`) }
    }
    case 'journey': {
      const journey = parseJourney(id, body)
      const chapters = journey.ok ? journey.value.chapters : []
      return {
        kind: 'lesson',
        ids: chapters.flatMap(({ steps }) =>
          steps.flatMap((step) => (step.kind === 'lesson' ? [step.lessonId] : [])),
        ),
      }
    }
    case 'catalog': {
      const order = parseCourseOrder(body)
      return { kind: 'course', ids: order.ok ? order.value.courses : [] }
    }
  }
}
