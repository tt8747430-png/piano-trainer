import { describe, expect, it } from 'vitest'
import { allCourses } from '@/entities/course'
import { shelvesOf } from './shelf-order'

const idsOn = (courses: readonly string[]) =>
  shelvesOf({ courses }).flatMap((shelf) => shelf.courses.map(({ id }) => id))

describe('the shelves while courses are put in order', () => {
  it('hold a course published after the order was saved', () => {
    const ids = allCourses().map(({ id }) => id)
    const [first] = ids
    if (!first) throw new Error('There is a course')
    expect(ids.length).toBeGreaterThan(1)
    expect(idsOn([first]).toSorted()).toEqual(ids.toSorted())
  })
})
