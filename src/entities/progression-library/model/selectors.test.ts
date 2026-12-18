import { describe, expect, it } from 'vitest'
import { blankProgression, catalogProgressionItems } from './selectors'

describe('catalog progressions in their order', () => {
  it('lists the progressions by their order', () => {
    expect(catalogProgressionItems().map(({ id }) => id)).toStrictEqual(['four-chords', 'cadence'])
  })

  it('places a new progression after every one there is', () => {
    expect(blankProgression('new-one', 'New one')).toMatchObject({ id: 'new-one', order: 3 })
  })
})
