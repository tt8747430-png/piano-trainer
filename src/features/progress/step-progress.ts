import { isLearned } from '@/entities/progress'
import { courseLessonStep, type Course } from '@/entities/course'
import type { Journey, JourneyStep } from '@/entities/lesson'
import { stepIdOf, type StepId } from '@/entities/step'

export interface Progress {
  readonly done: number
  readonly total: number
}

type Learned = Readonly<Partial<Record<StepId, string>>>

const progressOf = (ids: readonly StepId[], learned: Learned): Progress => ({
  done: ids.filter((id) => isLearned(learned, id)).length,
  total: ids.length,
})

export const journeySteps = (journey: Journey): readonly JourneyStep[] =>
  journey.chapters.flatMap((chapter) => chapter.steps)

export const journeyProgress = (journey: Journey, learned: Learned): Progress =>
  progressOf(journeySteps(journey).map(stepIdOf), learned)

export const courseProgress = (course: Course, learned: Learned): Progress =>
  progressOf(
    course.lessons.map((lesson) => courseLessonStep(course, lesson.id)),
    learned,
  )

export const songsProgress = (course: Course, learned: Learned): Progress =>
  progressOf(
    course.songs.map((id): StepId => `piece:${id}`),
    learned,
  )

export function lessonShare(
  sections: number,
  read: readonly number[] | undefined,
  learned: boolean,
): number {
  if (learned) return 1
  if (sections === 0) return 0
  return (read ?? []).filter((section) => section < sections).length / sections
}

export const isComplete = (progress: Progress): boolean =>
  progress.total > 0 && progress.done === progress.total
