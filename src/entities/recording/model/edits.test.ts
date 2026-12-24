import { describe, expect, it } from 'vitest'
import {
  renamedRecording,
  syncedRecording,
  withoutRecording,
  withoutSyncPoint,
  withRecording,
  withSyncPoint,
} from './edits'
import { NO_RECORDINGS, UNSYNCED } from './types'

const live = { id: 'live', name: 'Live', src: 'device:live', sync: UNSYNCED }
const studio = { id: 'studio', name: 'Studio', src: 'device:studio', sync: UNSYNCED }

describe('a song’s recordings', () => {
  it('plays the recording added last, until another is chosen', () => {
    const song = withRecording(withRecording(NO_RECORDINGS, live), studio)
    expect(song.added.map(({ id }) => id)).toEqual(['live', 'studio'])
    expect(song.chosen).toBe('studio')
  })

  it('forgets the choice when the chosen recording is deleted, and keeps it otherwise', () => {
    const song = withRecording(withRecording(NO_RECORDINGS, live), studio)
    expect(withoutRecording(song, 'studio')).toEqual({ added: [live] })
    expect(withoutRecording(song, 'live')).toEqual({ added: [studio], chosen: 'studio' })
  })

  it('keeps the old name when the new one is empty', () => {
    const song = withRecording(NO_RECORDINGS, live)
    expect(renamedRecording(song, 'live', '  ')).toBe(song)
    expect(renamedRecording(song, 'live', ' Café ').added[0]?.name).toBe('Café')
  })

  it('syncs only the recording it is told to', () => {
    const song = withRecording(withRecording(NO_RECORDINGS, live), studio)
    const synced = syncedRecording(song, 'live', [{ bar: 1, at: 2 }])
    expect(synced.added.map(({ sync }) => sync)).toEqual([[{ bar: 1, at: 2 }], UNSYNCED])
  })
})

describe('sync points', () => {
  const sync = [
    { bar: 1, at: 1 },
    { bar: 2, at: 3 },
    { bar: 3, at: 5 },
  ]

  it('stand in the order of the bars, one for each bar', () => {
    expect(withSyncPoint(sync, { bar: 2, at: 3.4 }).map(({ at }) => at)).toEqual([1, 3.4, 5])
    expect(withSyncPoint(sync, { bar: 4, at: 7 }).map(({ bar }) => bar)).toEqual([1, 2, 3, 4])
  })

  it('drop the points a new one contradicts, since time only goes forward', () => {
    expect(withSyncPoint(sync, { bar: 2, at: 6 })).toEqual([
      { bar: 1, at: 1 },
      { bar: 2, at: 6 },
    ])
    expect(withSyncPoint(sync, { bar: 2, at: 0.5 })).toEqual([
      { bar: 2, at: 0.5 },
      { bar: 3, at: 5 },
    ])
  })

  it('never run out: the last one taken away leaves the start', () => {
    expect(withoutSyncPoint([{ bar: 4, at: 9 }], { bar: 4, at: 9 })).toEqual(UNSYNCED)
  })
})
