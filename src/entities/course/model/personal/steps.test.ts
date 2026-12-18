import { describe, expect, it } from 'vitest'
import { PERSONAL_STEPS } from './steps'

describe('the personal library save, version 1 to 2', () => {
  it('names each course and its line in both languages, as a lesson is', () => {
    const v1 = {
      lessons: [],
      courses: [
        { id: 'own-course-1', title: 'Hymns', line: 'Sunday', look: {}, lessons: ['own-lesson-1'] },
      ],
      nextLesson: 2,
      nextCourse: 2,
    }
    expect(PERSONAL_STEPS[1](v1)).toStrictEqual({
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

  it('gives a course saved without a line an empty one, so the course is kept', () => {
    const v1 = {
      lessons: [],
      courses: [{ id: 'own-course-1', title: 'Hymns', look: {}, lessons: [] }],
      nextLesson: 1,
      nextCourse: 2,
    }
    expect(PERSONAL_STEPS[1](v1)).toStrictEqual({
      ...v1,
      courses: [
        {
          id: 'own-course-1',
          title: { en: 'Hymns', ru: 'Hymns' },
          line: { en: '', ru: '' },
          look: {},
          lessons: [],
        },
      ],
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(PERSONAL_STEPS[1]('broken')).toBe('broken')
  })
})

describe('the personal library save, version 2 to 3', () => {
  it('calls what a course is for its summary, as every course does', () => {
    const v2 = {
      lessons: [],
      courses: [{ id: 'own-course-1', title: { en: 'A', ru: 'A' }, line: { en: 'B', ru: 'B' } }],
    }
    expect(PERSONAL_STEPS[2](v2)).toStrictEqual({
      lessons: [],
      courses: [{ id: 'own-course-1', title: { en: 'A', ru: 'A' }, summary: { en: 'B', ru: 'B' } }],
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(PERSONAL_STEPS[2]('broken')).toBe('broken')
  })
})

describe('the personal library save, version 3 to 4', () => {
  it('leaves each course on no shelf yet, so it sits on the first', () => {
    const v3 = { lessons: [], courses: [{ id: 'own-course-1', title: { en: 'Set', ru: 'Set' } }] }
    expect(PERSONAL_STEPS[3](v3)).toStrictEqual({
      lessons: [],
      courses: [{ id: 'own-course-1', title: { en: 'Set', ru: 'Set' }, shelf: null }],
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(PERSONAL_STEPS[3]('broken')).toBe('broken')
  })
})

describe('the personal library save, version 4 to 5', () => {
  const section = (blocks: readonly unknown[]) => ({ heading: { en: 'A', ru: 'A' }, blocks })
  const lessonWith = (id: string, blocks: readonly unknown[], after?: readonly string[]) => ({
    id,
    title: { en: 'Mine', ru: 'Mine' },
    summary: { en: '', ru: '' },
    sections: [section(blocks)],
    ...(after ? { after } : {}),
  })

  it('gives the lessons, the courses and what a lesson opens their per-kind ids', () => {
    const v4 = {
      lessons: [
        lessonWith(
          'own-lesson-1',
          [
            { kind: 'pattern', pattern: 'my-2', piece: 'my-3' },
            { kind: 'pattern', pattern: 'waltz', piece: 'bz1' },
            {
              kind: 'link',
              title: { en: 'Go', ru: 'Go' },
              target: { opens: 'lesson', lesson: 'own-lesson-2' },
            },
            {
              kind: 'link',
              title: { en: 'Go', ru: 'Go' },
              target: { opens: 'lesson', lesson: 'scales' },
            },
            {
              kind: 'link',
              title: { en: 'Play', ru: 'Play' },
              target: { opens: 'piece', piece: 'my-3', pattern: 'my-2' },
            },
            {
              kind: 'link',
              title: { en: 'Chord', ru: 'Chord' },
              target: { opens: 'chords', chord: 'my-2' },
            },
            { kind: 'text', text: { en: 'my-2', ru: 'my-2' } },
          ],
          ['own-lesson-2', 'basics'],
        ),
        { id: 'own-lesson-2', sections: 'unread' },
      ],
      courses: [
        {
          id: 'own-course-1',
          title: { en: 'Hymns', ru: 'Hymns' },
          summary: { en: '', ru: '' },
          look: {},
          shelf: null,
          lessons: ['own-lesson-1', 'first-steps', 'own-lesson-2'],
        },
      ],
      nextLesson: 3,
      nextCourse: 2,
    }
    expect(PERSONAL_STEPS[4](v4)).toStrictEqual({
      lessons: [
        lessonWith(
          'lesson-1',
          [
            { kind: 'pattern', pattern: 'pattern-2', piece: 'song-3' },
            { kind: 'pattern', pattern: 'waltz', piece: 'bz1' },
            {
              kind: 'link',
              title: { en: 'Go', ru: 'Go' },
              target: { opens: 'lesson', lesson: 'lesson-2' },
            },
            {
              kind: 'link',
              title: { en: 'Go', ru: 'Go' },
              target: { opens: 'lesson', lesson: 'scales' },
            },
            {
              kind: 'link',
              title: { en: 'Play', ru: 'Play' },
              target: { opens: 'piece', piece: 'song-3', pattern: 'pattern-2' },
            },
            {
              kind: 'link',
              title: { en: 'Chord', ru: 'Chord' },
              target: { opens: 'chords', chord: 'my-2' },
            },
            { kind: 'text', text: { en: 'my-2', ru: 'my-2' } },
          ],
          ['lesson-2', 'basics'],
        ),
        { id: 'lesson-2', sections: 'unread' },
      ],
      courses: [
        {
          id: 'course-1',
          title: { en: 'Hymns', ru: 'Hymns' },
          summary: { en: '', ru: '' },
          look: {},
          shelf: null,
          lessons: ['lesson-1', 'first-steps', 'lesson-2'],
        },
      ],
      nextLesson: 3,
      nextCourse: 2,
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(PERSONAL_STEPS[4]('broken')).toBe('broken')
    expect(PERSONAL_STEPS[4]({ lessons: 'odd' })).toStrictEqual({ lessons: 'odd' })
  })
})
