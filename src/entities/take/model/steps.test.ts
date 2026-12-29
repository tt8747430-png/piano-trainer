import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { createTakesStore, TAKES_STORAGE_KEY, TAKES_VERSION } from './store'
import { barlinesAdded, personalSongIds } from './steps'

const opened = (storage: Storage) => createTakesStore({ storage, otherTabs: new EventTarget() })

const savedAt = (version: number, state: unknown) => {
  const storage = createMemoryStorage()
  storage.setItem(TAKES_STORAGE_KEY, JSON.stringify({ state, version }))
  return storage
}

const VERSION_1_TAKE = {
  id: 'take-1',
  pieceId: 'my-1',
  name: 'Verse',
  made: 1_760_100_000_000,
  tempo: 120,
  meter: '4/4',
  fromBar: 3,
  length: 5000,
  notes: [
    [60, 0, 400, 80],
    [62, 2500, 400, 80],
  ],
  pedals: [[100, 1900]],
}

const VERSION_2_TAKE = { ...VERSION_1_TAKE, id: 'take-2', bars: [0, 2000, 4000, 6000] }

const FREE_RECORDING = {
  id: 'take-3',
  made: 1_762_000_000_000,
  tempo: 90,
  meter: '3/4',
  length: 2000,
  bars: [0, 2000],
  notes: [[67, 0, 500, 70]],
  pedals: [],
}

describe('the takes store’s steps', () => {
  it('draws a version-1 take’s barlines as full bars of its meter at its tempo', () => {
    expect(barlinesAdded({ takes: [VERSION_1_TAKE], nextTake: 2 })).toEqual({
      takes: [{ ...VERSION_1_TAKE, bars: [0, 2000, 4000, 6000] }],
      nextTake: 2,
    })
    expect(barlinesAdded({ takes: [{ ...VERSION_1_TAKE, meter: 'x' }] })).toEqual({
      takes: [{ ...VERSION_1_TAKE, meter: 'x' }],
    })
    expect(barlinesAdded('odd')).toBe('odd')
  })

  it('keeps each take on its song under the song’s id', () => {
    expect(
      personalSongIds({
        takes: [VERSION_2_TAKE, { ...VERSION_2_TAKE, id: 'take-3', pieceId: 'bz1' }, 'odd'],
        nextTake: 4,
      }),
    ).toEqual({
      takes: [
        { ...VERSION_2_TAKE, pieceId: 'song-1' },
        { ...VERSION_2_TAKE, id: 'take-3', pieceId: 'bz1' },
        'odd',
      ],
      nextTake: 4,
    })
    expect(personalSongIds('odd')).toBe('odd')
  })

  it('reads a version-1 save forward, its take kept', () => {
    const state = opened(savedAt(1, { takes: [VERSION_1_TAKE], nextTake: 2 })).getState()
    expect(state.takes.map((take) => [take.id, take.bars, take.fromBar, take.name])).toEqual([
      ['take-1', [0, 2000, 4000, 6000], 3, 'Verse'],
    ])
    expect(state.nextTake).toBe(2)
  })

  it('reads a version-3 take unchanged and keeps the staves a take was judged on', () => {
    const state = opened(savedAt(3, { takes: [VERSION_2_TAKE], nextTake: 3 })).getState()
    expect(state.takes[0]).not.toHaveProperty('staves')
    const judged = { ...VERSION_2_TAKE, staves: ['staff1', 'staff1', 'nowhere'] }
    const read = opened(savedAt(TAKES_VERSION, { takes: [judged], nextTake: 3 })).getState()
    expect(read.takes[0]?.staves).toEqual(['staff1'])
  })

  it('reads a version-5 take unchanged, and keeps the printed bars a take was recorded over', () => {
    const state = opened(savedAt(5, { takes: [VERSION_2_TAKE], nextTake: 3 })).getState()
    expect(state.takes[0]).not.toHaveProperty('written')
    const written = [2, 3, 2]
    const saved = { takes: [{ ...VERSION_2_TAKE, written }], nextTake: 3 }
    expect(opened(savedAt(TAKES_VERSION, saved)).getState().takes[0]?.written).toEqual(written)
  })

  it('reads a version-2 save forward, its free recordings set aside', () => {
    const storage = savedAt(2, {
      takes: [VERSION_2_TAKE],
      free: [FREE_RECORDING],
      nextTake: 4,
    })
    const state = opened(storage).getState()
    expect(state.takes.map((take) => take.id)).toEqual(['take-2'])
    expect(state.nextTake).toBe(4)
    expect(
      JSON.parse(storage.getItem(`${TAKES_STORAGE_KEY}.v${TAKES_VERSION}.unread`) ?? '[]'),
    ).toEqual([{ free: [FREE_RECORDING] }])
  })

  it('merges a discarded version-2 save into the takes made since, and renames it', () => {
    const discarded = JSON.stringify({
      state: { takes: [VERSION_2_TAKE], free: [], nextTake: 3 },
      version: 2,
    })
    const fresh = { ...VERSION_2_TAKE, id: 'take-1', pieceId: 'song-9' }
    const storage = savedAt(TAKES_VERSION, { takes: [fresh], nextTake: 2 })
    storage.setItem(`${TAKES_STORAGE_KEY}.v2`, discarded)

    const store = opened(storage)

    expect(store.getState().takes.map((take) => [take.id, take.pieceId])).toEqual([
      ['take-1', 'song-9'],
      ['take-2', 'song-1'],
    ])
    expect(storage.getItem(`${TAKES_STORAGE_KEY}.v2`)).toBeNull()
    expect(storage.getItem(`${TAKES_STORAGE_KEY}.v2.recovered`)).toBe(discarded)

    store.setState({ takes: store.getState().takes.slice(0, 1) })
    expect(
      opened(storage)
        .getState()
        .takes.map((take) => take.id),
    ).toEqual(['take-1'])
  })

  it('gives a recovered take whose number was taken since a new one', () => {
    const storage = savedAt(TAKES_VERSION, {
      takes: [{ ...VERSION_2_TAKE, id: 'take-2', pieceId: 'song-9' }],
      nextTake: 3,
    })
    storage.setItem(
      `${TAKES_STORAGE_KEY}.v2`,
      JSON.stringify({ state: { takes: [VERSION_2_TAKE], nextTake: 3 }, version: 2 }),
    )
    const state = opened(storage).getState()
    expect(state.takes.map((take) => [take.id, take.pieceId])).toEqual([
      ['take-2', 'song-9'],
      ['take-3', 'song-1'],
    ])
    expect(state.nextTake).toBe(4)
  })
})
