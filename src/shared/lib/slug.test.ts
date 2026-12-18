import { describe, expect, it } from 'vitest'
import { slug } from './slug'

describe('slug', () => {
  it('makes an id of a name, numbering it past the ids taken', () => {
    expect(slug('Amazing Grace')).toBe('amazing-grace')
    expect(slug('Amazing Grace', ['amazing-grace'])).toBe('amazing-grace-2')
    expect(slug('Amazing Grace', (id) => id === 'amazing-grace')).toBe('amazing-grace-2')
    expect(slug('  ', [], 'lesson')).toBe('lesson')
  })

  it('never gives an id shaped as one of the learner’s own items', () => {
    expect(slug('Song 3')).toBe('song-3-2')
    expect(slug('Lesson', ['lesson'])).toBe('lesson-no-2')
    expect(slug('', ['course', 'course-no-2'], 'course')).toBe('course-no-3')
    expect(slug('Progression', ['progression'])).toBe('progression-no-2')
    expect(slug('Pattern 12', ['pattern-12-2'])).toBe('pattern-12-3')
    expect(slug('My 3')).toBe('my-3')
  })
})
