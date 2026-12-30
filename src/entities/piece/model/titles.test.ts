import { expect, it } from 'vitest'
import { entryAuthor } from './titles'

it.each([
  [{ credits: [{ role: 'music', names: 'Bach' }], header: { composer: 'Petzold' } }, 'Bach'],
  [{ header: { composer: 'Petzold' } }, 'Petzold'],
  [{ header: { lyricist: 'Newton' } }, undefined],
] as const)('names the author of a song: %o', (entry, author) => {
  expect(entryAuthor(entry)).toBe(author)
})
