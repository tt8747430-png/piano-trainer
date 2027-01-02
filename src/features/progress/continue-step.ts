import { useMemo } from 'react'
import { isLearned, selectLearned, selectRead, useProgress } from '@/entities/progress'
import { courseStepIds, useCourses, type Course } from '@/entities/course'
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

export type ContinueStep = Found & { readonly started: boolean }

const isBegun = (read: Read, id: StepId): boolean => (read[id] ?? []).length > 0

const begunIds = (read: Read): readonly StepId[] =>
  Object.keys(read)
    .filter(isStepId)
    .filter((id) => isBegun(read, id))

const isStarted = (ids: readonly StepId[], learned: Learned, read: Read): boolean =>
  ids.some((id) => isLearned(learned, id) || isBegun(read, id))

const journeyIds = (journey: Journey): readonly StepId[] => journeySteps(journey).map(stepIdOf)

type TrackWord = 'start' | 'continue' | 'review'

function wordAmong(ids: readonly StepId[], learned: Learned, read: Read): TrackWord {
  if (ids.every((id) => isLearned(learned, id))) return 'review'
  return isStarted(ids, learned, read) ? 'continue' : 'start'
}

export const journeyWord = (journey: Journey, learned: Learned, read: Read): TrackWord =>
  wordAmong(journeyIds(journey), learned, read)

export const courseWord = (course: Course, learned: Learned, read: Read): TrackWord =>
  wordAmong(courseStepIds(course), learned, read)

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
): StepId | undefined => openAmong(journeyIds(journey), learned, read)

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

const courseOf = (courses: readonly Course[], id: StepId): Course | undefined =>
  courses.find((course) => courseStepIds(course).includes(id))

function journeysFrom(level: Journey | undefined): readonly Journey[] {
  const journeys = allJourneys()
  const at = level ? journeys.indexOf(level) : 0
  return [...journeys.slice(at), ...journeys.slice(0, at)]
}

function placed(courses: readonly Course[], id: StepId): Found | undefined {
  const step = stepOf(id)
  if (!step) return undefined
  const course = courseOf(courses, id)
  if (course) return { id, step, course }
  const journey = levelOfStep(id)
  return journey && { id, step, journey }
}

const begunLast = (courses: readonly Course[], read: Read): Found | undefined =>
  begunIds(read)
    .flatMap((id) => placed(courses, id) ?? [])
    .at(-1)

function openStep(courses: readonly Course[], learned: Learned, read: Read): Found | null {
  const [latest] = Object.entries(learned)
    .flatMap(([id, at]) => (at === undefined || !isStepId(id) ? [] : [{ id, at: Date.parse(at) }]))
    .sort((a, b) => b.at - a.at)
  const begun = latest ? undefined : begunLast(courses, read)
  if (begun) return begun
  const course = latest && courseOf(courses, latest.id)
  const inCourse = course && openInCourse(course, learned, read)
  if (inCourse) return inCourse
  for (const journey of journeysFrom(latest && levelOfStep(latest.id))) {
    const open = openInJourney(journey, learned, read)
    if (open) return open
  }
  for (const course of courses) {
    const open = openInCourse(course, learned, read)
    if (open) return open
  }
  return null
}

export function continueStep(
  courses: readonly Course[],
  learned: Learned,
  read: Read,
): ContinueStep | null {
  const open = openStep(courses, learned, read)
  if (!open) return null
  const ids = 'course' in open ? courseStepIds(open.course) : journeyIds(open.journey)
  return { ...open, started: isStarted(ids, learned, read) }
}

export function useContinueStep(): ContinueStep | null {
  const courses = useCourses()
  const learned = useProgress(selectLearned)
  const read = useProgress(selectRead)
  return useMemo(() => continueStep(courses, learned, read), [courses, learned, read])
}

export function reviewStep(): ContinueStep | null {
  const journey = allJourneys()[0]
  const step = journey && journeySteps(journey)[0]
  return journey && step ? { id: stepIdOf(step), step, journey, started: false } : null
}

export function trackProgress(next: ContinueStep, learned: Learned): Progress {
  if ('journey' in next) return journeyProgress(next.journey, learned)
  return next.step.kind === 'piece'
    ? songsProgress(next.course, learned)
    : courseProgress(next.course, learned)
}

export const continueVerb = ({ started }: ContinueStep): 'startTrack' | 'continue' =>
  started ? 'continue' : 'startTrack'
