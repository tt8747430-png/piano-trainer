import { describe, expect, it } from 'vitest'
import { LEARNER_COURSES_STEPS } from './steps'

describe('the own lessons save, version 1 to 2', () => {
  it('names each course and its line in both languages, as a lesson is', () => {
    const v1 = {
      lessons: [],
      courses: [
        { id: 'own-course-1', title: 'Hymns', line: 'Sunday', look: {}, lessons: ['own-lesson-1'] },
      ],
      nextLesson: 2,
      nextCourse: 2,
    }
    expect(LEARNER_COURSES_STEPS[1](v1)).toStrictEqual({
      ...v1,
      courses: [
        {
          id: 'own-course-1',
          title: { en: 'Hymns', ru: 'Hymns' },
          line: { en: 'Sunday', ru: 'Sunday' },
          look: {},
          lessons: ['own-lesson-1'],
        },
      ],
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(LEARNER_COURSES_STEPS[1]('broken')).toBe('broken')
  })
})
