import { useMemo } from 'react'
import { isLearned, selectLearned, selectRead, useProgress } from '@/entities/progress'
import { allCourses, courseStepIds, type Course } from '@/entities/course'
import { allJourneys, levelOfStep, type Journey } from '@/entities/lesson'
import { isStepId, stepIdOf, stepOf, type Step, type StepId } from '@/entities/step'
import {
  courseProgress,
  journeyProgress,
  journeySteps,
  songsProgress,
  type Progress,
} from './step-progress'

type Learned = Readonly<Partial<Record<StepId, string>>>
type Read = Readonly<Partial<Record<StepId, readonly number[]>>>

type Found = { readonly id: StepId; readonly step: Step } & (
  { readonly journey: Journey } | { readonly course: Course }
)

export type ContinueStep = Found & { readonly begun: boolean }

export const isBegun = (read: Read, id: StepId): boolean => (read[id] ?? []).length > 0

const begunIds = (read: Read): readonly StepId[] =>
  Object.keys(read)
    .filter(isStepId)
    .filter((id) => isBegun(read, id))

function openAmong(ids: readonly StepId[], learned: Learned, read: Read): StepId | undefined {
  const open = ids.filter((id) => !isLearned(learned, id))
  const begun =
    open.length === ids.length ? begunIds(read).findLast((id) => ids.includes(id)) : undefined
  return begun ?? open[0]
}

export const openJourneyStep = (
  journey: Journey,
  learned: Learned,
  read: Read,
): StepId | undefined => openAmong(journeySteps(journey).map(stepIdOf), learned, read)

export const openCourseStep = (course: Course, learned: Learned, read: Read): StepId | undefined =>
  openAmong(courseStepIds(course), learned, read)

function openInJourney(journey: Journey, learned: Learned, read: Read): Found | undefined {
  const id = openJourneyStep(journey, learned, read)
  const step = id === undefined ? undefined : stepOf(id)
  return id && step ? { id, step, journey } : undefined
}

function openInCourse(course: Course, learned: Learned, read: Read): Found | undefined {
  const id = openCourseStep(course, learned, read)
  const step = id === undefined ? undefined : stepOf(id)
  return id && step ? { id, step, course } : undefined
}

function courseOf(id: StepId): Course | undefined {
  return allCourses().find((course) => courseStepIds(course).includes(id))
}

function journeysFrom(level: Journey | undefined): readonly Journey[] {
  const journeys = allJourneys()
  const at = level ? journeys.indexOf(level) : 0
  return [...journeys.slice(at), ...journeys.slice(0, at)]
}

function placed(id: StepId): Found | undefined {
  const step = stepOf(id)
  if (!step) return undefined
  const course = courseOf(id)
  if (course) return { id, step, course }
  const journey = levelOfStep(id)
  return journey && { id, step, journey }
}

const begunLast = (read: Read): Found | undefined =>
  begunIds(read)
    .flatMap((id) => placed(id) ?? [])
    .at(-1)

function openStep(learned: Learned, read: Read): Found | null {
  const [latest] = Object.entries(learned)
    .flatMap(([id, at]) => (at === undefined || !isStepId(id) ? [] : [{ id, at: Date.parse(at) }]))
    .sort((a, b) => b.at - a.at)
  const begun = latest ? undefined : begunLast(read)
  if (begun) return begun
  const course = latest && courseOf(latest.id)
  const inCourse = course && openInCourse(course, learned, read)
  if (inCourse) return inCourse
  for (const journey of journeysFrom(latest && levelOfStep(latest.id))) {
    const open = openInJourney(journey, learned, read)
    if (open) return open
  }
  for (const course of allCourses()) {
    const open = openInCourse(course, learned, read)
    if (open) return open
  }
  return null
}

export function continueStep(learned: Learned, read: Read): ContinueStep | null {
  const open = openStep(learned, read)
  return open && { ...open, begun: isBegun(read, open.id) }
}

export function useContinueStep(): ContinueStep | null {
  const learned = useProgress(selectLearned)
  const read = useProgress(selectRead)
  return useMemo(() => continueStep(learned, read), [learned, read])
}

export function reviewStep(): ContinueStep | null {
  const journey = allJourneys()[0]
  const step = journey && journeySteps(journey)[0]
  return journey && step ? { id: stepIdOf(step), step, journey, begun: false } : null
}

export function trackProgress(next: ContinueStep, learned: Learned): Progress {
  if ('journey' in next) return journeyProgress(next.journey, learned)
  return next.step.kind === 'piece'
    ? songsProgress(next.course, learned)
    : courseProgress(next.course, learned)
}

export function continueVerb(next: ContinueStep, learned: Learned): 'startTrack' | 'continue' {
  const steps =
    'course' in next ? courseStepIds(next.course) : journeySteps(next.journey).map(stepIdOf)
  return next.begun || steps.some((id) => isLearned(learned, id)) ? 'continue' : 'startTrack'
}

export type ContinuePlace =
  { readonly words: 'lessonOf' | 'songOf'; readonly n: number; readonly count: number } | Progress

export function continuePlace(next: ContinueStep, learned: Learned): ContinuePlace {
  const { step } = next
  if (step.kind === 'lesson' || step.kind === 'course-lesson') {
    const lessonIds =
      'course' in next
        ? next.course.lessons.map((lesson) => lesson.id)
        : journeySteps(next.journey).flatMap((each) =>
            each.kind === 'lesson' ? [each.lessonId] : [],
          )
    return {
      words: 'lessonOf',
      n: lessonIds.indexOf(step.lessonId) + 1,
      count: lessonIds.length,
    }
  }
  if (step.kind === 'piece' && 'course' in next) {
    const { songs } = next.course
    return { words: 'songOf', n: songs.indexOf(step.pieceId) + 1, count: songs.length }
  }
  return trackProgress(next, learned)
}
