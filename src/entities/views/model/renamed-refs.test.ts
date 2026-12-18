import { describe, expect, it } from 'vitest'
import { renameHref, renamePath, renameStepId } from './renamed-refs'

describe('the paths of the learner’s own items, renamed per kind', () => {
  it('renames each kind by where it sits in the path', () => {
    expect(renamePath('/play/my-3')).toBe('/play/song-3')
    expect(renamePath('/edit/my-3/takes/take-1')).toBe('/edit/song-3/takes/take-1')
    expect(renamePath('/songs/my-3/sections/verse')).toBe('/songs/song-3/sections/verse')
    expect(renamePath('/practice/accompaniment/patterns/my-2/edit')).toBe(
      '/practice/accompaniment/patterns/pattern-2/edit',
    )
    expect(renamePath('/practice/progressions/mine-4')).toBe('/practice/progressions/progression-4')
    expect(renamePath('/lessons/own-lesson-1/edit')).toBe('/lessons/lesson-1/edit')
    expect(renamePath('/courses/own-course-2/own-lesson-5')).toBe('/courses/course-2/lesson-5')
    expect(renamePath('/courses/own-course-2/edit')).toBe('/courses/course-2/edit')
  })

  it('leaves catalog ids, other pages and a shape in the wrong place as they are', () => {
    expect(renamePath('/play/minuet-in-g')).toBe('/play/minuet-in-g')
    expect(renamePath('/practice/progressions/my-4')).toBe('/practice/progressions/my-4')
    expect(renamePath('/songs')).toBe('/songs')
    expect(renamePath('/play/walk')).toBe('/play/walk')
  })

  it('renames the pattern and course in a link’s search, and nothing else', () => {
    expect(renameHref('/play/my-3?pattern=my-2&course=own-course-1&key=my-2')).toBe(
      '/play/song-3?pattern=pattern-2&course=course-1&key=my-2',
    )
    expect(renameHref('/practice/accompaniment/patterns/new?from=my-2')).toBe(
      '/practice/accompaniment/patterns/new?from=pattern-2',
    )
    expect(renameHref('/play/jam')).toBe('/play/jam')
  })

  it('renames step ids by their kind', () => {
    expect(renameStepId('lesson:own-lesson-1')).toBe('lesson:lesson-1')
    expect(renameStepId('course:own-course-2/own-lesson-5')).toBe('course:course-2/lesson-5')
    expect(renameStepId('course:basics/own-lesson-5')).toBe('course:basics/lesson-5')
    expect(renameStepId('piece:my-3')).toBe('piece:song-3')
    expect(renameStepId('chords:triads')).toBe('chords:triads')
  })
})
