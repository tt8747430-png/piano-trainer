import { expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { createTakesStore, TAKES_STORAGE_KEY, TAKES_VERSION } from './store'

const TAKE = {
  id: 'take-1',
  pieceId: 'song-1',
  made: 1_760_100_000_000,
  tempo: 120,
  meter: '4/4',
  length: 1000,
  notes: [[60, 0, 400, 80]],
  pedals: [],
  bars: [0, 2000],
}

it.each([
  ['a whole tempo', 120, 1],
  ['quaver = 75, counted in crotchets', 37.5, 1],
  ['crotchet = 100, counted in dotted crotchets', 672_000 / 10_080, 1],
  ['a tempo below the slowest', 4, 0],
  ['a tempo above the fastest', 1000, 0],
  ['no tempo', null, 0],
])('reads a saved recording at %s', (_, tempo, kept) => {
  const storage = createMemoryStorage()
  storage.setItem(
    TAKES_STORAGE_KEY,
    JSON.stringify({ state: { takes: [{ ...TAKE, tempo }] }, version: TAKES_VERSION }),
  )
  const store = createTakesStore({ storage, otherTabs: new EventTarget() })
  expect(store.getState().takes).toHaveLength(kept)
})
