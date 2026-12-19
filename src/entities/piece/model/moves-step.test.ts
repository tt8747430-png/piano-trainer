import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { createHistoryStore, HISTORY_VERSION, savedHistory } from './history'
import { moveOfLabelKey, movesOfLabelShifts, movesUnified, notesMoved } from './moves-step'
import { readMarks } from './note-marks'
import { sharedMusicInBars } from './sections-step'
import { historyMovesBecomeOneOffset, movesBecomeOneOffset } from './steps'
import { createPiecesStore, PIECES_STORAGE_KEY, savedPieces } from './store'

const BEFORE = 43

const MUSIC = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F G C'],
}

const OLD_NOTES = 'C5/4[stacc,vo:stacc=2+dynamic=-3,ff,ho:dynamic=4] | D5/4[vo:octave=1,8va] | E5/4'
const NEW_NOTES = 'C5/4[stacc,off:stacc=0;2+dynamic=4;-3,ff] | D5/4[off:octave=0;1,8va] | E5/4'

const OLD_SPAN = {
  kind: 'slur',
  from: { bar: 1, beat: '0' },
  to: { bar: 2, beat: '0' },
  offsets: { slur: 2, arch: 3 },
  shifts: { slur: -1 },
}
const NEW_SPAN = {
  kind: 'slur',
  from: { bar: 1, beat: '0' },
  to: { bar: 2, beat: '0' },
  offset: { slur: { x: -1, y: 2 }, arch: { x: 0, y: 3 } },
}

const OLD_SHIFTS = {
  title: { x: 0, y: 2 },
  credits: { x: 0, y: -1 },
  chords: { x: 0, y: 3 },
  chord960: { x: 2, y: -2 },
  b4: { x: 1, y: 0 },
  s2: { x: 0, y: 1 },
  rehearsal3: { x: -2, y: 4 },
  toCoda7: { x: 0, y: -2 },
  verse1: { x: 0, y: 5 },
  'rest-treble-480': { x: 0, y: -4 },
  'rest-staff1-0': { x: 0, y: 2 },
}
const NEW_MOVES = {
  title: { text: { x: 0, y: -2 } },
  credits: { text: { x: 0, y: 1 } },
  chords: { row: { x: 0, y: -3 } },
  'chord@960': { symbol: { x: 2, y: 2 } },
  'bar@4': { label: { x: 1, y: 0 } },
  'section@2': { label: { x: 0, y: -1 } },
  'bar@3': { rehearsal: { x: -2, y: -4 } },
  'bar@7': { toCoda: { x: 0, y: 2 } },
  'verse@1': { text: { x: 0, y: -5 } },
  'rh@480': { rest: { x: 0, y: 4 } },
  'staff1@0': { rest: { x: 0, y: -2 } },
}

const OLD_SONG = {
  id: 'song-1',
  title: 'Morning',
  added: '2026-11-01T09:00:00.000Z',
  layouts: {
    score: { staffSize: 6, labelShifts: OLD_SHIFTS },
    parts: { p1: { labelShifts: { title: { x: 0, y: 1 } } } },
    custom: [
      { id: 'c1', name: 'Mine', players: [], format: { labelShifts: { b1: { x: 0, y: 0 } } } },
    ],
  },
  flows: [
    {
      id: 'f1',
      music: {
        ...MUSIC,
        staves: [{ notes: OLD_NOTES, spans: [OLD_SPAN] }],
        hands: { rh: OLD_NOTES },
      },
    },
  ],
}
const NEW_SONG = {
  ...OLD_SONG,
  layouts: {
    score: { staffSize: 6, moves: NEW_MOVES },
    parts: { p1: { moves: { title: { text: { x: 0, y: -1 } } } } },
    custom: [{ id: 'c1', name: 'Mine', players: [], format: {} }],
  },
  flows: [
    {
      id: 'f1',
      music: {
        ...MUSIC,
        staves: [{ notes: NEW_NOTES, spans: [NEW_SPAN] }],
        hands: { rh: NEW_NOTES },
      },
    },
  ],
}

