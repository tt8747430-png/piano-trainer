import { describe, expect, it } from 'vitest'
import { coursesInFront } from './courses-in-front'

const built = (id: string) => ({ id, lessonsAre: 'contained' as const })
const own = (id: string) => ({ id, lessonsAre: 'gathered' as const })
const order = (courses: readonly { readonly id: string }[]) => courses.map(({ id }) => id)

describe('the courses in front on Learn', () => {
  const courses = [built('intro'), built('hands'), own('mine'), built('rhythm'), own('second')]

  it("puts the learner's own courses before the built-in ones", () => {
    expect(order(coursesInFront(courses, undefined))).toEqual([
      'mine',
      'second',
      'intro',
      'hands',
      'rhythm',
    ])
  })

  it('keeps the course in progress first', () => {
    expect(order(coursesInFront(courses, 'hands'))).toEqual([
      'hands',
      'mine',
      'second',
      'intro',
      'rhythm',
    ])
  })
})
