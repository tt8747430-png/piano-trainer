import { describe, expect, it } from 'vitest'
import { defaultStyleId } from '@/entities/pattern/@x/piece'
import { createMemoryStorage } from '@/shared/lib'
import { CHORD_SHEETS_STORAGE_KEY } from './chord-sheets-save'
import { chordSheetsBecomeSongs } from './chord-sheets-step'
import { chordTrackOfSong, sheetOfTrack } from './chord-track'
import { IN_HAND } from './chord-tracks'
import { createPiecesStore, PIECES_STORAGE_KEY, PIECES_VERSION } from './store'
import { sheetToText } from '@piano/music/arrangement'

const SETTINGS = {
  piano: { on: true, level: 60 },
  bass: { on: false, level: 70 },
  drums: { on: true, level: 50 },
  countIn: 2,
  click: true,
  plays: 3,
  volume: 90,
  transpose: -2,
}

const SUNDAY = {
  id: 'sheet-4',
  name: 'Sunday set',
  text: 'G 4/4; intro i2: G | C; verse x2 mA-B fill: G D Em C',
  draft: 'G 4/4; verse x3 break: G:2 D:2 | Em C',
  style: 'worship-1',
  tempo: 72,
  settings: SETTINGS,
  online: {
    id: '0b6f2a2e-3f4c-4a55-9c55-1f0d7c3c9a11',
    canEdit: true,
    mine: true,
    revision: 4,
    unsent: false,
  },
}

const WALTZ = { id: 'sheet-5', name: 'Waltz', text: 'F 3/4; verse: F | C7:6', tempo: 120 }

const CHORD_SHEETS = {
  scratch: { text: 'D 3/4; verse: D A', draft: null, style: 'pattern:pattern-2', tempo: 90 },
  scratchName: 'ii–V–I',
  sheets: [SUNDAY, WALTZ, { id: 'sheet-6', name: 'Unread', text: 'no key; verse: C' }],
  nextId: 7,
  recent: ['sheet-5', IN_HAND, 'sheet-9'],
}

const KEPT_SONG = {
  id: 'song-2',
  title: 'Kept',
  added: '2026-11-01T09:00:00.000Z',
  flows: [
    { id: 'f1', music: { key: 'C', meter: '4/4', tempo: 80, pattern: 'r1', lines: ['{verse} C'] } },
  ],
}

describe('the pieces save, version 45 to 46', () => {
  it('leaves a save with no chord sheets as it is', () => {
    const saved = { songs: [KEPT_SONG], nextSong: 3 }
    expect(chordSheetsBecomeSongs(saved)).toBe(saved)
  })

  it('makes each chord sheet a song whose music is a chord track, numbered after the songs', () => {
    const read = chordSheetsBecomeSongs({
      songs: [KEPT_SONG],
      nextSong: 3,
      chordSheets: CHORD_SHEETS,
    })
    expect(read).toStrictEqual({
      songs: [
        KEPT_SONG,
        {
          id: 'song-3',
          title: 'Sunday set',
          band: { style: 'worship-1', ...SETTINGS, sound: 'piano' },
          flows: [
            {
              id: 'f1',
              music: {
                key: 'G',
                meter: '4/4',
                tempo: 72,
                pattern: 'r1',
                lines: ['{intro i=2} G C', '{verse m=A-B into=fill} |: G D Em C :|'],
              },
            },
          ],
          added: new Date(0).toISOString(),
        },
        {
          id: 'song-4',
          title: 'Waltz',
          band: {
            style: defaultStyleId(),
            piano: { on: true, level: 80 },
            sound: 'piano',
            bass: { on: true, level: 70 },
            drums: { on: true, level: 70 },
            countIn: 1,
            click: false,
            plays: 0,
            volume: 80,
            transpose: 0,
          },
          flows: [
            {
              id: 'f1',
              music: {
                key: 'F',
                meter: '3/4',
                tempo: 120,
                pattern: 'r1',
                lines: ['{verse} F C7@6'],
              },
            },
          ],
          added: new Date(0).toISOString(),
        },
      ],
      nextSong: 5,
      chordTracks: {
        inHand: {
          name: 'ii–V–I',
          key: 'D',
          meter: '3/4',
          lines: ['{verse} D A'],
          tempo: 90,
          band: expect.objectContaining({ style: 'pattern:pattern-2' }),
        },
        drafts: {
          'song-3': {
            key: 'G',
            meter: '4/4',
            lines: ['{verse into=break} |: G@2-D@2 Em@4-C@4 :|x3'],
          },
        },
        links: { 'song-3': SUNDAY.online },
        recent: ['song-4', IN_HAND],
      },
    })
  })

  it('reads the sheets of every version of the chord sheets save', () => {
    const storage = createMemoryStorage()
    const old = JSON.stringify({
      state: { scratch: CHORD_SHEETS.scratch, mine: [SUNDAY, WALTZ], nextId: 6 },
      version: 2,
    })
    const pieces = JSON.stringify({ state: { songs: [KEPT_SONG], nextSong: 3 }, version: 45 })
    storage.setItem(CHORD_SHEETS_STORAGE_KEY, old)
    storage.setItem(PIECES_STORAGE_KEY, pieces)

    const state = createPiecesStore({ storage, otherTabs: new EventTarget() }).getState()

    expect(PIECES_VERSION).toBe(52)
    expect(state.songs.map((song) => [song.id, song.title])).toEqual([
      ['song-2', 'Kept'],
      ['song-3', 'Sunday set'],
      ['song-4', 'Waltz'],
    ])
    const sunday = state.songs[1]
    const track = sunday ? chordTrackOfSong(sunday) : null
    const sheet = track ? sheetOfTrack(track) : null
    expect(sheet && sheetToText(sheet)).toBe(
      'G 4/4; intro i2: G | C; verse x2 mA-B fill: G | D | Em | C',
    )
    expect(sunday?.band?.transpose).toBe(-2)
    expect(state.chordTracks.drafts['song-3']?.lines).toEqual([
      '{verse into=break} |: G@2-D@2 Em@4-C@4 :|x3',
    ])
    expect(state.chordTracks.inHand.tempo).toBe(90)
    expect(storage.getItem(CHORD_SHEETS_STORAGE_KEY)).toBeNull()
    expect(storage.getItem(`${CHORD_SHEETS_STORAGE_KEY}.v2`)).toBe(old)
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v45`)).toBe(pieces)
  })

  it('reads the chord sheets once', () => {
    const storage = createMemoryStorage()
    storage.setItem(
      CHORD_SHEETS_STORAGE_KEY,
      JSON.stringify({ state: { sheets: [WALTZ], nextId: 6 }, version: 5 }),
    )
    createPiecesStore({ storage, otherTabs: new EventTarget() })
    const again = createPiecesStore({ storage, otherTabs: new EventTarget() }).getState()
    expect(again.songs.map((song) => song.title)).toEqual(['Waltz'])
  })
})
