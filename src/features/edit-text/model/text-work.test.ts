import { expect, it } from 'vitest'
import type { CatalogEntry } from '@/shared/lib/content-source'
import { workAfterSave } from './text-work'

const entry = (tgt: string): CatalogEntry => ({
  context: 'text',
  src: 'Play',
  tgt,
  state: 'translated',
})
const before = { ru: { a: entry('Играй') } }
const saved = { ru: { a: entry('Играйте') } }
const typed = { ru: { a: entry('Сыграйте') } }
const sent = { source: 'Play C', catalogs: before, alignedTo: 'Play' }

it.each([
  ['nothing', sent, { source: 'Play C', catalogs: saved, alignedTo: 'Play C' }],
  [
    'more of the source',
    { ...sent, source: 'Play C and E' },
    { source: 'Play C and E', catalogs: saved, alignedTo: 'Play C' },
  ],
  [
    'a translation',
    { source: 'Play C', catalogs: typed, alignedTo: 'Play C' },
    { source: 'Play C', catalogs: typed, alignedTo: 'Play C' },
  ],
])('keeps %s typed while the text was being saved', (_, now, after) => {
  expect(workAfterSave(now, sent, saved)).toEqual(after)
})
