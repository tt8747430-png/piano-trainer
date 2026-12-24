import { expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { withoutRecording, withRecording } from './edits'
import {
  createRecordingsStore,
  editRecordings,
  keptRecordingFiles,
  RECORDINGS_STORAGE_KEY,
  recordingsOfSong,
} from './store'
import { UNSYNCED } from './types'

const live = { id: 'live', name: 'Live', src: 'device:live', sync: UNSYNCED }

const opened = (saved?: unknown) => {
  const storage = createMemoryStorage()
  if (saved !== undefined)
    storage.setItem(RECORDINGS_STORAGE_KEY, JSON.stringify({ state: saved, version: 1 }))
  return createRecordingsStore({ storage, otherTabs: new EventTarget() })
}

it('keeps the recordings of each song, and forgets a song that has none left', () => {
  const store = opened()
  editRecordings(store, 'hymn', (song) => withRecording(song, live))
  expect(recordingsOfSong(store.getState(), 'hymn')).toEqual({ added: [live], chosen: 'live' })
  expect([...keptRecordingFiles(store.getState())]).toEqual(['device:live'])
  editRecordings(store, 'hymn', (song) => withoutRecording(song, 'live'))
  expect(store.getState().songs).toEqual({})
})

it('reads a damaged save without losing the recordings that are whole', () => {
  const store = opened({
    songs: {
      hymn: {
        added: [{ id: 'live', src: 'device:live', sync: [{ bar: 0, at: 1 }] }, { id: 'x' }, 7],
        chosen: 4,
      },
      broken: 'no',
    },
  })
  expect(store.getState().songs).toEqual({
    hymn: { added: [{ id: 'live', src: 'device:live', sync: UNSYNCED }] },
  })
})
