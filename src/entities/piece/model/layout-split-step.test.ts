import { describe, expect, it } from 'vitest'
import { createHistoryStore } from './history'
import { musicSplit } from './layout-split'
import { historyLayoutIntoNotationAndScore, layoutIntoNotationAndScore } from './steps'
import { createPiecesStore, PIECES_STORAGE_KEY, PIECES_VERSION, readSharedSong } from './store'

function storageWith(entries: Record<string, string>): Storage {
  const items = new Map(Object.entries(entries))
  return {
    get length() {
      return items.size
    },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => {
      items.delete(key)
    },
    setItem: (key, value) => {
      items.set(key, String(value))
    },
  }
}

const music = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  sections: [{ kind: 'verse', lines: ['C F G C'] }],
}

const everyRule = {
  beams: 'beat',
  beamRests: 'over',
  tupletNumber: 'ratio',
  tupletBracket: 'always',
  accidentals: 'every',
  courtesy: 'hide',
  quarterTones: 'arrows',
}

const oldLayouts = {
  none: { ...music },
  format: { ...music, layout: { pageSize: 'a3', staffSize: 6, barsPerLine: 4 } },
  rules: { ...music, layout: { beams: 'beat', accidentals: 'every' } },
  both: { ...music, layout: { pageSize: 'letter', lyricsPlace: 'above', ...everyRule } },
  shifts: { ...music, layout: { labelShifts: { title: { x: 0, y: 2 } } } },
  broken: { ...music, layout: 'a4' },
  transposed: {
    ...music,
    staves: [{ name: 'Clarinet', transposition: 2, notes: 'C4/1 |' }],
    layout: { pageSize: 'a4' },
  },
}

describe('the step from pieces 28 to 29', () => {
  it('moves the notation rules out of the layout and the rest into the score layout', () => {
    expect(musicSplit(oldLayouts.none)).toEqual(music)
    expect(musicSplit(oldLayouts.format)).toEqual({
      ...music,
      layouts: { score: { pageSize: 'a3', staffSize: 6, barsPerLine: 4 } },
    })
    expect(musicSplit(oldLayouts.rules)).toEqual({
      ...music,
      notation: { beams: 'beat', accidentals: 'every' },
    })
    expect(musicSplit(oldLayouts.both)).toEqual({
      ...music,
      notation: everyRule,
      layouts: { score: { pageSize: 'letter', lyricsPlace: 'above' } },
    })
    expect(musicSplit(oldLayouts.shifts)).toEqual({
      ...music,
      layouts: { score: { labelShifts: { title: { x: 0, y: 2 } } } },
    })
    expect(musicSplit(oldLayouts.broken)).toEqual(music)
    expect(musicSplit(null)).toBeNull()
  })

  it('keeps a transposing song printed at written pitch, as it was', () => {
    expect(musicSplit(oldLayouts.transposed)).toMatchObject({
      layouts: { score: { pitch: 'written', pageSize: 'a4' } },
    })
  })

  it('splits every version, own song and the layout kept for new songs', () => {
    const saved = {
      versions: { 'piece-1': oldLayouts.both },
      songs: [
        { id: 'my-1', title: 'Mine', added: '2026-01-01T00:00:00.000Z', ...oldLayouts.rules },
      ],
      nextSong: 2,
      newLayout: { pageSize: 'a5', courtesy: 'hide' },
    }
    expect(layoutIntoNotationAndScore(saved)).toEqual({
      versions: { 'piece-1': musicSplit(oldLayouts.both) },
      songs: [
        {
          id: 'my-1',
          title: 'Mine',
          added: '2026-01-01T00:00:00.000Z',
          ...music,
          notation: { beams: 'beat', accidentals: 'every' },
        },
      ],
      nextSong: 2,
      newLayout: { format: { pageSize: 'a5' }, notation: { courtesy: 'hide' } },
    })
    expect(layoutIntoNotationAndScore('broken')).toBe('broken')
  })

  it('splits every moment of the history', () => {
    expect(
      historyLayoutIntoNotationAndScore({
        moments: { 'my-1': [{ at: 1, music: oldLayouts.format }, 'odd'] },
      }),
    ).toEqual({ moments: { 'my-1': [{ at: 1, music: musicSplit(oldLayouts.format) }, 'odd'] } })
  })

  it('reads a version 28 save into the new shape, losing nothing', () => {
    const storage = storageWith({
      [PIECES_STORAGE_KEY]: JSON.stringify({
        version: 28,
        state: {
          versions: {},
          songs: [
            { id: 'my-1', title: 'Mine', added: '2026-01-01T00:00:00.000Z', ...oldLayouts.both },
          ],
          nextSong: 2,
          annotations: {},
          recordingSync: {},
          songVersions: {},
          newLayout: { staffSize: 8, beams: 'beat' },
        },
      }),
    })
    const store = createPiecesStore({ storage, otherTabs: new EventTarget() })
    expect(PIECES_VERSION).toBe(32)
    const [song] = store.getState().songs
    expect(song?.notation).toEqual(everyRule)
    expect(song?.layouts).toEqual({ score: { pageSize: 'letter', lyricsPlace: 'above' } })
    expect(song).not.toHaveProperty('layout')
    expect(store.getState().newLayout).toEqual({
      format: { staffSize: 8 },
      notation: { beams: 'beat' },
    })
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v28`)).not.toBeNull()
  })

  it('reads a version 2 history into the new shape', () => {
    const storage = storageWith({
      'pt-history': JSON.stringify({
        version: 2,
        state: { moments: { 'my-1': [{ at: 1, music: oldLayouts.both }] } },
      }),
    })
    const store = createHistoryStore({ storage, otherTabs: new EventTarget() })
    const [moment] = store.getState().moments['song-1'] ?? []
    expect(moment?.music.notation).toEqual(everyRule)
    expect(moment?.music.layouts?.score).toEqual({ pageSize: 'letter', lyricsPlace: 'above' })
  })

  it('reads a song shared before the split', () => {
    const shared = readSharedSong({ title: 'Old', ...oldLayouts.both }, { oneLayout: true })
    expect(shared?.music.notation).toEqual(everyRule)
    expect(shared?.music.layouts?.score?.pageSize).toBe('letter')
  })
})
