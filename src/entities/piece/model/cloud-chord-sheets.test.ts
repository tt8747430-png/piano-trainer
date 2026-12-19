import { describe, expect, it } from 'vitest'
import { cloudChordSheetsTakenIn } from './cloud-chord-sheets'

const ADDED = '2026-11-01T09:00:00.000Z'

const songOf = (id: string, title: string, lines: readonly string[]) => ({
  id,
  title,
  added: ADDED,
  flows: [{ id: 'f1', music: { key: 'C', meter: '4/4', tempo: 100, pattern: 'r1', lines } }],
})

const PIECES = {
  state: { songs: [songOf('song-1', 'Sunday set', ['{verse} C F'])], nextSong: 2 },
  version: 46,
}

const titles = (save: { state: unknown } | null) => {
  const state = save?.state
  const songs =
    typeof state === 'object' && state !== null && 'songs' in state && Array.isArray(state.songs)
      ? state.songs
      : []
  return songs.map((song: { id: string; title: string }) => [song.id, song.title])
}

describe('the chord sheets of a learner’s cloud row', () => {
  it('become songs after the learner’s, leaving out sheets already read in', () => {
    const cloud = {
      state: {
        mine: [
          { id: 'sheet-1', name: 'Sunday set', text: 'C 4/4; verse: C | F', tempo: 90 },
          { id: 'sheet-2', name: 'Waltz', text: 'F 3/4; verse: F | C7', tempo: 120 },
        ],
        nextId: 3,
      },
      version: 1,
    }
    const read = cloudChordSheetsTakenIn(PIECES, cloud, 46)
    expect(read?.version).toBe(46)
    expect(titles(read)).toEqual([
      ['song-1', 'Sunday set'],
      ['song-2', 'Waltz'],
    ])
  })

  it('reads nothing when every sheet is already a song', () => {
    const cloud = {
      state: { sheets: [{ id: 'sheet-1', name: 'Sunday set', text: 'C 4/4; verse: C | F' }] },
      version: 5,
    }
    expect(cloudChordSheetsTakenIn(PIECES, cloud, 46)).toBeNull()
  })

  it('keeps a sheet of the same name with other chords', () => {
    const cloud = {
      state: { sheets: [{ id: 'sheet-1', name: 'Sunday set', text: 'C 4/4; verse: C | G' }] },
      version: 5,
    }
    expect(titles(cloudChordSheetsTakenIn(PIECES, cloud, 46))).toEqual([
      ['song-1', 'Sunday set'],
      ['song-2', 'Sunday set'],
    ])
  })

  it('carries an older pieces save forward before reading the sheets in', () => {
    const local = {
      state: {
        songs: [],
        nextSong: 1,
        chordSheets: { sheets: [{ id: 'sheet-1', name: 'Mine', text: 'D 4/4; verse: D' }] },
      },
      version: 45,
    }
    const cloud = {
      state: { sheets: [{ id: 'sheet-1', name: 'Theirs', text: 'G 4/4; verse: G' }] },
      version: 5,
    }
    expect(titles(cloudChordSheetsTakenIn(local, cloud, 46))).toEqual([
      ['song-1', 'Mine'],
      ['song-2', 'Theirs'],
    ])
  })

  it('reads the sheets in with no pieces save yet', () => {
    const cloud = { state: { sheets: [{ name: 'Only', text: 'A 4/4; verse: A' }] }, version: 5 }
    expect(titles(cloudChordSheetsTakenIn(null, cloud, 46))).toEqual([['song-1', 'Only']])
  })
})
