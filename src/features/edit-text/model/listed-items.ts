import { parseCourseOrder, parseCourseRecord } from '@/entities/course'
import { parseJourney } from '@/entities/lesson'
import type { ContentKind } from '@/shared/api/content'
import type { DraftListing } from '@/shared/api/content-editing'

type Item = Pick<DraftListing, 'kind' | 'id'>

const LISTS = ['course', 'journey', 'catalog'] as const
type ListKind = (typeof LISTS)[number]

export const isList = (kind: ContentKind): kind is ListKind => LISTS.some((each) => each === kind)

const lesson = (id: string): Item => ({ kind: 'lesson', id })

export function listedItems(kind: ListKind, id: string, body: unknown): readonly Item[] {
  switch (kind) {
    case 'course': {
      const course = parseCourseRecord(id, body)
      return course.ok ? (course.value.lessons ?? []).map((each) => lesson(`${id}/${each}`)) : []
    }
    case 'journey': {
      const journey = parseJourney(id, body)
      if (!journey.ok) return []
      return journey.value.chapters.flatMap(({ steps }) =>
        steps.flatMap((step) => (step.kind === 'lesson' ? [lesson(step.lessonId)] : [])),
      )
    }
    case 'catalog': {
      const order = parseCourseOrder(body)
      return order.ok ? order.value.courses.map((course) => ({ kind: 'course', id: course })) : []
    }
  }
}
