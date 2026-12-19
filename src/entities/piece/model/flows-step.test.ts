import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { flowsOfMusic } from './flows-step'
import { songInMovements } from './movements-step'
import { flowCasts, songFlows } from './flows'
import { musicWithChanges } from './version-changes'
import { createHistoryStore, HISTORY_VERSION } from './history'
import { sharedMusicInBars } from './sections-step'
import { createPiecesStore, PIECES_STORAGE_KEY, PIECES_VERSION, savedPieces } from './store'
import { historySongsHoldFlows, songsHoldFlows } from './steps'

const MUSIC = { key: 'C', meter: '4/4', tempo: 80, pattern: 'r1', lines: ['{verse} C F'] }
const SONG = {
  ...MUSIC,
  title: 'Two',
  staves: [{ notes: 'C5/4 | F4/4' }],
  lyricsOn: 0,
  players: [{ id: 'v', kind: 'solo', instruments: [{ instrument: 'voice', staves: ['staff0'] }] }],
}

const MOVED = {
  ...MUSIC,
  title: 'Suite',
  lines: ['{verse} C G', '{chorus label=Finale} Mvt {key=G} {meter=3/4} G D'],
  staves: [{ notes: 'C5/4 | G4/4 | B4/3 | A4/3' }],
}

describe('the step that puts a song’s music into movements', () => {
  it('moves the music into one movement, lifting the song’s own fields out, in its versions too', () => {
    const body = {
      id: 'two',
      kind: 'song',
      ...SONG,
      versions: [{ id: 'easy', name: { en: 'Easy', ru: 'Лёгкая' }, music: MUSIC }],
    }
    expect(flowsOfMusic(body)).toEqual({
      id: 'two',
      kind: 'song',
      title: 'Two',
      lyricsOn: 0,
      players: SONG.players,
      flows: [{ id: 'f1', music: { ...MUSIC, staves: SONG.staves } }],
      versions: [{ ...body.versions[0], music: { flows: [{ id: 'f1', music: MUSIC }] } }],
    })
  })

  it('leaves songs already in movements, and progression songs, as they are', () => {
    expect(songInMovements(MUSIC)).toEqual(flowsOfMusic(MUSIC))
    const held = { title: 'x', flows: [{ id: 'f1', music: MUSIC }] }
    expect(flowsOfMusic(held)).toBe(held)
    const degree = { ...MUSIC, progression: 'I IV' }
    expect(flowsOfMusic(degree)).toBe(degree)
  })

  it('splits the song at each New movement mark, the bars after it numbered afresh', () => {
    const moved = songInMovements(MOVED)
    expect(moved).toMatchObject({
      title: 'Suite',
      flows: [
        { id: 'f1', music: { key: 'C', meter: '4/4', lines: ['{verse} C G'] } },
        {
          id: 'f2',
          title: 'Finale',
          music: { key: 'G', meter: '3/4', lines: ['{chorus label=Finale} G D'] },
        },
      ],
    })
    expect(JSON.stringify(moved)).not.toContain('Mvt')
    expect(moved).toMatchObject({
      flows: [
        { music: { staves: [{ notes: 'C5/4 | G4/4' }] } },
        { music: { staves: [{ notes: 'B4/3 | A4/3' }] } },
      ],
    })
  })

  it('runs on shared songs read from before the step', () => {
    expect(sharedMusicInBars(MUSIC)).toEqual({ flows: [{ id: 'f1', music: MUSIC }] })
  })

  it('carries a version-41 save forward, splitting its marked songs, and keeps the old save', () => {
    const storage = createMemoryStorage()
    const song = { id: 'song-1', added: '2026-11-01T09:00:00.000Z', ...MOVED }
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({
        state: { versions: { two: SONG }, songs: [song], nextSong: 2 },
        version: 41,
      }),
    )
    const state = createPiecesStore({ storage, otherTabs: new EventTarget() }).getState()
    expect(PIECES_VERSION).toBe(48)
    const two = state.versions.two && musicWithChanges(undefined, state.versions.two)
    expect(two).toMatchObject({ lines: ['{verse} C F'], players: SONG.players })
    const [read] = state.songs
    expect(read && flowCasts(read)).toEqual([{ id: 'f1' }, { id: 'f2', title: 'Finale' }])
    expect(read && songFlows(read)[1]?.music).toMatchObject({ key: 'G', meter: '3/4' })
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v41`)).not.toBeNull()
    expect(songsHoldFlows({ versions: { two: SONG } })).toMatchObject({
      versions: { two: { flows: [{ id: 'f1' }] } },
    })
  })

  it('saves every movement of a song, and reads them back', () => {
    const storage = createMemoryStorage()
    const music = songInMovements(MOVED)
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({ state: { versions: { two: music }, songs: [], nextSong: 1 }, version: 42 }),
    )
    const state = createPiecesStore({ storage, otherTabs: new EventTarget() }).getState()
    const read = state.versions.two && musicWithChanges(undefined, state.versions.two)
    expect(read && flowCasts(read).map((cast) => cast.id)).toEqual(['f1', 'f2'])
    expect(savedPieces(state)).toMatchObject({
      versions: {
        two: { set: { title: 'Suite' }, movements: [{ id: 'f1' }, { id: 'f2', title: 'Finale' }] },
      },
    })
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v42.unread`)).toBeNull()
  })

  it('moves the history’s moments into movements', () => {
    expect(HISTORY_VERSION).toBe(15)
    expect(historySongsHoldFlows({ moments: { two: [{ at: 1, music: MUSIC }] } })).toEqual({
      moments: { two: [{ at: 1, music: { flows: [{ id: 'f1', music: MUSIC }] } }] },
    })
    const storage = createMemoryStorage()
    storage.setItem(
      'pt-history',
      JSON.stringify({
        state: {
          moments: {
            two: [{ at: 1, music: MUSIC, added: 1, removed: 0, bars: [0] }],
          },
        },
        version: 13,
      }),
    )
    const state = createHistoryStore({ storage, otherTabs: new EventTarget() }).getState()
    expect(state.moments.two?.[0]?.music).toMatchObject({ lines: ['{verse} C F'] })
  })
})
