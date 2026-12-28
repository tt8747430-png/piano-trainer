import type { Chapter, Journey, JourneyStep } from '@/entities/lesson'
import { stepIdOf } from '@/entities/step'
import { type RowOrder } from '@piano/ui'

export const rowKey = (chapter: Chapter, step: JourneyStep) => `${chapter.id}|${stepIdOf(step)}`

type StepsByRow = ReadonlyMap<string, JourneyStep>

export const stepsByRow = (journey: Journey): StepsByRow =>
  new Map(
    journey.chapters.flatMap((chapter) =>
      chapter.steps.map((step) => [rowKey(chapter, step), step] as const),
    ),
  )

export const withOrder = (journey: Journey, order: RowOrder, steps: StepsByRow): Journey => ({
  ...journey,
  chapters: order.flatMap(({ key, rows }) => {
    const chapter = journey.chapters.find((each) => each.id === key)
    return chapter ? [{ ...chapter, steps: rows.flatMap((row) => steps.get(row) ?? []) }] : []
  }),
})
