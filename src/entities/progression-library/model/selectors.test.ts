import { describe, expect, it } from 'vitest'
import { blankProgression, libraryProgressions } from './selectors'

describe('library progressions in their order', () => {
  it('lists the progressions by their order', () => {
    expect(libraryProgressions().map(({ id }) => id)).toStrictEqual(['four-chords', 'cadence'])
  })

  it('places a new progression after every one there is', () => {
    expect(blankProgression('mine', 'Mine')).toMatchObject({ id: 'mine', order: 3 })
  })
})
