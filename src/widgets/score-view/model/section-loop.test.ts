import { expect, it } from 'vitest'
import { sectionRange } from './section-loop'

const bars = [0, 0, 1, 1, 2, 0].map((section) => ({ section }))

it('a section is looped from its first bar to its last, this time through only', () => {
  expect(sectionRange(bars, ['Verse', 'Chorus', 'Bridge'], 2)).toEqual({ first: 2, last: 3 })
  expect(sectionRange(bars, ['Verse', 'Chorus', 'Bridge'], 5)).toEqual({ first: 5, last: 5 })
})

it('neighbours printed under one name are one section', () => {
  expect(sectionRange(bars, ['Verse', 'Chorus', 'Chorus'], 2)).toEqual({ first: 2, last: 4 })
})
