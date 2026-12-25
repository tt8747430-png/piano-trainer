import { describe, expect, it } from 'vitest'
import { EMPTY_PROGRESS } from './types'
import { practiceRecord } from './record'

const AT = '2026-12-25T07:00:00.000Z'

describe('the practice record', () => {
  it('counts the lessons finished in Learn, in a level or a course', () => {
    const { lessonsDone, songsLearned } = practiceRecord({
      ...EMPTY_PROGRESS,
      learned: {
        'lesson:tensions': AT,
        'course:rhythm-basics/quarter-rest-and-tie': AT,
        'piece:bz1': AT,
        'scale:major': AT,
      },
    })
    expect(lessonsDone).toBe(2)
    expect(songsLearned).toBe(1)
  })

  it('leaves out the parts of a song practised in the Player', () => {
    const { lessonsDone } = practiceRecord({
      ...EMPTY_PROGRESS,
      lessons: { 'bz1:bars:1-4': AT },
    })
    expect(lessonsDone).toBe(0)
  })
})
