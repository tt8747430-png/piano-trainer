import { describe, expect, it } from 'vitest'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { allCourses, courseById, coursesAbout, isBundledCourse, pieceStage } from './selectors'

const bodyOf = (kind: string, id: string) =>
  SNAPSHOT_FIXTURE.find((row) => row.kind === kind && row.id === id)?.body

describe('the courses', () => {
  it('read each course of the snapshot and its lessons through their parsers', () => {
    expect(allCourses().map((course) => course.id)).toContain('how-to-practise')
    expect(isBundledCourse('how-to-practise')).toBe(true)
    expect(courseById('how-to-practise')).toMatchObject({
      weeks: 2,
      shelf: 'technique',
      lessons: [bodyOf('lesson', 'how-to-practise/daily-plan')],
    })
  })

  it('give each course the songs its row lists, at its stage', () => {
    expect(courseById('how-to-practise')?.songs).toStrictEqual(['house'])
    expect(pieceStage('house')).toBe('beginner')
    expect(pieceStage('psalm')).toBeUndefined()
  })

  it('read the shelf order from the catalog row, which has no about', () => {
    expect(
      SNAPSHOT_FIXTURE.filter(({ kind }) => kind === 'course').map(({ id }) => id),
    ).toStrictEqual(['first-scales', 'how-to-practise'])
    expect(allCourses().map((course) => course.id)).toStrictEqual([
      'how-to-practise',
      'first-scales',
    ])
    expect(courseById('first-scales')?.songs).toStrictEqual([])
    expect(coursesAbout()).toBeUndefined()
  })
})
