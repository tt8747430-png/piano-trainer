import type { Chapter, Journey, JourneyStep } from '@/entities/lesson'
import { stepIdOf } from '@/entities/step'
import type { RowOrder } from '@/widgets/content-editor'

export const rowKey = (chapter: Chapter, step: JourneyStep) => `${chapter.id}|${stepIdOf(step)}`

export function withOrder(journey: Journey, order: RowOrder): Journey {
  const steps = new Map(
    journey.chapters.flatMap((chapter) =>
      chapter.steps.map((step) => [rowKey(chapter, step), step] as const),
    ),
  )
  return {
    ...journey,
    chapters: order.flatMap(({ key, rows }) => {
      const chapter = journey.chapters.find((each) => each.id === key)
      return chapter ? [{ ...chapter, steps: rows.flatMap((row) => steps.get(row) ?? []) }] : []
    }),
  }
}
