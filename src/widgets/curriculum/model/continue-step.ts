import { isLearned } from '@/entities/progress'
import { allCourses, courseStepIds, type Course } from '@/entities/course'
import { allJourneys, type Journey } from '@/entities/lesson'
import { isStepId, stepIdOf, stepOf, type Step, type StepId } from '@/entities/step'
import { courseProgress, journeyProgress, journeySteps } from './progress'

type Learned = Readonly<Partial<Record<StepId, string>>>

export type ContinueStep =
  | { readonly id: StepId; readonly step: Step; readonly journey: Journey }
  | { readonly id: StepId; readonly step: Step; readonly course: Course }

function openInJourney(journey: Journey, learned: Learned): ContinueStep | undefined {
  const step = journeySteps(journey).find((each) => !isLearned(learned, stepIdOf(each)))
  return step ? { id: stepIdOf(step), step, journey } : undefined
}

export const openCourseStep = (course: Course, learned: Learned): StepId | undefined =>
  courseStepIds(course).find((each) => !isLearned(learned, each))

function openInCourse(course: Course, learned: Learned): ContinueStep | undefined {
  const id = openCourseStep(course, learned)
  const step = id === undefined ? undefined : stepOf(id)
  return id && step ? { id, step, course } : undefined
}

function courseOf(id: StepId): Course | undefined {
  return allCourses().find((course) => courseStepIds(course).includes(id))
}

export function continueStep(learned: Learned): ContinueStep | null {
  const [latest] = Object.entries(learned)
    .flatMap(([id, at]) => (at === undefined || !isStepId(id) ? [] : [{ id, at: Date.parse(at) }]))
    .sort((a, b) => b.at - a.at)
  const course = latest && courseOf(latest.id)
  const inCourse = course && openInCourse(course, learned)
  if (inCourse) return inCourse
  for (const journey of allJourneys()) {
    const open = openInJourney(journey, learned)
    if (open) return open
  }
  for (const course of allCourses()) {
    const open = openInCourse(course, learned)
    if (open) return open
  }
  return null
}

export function reviewStep(): ContinueStep | null {
  const journey = allJourneys()[0]
  const step = journey && journeySteps(journey)[0]
  return journey && step ? { id: stepIdOf(step), step, journey } : null
}

export function currentJourney(learned: Learned): Journey {
  const journeys = allJourneys()
  const first = journeys[0]
  if (!first) throw new Error('The Lessons need a journey')
  return journeys.find((journey) => openInJourney(journey, learned) !== undefined) ?? first
}

export function continuePlace(
  next: ContinueStep,
  learned: Learned,
):
  | { readonly n: number; readonly count: number }
  | { readonly done: number; readonly total: number } {
  const { step } = next
  if (step.kind === 'lesson' || step.kind === 'course-lesson') {
    const lessonIds =
      'course' in next
        ? next.course.lessons.map((lesson) => lesson.id)
        : next.journey.chapters
            .flatMap((chapter) => chapter.steps)
            .flatMap((each) => (each.kind === 'lesson' ? [each.lessonId] : []))
    return { n: lessonIds.indexOf(step.lessonId) + 1, count: lessonIds.length }
  }
  return 'course' in next
    ? courseProgress(next.course, learned)
    : journeyProgress(next.journey, learned)
}
