import { afterEach, describe, expect, it } from 'vitest'
import { keepContent } from '@/shared/api/content'
import { isRecord } from '@/shared/lib'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { allCourses, courseById, coursesAbout, isBundledCourse, pieceStage } from './selectors'

afterEach(() => keepContent([]))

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

  it('leave out a song the app no longer has, so the course can be finished', () => {
    const row = SNAPSHOT_FIXTURE.find(
      ({ kind, id }) => kind === 'course' && id === 'how-to-practise',
    )
    if (!row || !isRecord(row.body)) throw new Error('no course')
    const body = { ...row.body, songs: ['house', 'gone'] }
    keepContent([{ kind: 'course', id: row.id, version: 'later', body }])
    expect(courseById('how-to-practise')?.songs).toStrictEqual(['house'])
  })

  it('drop what an updated course no longer has', () => {
    const body = bodyOf('course', 'how-to-practise')
    if (!isRecord(body)) throw new Error('no course')
    const { songs: _songs, ...rest } = body
    keepContent([{ kind: 'course', id: 'how-to-practise', version: 'later', body: rest }])
    expect(courseById('how-to-practise')?.songs).toStrictEqual([])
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
