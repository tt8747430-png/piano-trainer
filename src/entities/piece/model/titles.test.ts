import { expect, it } from 'vitest'
import { entryAuthor, entryTitles } from './titles'

it.each([
  [{ credits: [{ role: 'music', names: 'Bach' }], header: { composer: 'Petzold' } }, 'Bach'],
  [{ header: { composer: 'Petzold' } }, 'Petzold'],
  [{ header: { lyricist: 'Newton' } }, undefined],
] as const)('names the author of a song: %o', (entry, author) => {
  expect(entryAuthor(entry)).toBe(author)
})

it.each([
  ['Minuet in F, BWV Anh. 113', 'Менуэт фа мажор, BWV Anh. 113', 'Minuet in F'],
  ['Arabesque, Op. 100, No. 2', 'Арабеска, соч. 100, № 2', 'Arabesque, Op. 100, No. 2'],
  ['Minuet in G', 'Менуэт соль мажор', 'Minuet in G'],
])('says %s under its translation without the number both share', (title, titleRu, secondary) => {
  expect(entryTitles({ title, titleRu }, 'ru')).toEqual({ primary: titleRu, secondary })
})
