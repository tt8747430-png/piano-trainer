import { afterAll, describe, expect, it, vi } from 'vitest'
import { allCourses, type Course } from '@/entities/course'
import { allJourneys, blankLesson } from '@/entities/lesson'
import { continueStep, continueVerb, openJourneyStep, trackProgress } from './continue-step'

vi.hoisted(() => {
  vi.resetModules()
})
afterAll(() => {
  vi.resetModules()
})

vi.mock('virtual:content-snapshot', async () => {
  const { default: fixture } = await import('@/shared/api/content/testing/snapshot')
  const level = (id: string, stage: string, families: readonly string[]) => ({
    kind: 'journey',
    id,
    version: 'test',
    body: {
      id,
      stage,
      title: { en: id, ru: id },
      goal: { en: id, ru: id },
      chapters: [
        {
          id: `${id}-first`,
          title: { en: id, ru: id },
          steps: families.map((family) => ({ kind: 'chords', family })),
        },
      ],
    },
  })
  return {
    default: [
      ...fixture,
      level('fluency', 'intermediate', ['sev', 'six']),
      level('musicianship', 'advanced', ['nin']),
    ],
  }
})

const trackOf = (learned: Parameters<typeof continueStep>[1]) => {
  const next = continueStep(allCourses(), learned, {})
  return next && ('course' in next ? next.course.id : next.journey.id)
}

describe('the step Learn continues with', () => {
  it('is in the first level for a new learner', () => {
    expect(allJourneys().map((each) => each.id)).toEqual(['foundations', 'fluency', 'musicianship'])
    expect(trackOf({})).toBe('foundations')
  })

  it('stays in the level of the step learned last', () => {
    expect(trackOf({ 'chords:sev': '2026-12-01T10:00:00Z' })).toBe('fluency')
  })

  it('goes on to the next level once that one is learned, then back to what was left out', () => {
    const fluency = {
      'chords:sev': '2026-12-01T10:00:00Z',
      'chords:six': '2026-12-02T10:00:00Z',
    } as const
    expect(trackOf(fluency)).toBe('musicianship')
    expect(trackOf({ ...fluency, 'chords:nin': '2026-12-03T10:00:00Z' })).toBe('foundations')
  })

  it('is the lesson begun last while nothing is learned', () => {
    const next = continueStep(
      allCourses(),
      {},
      { 'lesson:first-sounds': [0], 'course:how-to-practise/daily-plan': [0, 1] },
    )
    expect(next).toMatchObject({
      id: 'course:how-to-practise/daily-plan',
      course: { id: 'how-to-practise' },
    })
    expect(next && continueVerb(next)).toBe('continue')
  })

  it('passes over a begun lesson that is gone', () => {
    const next = continueStep(
      allCourses(),
      {},
      { 'course:how-to-practise/daily-plan': [0], 'lesson:deleted': [0] },
    )
    expect(next).toMatchObject({ id: 'course:how-to-practise/daily-plan', started: true })
  })

  it('says Start for a lesson nobody has begun', () => {
    const next = continueStep(allCourses(), {}, {})
    expect(next && continueVerb(next)).toBe('startTrack')
  })

  it('counts the songs of a course whose lessons are learned', () => {
    const learned = { 'course:how-to-practise/daily-plan': '2026-12-01T10:00:00Z' }
    const next = continueStep(allCourses(), learned, {})
    expect(next).toMatchObject({ id: 'piece:house' })
    expect(next && trackProgress(next, learned)).toEqual({ done: 0, total: 1 })
    expect(next && continueVerb(next)).toBe('continue')
  })

  it('stays in an own course after one of its lessons', () => {
    const [first] = allCourses()
    if (!first) throw new Error('no course')
    const own: Course = {
      ...first,
      id: 'course-1',
      lessonsAre: 'gathered',
      lessons: [blankLesson('lesson-5'), blankLesson('lesson-6')],
      songs: [],
    }
    const courses = [...allCourses(), own]
    const next = continueStep(courses, { 'lesson:lesson-5': '2026-12-01T10:00:00Z' }, {})
    expect(next).toMatchObject({ id: 'lesson:lesson-6', course: { id: 'course-1' }, started: true })
    expect(continueStep(courses, {}, { 'lesson:lesson-5': [0] })).toMatchObject({
      id: 'lesson:lesson-5',
      course: { id: 'course-1' },
    })
  })

  it('opens a level at the lesson begun, until one of its steps is learned', () => {
    const [foundations] = allJourneys()
    const read = { 'chords:tri': [0] }
    expect(foundations && openJourneyStep(foundations, {}, {})).toBe('lesson:first-sounds')
    expect(foundations && openJourneyStep(foundations, {}, read)).toBe('chords:tri')
    const learned = { 'chords:tri': '2026-12-01T10:00:00Z' }
    expect(foundations && openJourneyStep(foundations, learned, read)).toBe('lesson:first-sounds')
  })
})
