import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { createPiecesStore, PIECES_STORAGE_KEY } from './store'
import { offsetsPerRecording } from './recordings-step'
import { playedRecording } from './recordings'

const BEFORE = 44

const SYNC = [{ bar: 1, at: 0 }]

describe('recordings of a song', () => {
  it('moves the listener’s offset onto the song’s first recording', () => {
    expect(
      offsetsPerRecording({ songs: [], recordingSync: { romashki: 40, 'song-2': -20 } }),
    ).toEqual({ songs: [], recordingOffsets: { romashki: { r1: 40 }, 'song-2': { r1: -20 } } })
    expect(offsetsPerRecording({ songs: [] })).toEqual({ songs: [] })
    expect(offsetsPerRecording('broken')).toBe('broken')
  })

  it('reads an older save forward and keeps the old one', () => {
    const storage = createMemoryStorage()
    const old = JSON.stringify({
      state: { songs: [], nextSong: 1, recordingSync: { romashki: 40, odd: 'x' } },
      version: BEFORE,
    })
    storage.setItem(PIECES_STORAGE_KEY, old)
    const state = createPiecesStore({ storage, otherTabs: new EventTarget() }).getState()
    expect(state.recordingOffsets).toEqual({ romashki: { r1: 40 } })
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v${BEFORE}`)).toBe(old)
  })

  it('plays the default recording, or the first when none is chosen', () => {
    const recordings = [
      { id: 'r1', src: 'a', sync: SYNC },
      { id: 'r2', src: 'b', sync: SYNC },
    ]
    expect(playedRecording({ recordings, defaultRecording: 'r2' })?.id).toBe('r2')
    expect(playedRecording({ recordings })?.id).toBe('r1')
    expect(playedRecording({ recordings, defaultRecording: 'gone' })?.id).toBe('r1')
    expect(playedRecording({})).toBeUndefined()
  })
})