describe('the step that makes every move one offset', () => {
  it('joins a note’s vertical and horizontal offsets into one offset per mark', () => {
    expect(notesMoved(OLD_NOTES)).toBe(NEW_NOTES)
    expect(readMarks('stacc,off:stacc=0;2+dynamic=4;-3,ff')).toEqual({
      articulations: ['staccato'],
      dynamic: 'ff',
      offset: { stacc: { x: 0, y: 2 }, dynamic: { x: 4, y: -3 } },
    })
    expect(notesMoved('C5/4[txt:a] | D5/4')).toBe('C5/4[txt:a] | D5/4')
  })

  it('maps every label key to its item and flips its height to point up', () => {
    expect(movesOfLabelShifts(OLD_SHIFTS)).toEqual(NEW_MOVES)
    expect(moveOfLabelKey('rest-nowhere-3')).toBeNull()
    expect(moveOfLabelKey('P1')).toBeNull()
  })

  it('moves songs, their layouts, spans and versions’ changes', () => {
    const changes = {
      set: { layouts: { score: { labelShifts: { title: { x: 0, y: 2 } } } } },
      flows: {
        f1: {
          set: { spans: [OLD_SPAN] },
          staves: { at: { 0: { notes: { at: { 1: ' D5/4[vo:octave=1,8va] ' } } } } },
        },
      },
    }
    const saved = {
      songs: [OLD_SONG],
      songVersions: { 'song-1': { list: [{ id: 'v1', name: 'Slow', params: {}, changes }] } },
      newLayout: { format: { labelShifts: { chords: { x: 0, y: 1 } } } },
    }
    expect(movesBecomeOneOffset(saved)).toEqual({
      songs: [NEW_SONG],
      songVersions: {
        'song-1': {
          list: [
            {
              id: 'v1',
              name: 'Slow',
              params: {},
              changes: {
                set: { layouts: { score: { moves: { title: { text: { x: 0, y: -2 } } } } } },
                flows: {
                  f1: {
                    set: { spans: [NEW_SPAN] },
                    staves: { at: { 0: { notes: { at: { 1: ' D5/4[off:octave=0;1,8va] ' } } } } },
                  },
                },
              },
            },
          ],
        },
      },
      newLayout: { format: { moves: { chords: { row: { x: 0, y: -1 } } } } },
    })
    expect(movesBecomeOneOffset('broken')).toBe('broken')
  })

  it('reads a version-43 save forward and keeps the old one', () => {
    const storage = createMemoryStorage()
    const old = JSON.stringify({
      state: {
        songs: [
          {
            ...OLD_SONG,
            flows: [
              { id: 'f1', music: { ...MUSIC, staves: [{ notes: OLD_NOTES, spans: [OLD_SPAN] }] } },
            ],
          },
        ],
        nextSong: 2,
      },
      version: BEFORE,
    })
    storage.setItem(PIECES_STORAGE_KEY, old)
    const state = createPiecesStore({ storage, otherTabs: new EventTarget() }).getState()
    expect(state.songs[0]?.layouts?.score?.moves).toEqual(NEW_MOVES)
    const written = JSON.stringify(savedPieces(state))
    expect(written).toContain(NEW_NOTES)
    expect(written).toContain(JSON.stringify(NEW_SPAN.offset))
    expect(written).not.toMatch(/labelShifts|"offsets"|"shifts"|vo:|ho:/)
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v${BEFORE}`)).toBe(old)
  })

  it('moves the history’s moments and keeps the old history', () => {
    expect(HISTORY_VERSION).toBe(15)
    const music = { flows: [{ id: 'f1', music: { ...MUSIC, staves: [{ notes: OLD_NOTES }] } }] }
    expect(historyMovesBecomeOneOffset({ moments: { two: [{ at: 1, music }] } })).toEqual({
      moments: {
        two: [
          {
            at: 1,
            music: { flows: [{ id: 'f1', music: { ...MUSIC, staves: [{ notes: NEW_NOTES }] } }] },
          },
        ],
      },
    })
    const storage = createMemoryStorage()
    const old = JSON.stringify({ state: { moments: { two: [{ at: 1, music }] } }, version: 14 })
    storage.setItem('pt-history', old)
    const state = createHistoryStore({ storage, otherTabs: new EventTarget() }).getState()
    expect(JSON.stringify(savedHistory(state))).toContain(NEW_NOTES)
    expect(storage.getItem('pt-history.v14')).toBe(old)
  })

  it('runs in the read-side step for shared music', () => {
    const shared = sharedMusicInBars({
      ...MUSIC,
      staves: [{ notes: 'C5/4[vo:stacc=1,stacc]' }],
      layouts: { score: { labelShifts: { title: { x: 0, y: 2 } } } },
    })
    expect(shared).toMatchObject({
      layouts: { score: { moves: { title: { text: { x: 0, y: -2 } } } } },
      flows: [{ music: { staves: [{ notes: 'C5/4[off:stacc=0;1,stacc]' }] } }],
    })
    expect(movesUnified(42)).toBe(42)
  })
})
