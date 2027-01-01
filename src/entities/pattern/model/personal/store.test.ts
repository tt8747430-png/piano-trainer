import { expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { figureBook } from '../figure-book'
import { firstPattern } from '../groups'
import { personalPatternSource } from './sources'
import { createPersonalPatternsStore, PATTERNS_STORAGE_KEY, PATTERNS_VERSION } from './store'

const book = figureBook()
const name = { en: 'Mine', ru: 'Моя' }
const known = { id: 'pattern-1', name, rh: book.rh.ids[0], lh: book.lh.ids[0] }
const newer = { id: 'pattern-2', name, rh: known.rh, lh: 'a-figure-of-tomorrow' }

it('keeps what another device saved of content this one does not have yet, and shows the rest', () => {
  const saved = {
    favourites: [firstPattern(), 'a-pattern-of-tomorrow', 'pattern-2', 'pattern-9'],
    hidden: ['another-of-tomorrow'],
    patterns: [known, newer],
  }
  const storage = createMemoryStorage()
  storage.setItem(PATTERNS_STORAGE_KEY, JSON.stringify({ state: saved, version: PATTERNS_VERSION }))
  const store = createPersonalPatternsStore({ storage, otherTabs: new EventTarget() })
  expect(store.getState()).toEqual({
    ...saved,
    favourites: [firstPattern(), 'a-pattern-of-tomorrow', 'pattern-2'],
  })
  expect(
    personalPatternSource(store)
      .items()
      .map(({ id }) => id),
  ).toEqual(['pattern-1'])
})
