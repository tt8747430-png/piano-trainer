import { describe, expect, it } from 'vitest'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { allCourses, courseById, isBundledCourse } from './selectors'

const bodyOf = (kind: string, id: string) =>
  SNAPSHOT_FIXTURE.find((row) => row.kind === kind && row.id === id)?.body

describe('the courses', () => {
  it('read each course of the snapshot and its lessons through their parsers', () => {
    expect(allCourses().map((course) => course.id)).toStrictEqual(['how-to-practise'])
    expect(isBundledCourse('how-to-practise')).toBe(true)
    expect(courseById('how-to-practise')).toMatchObject({
      weeks: 2,
      shelf: 'technique',
      lessons: [bodyOf('lesson', 'how-to-practise/daily-plan')],
    })
  })
})
