import { describe, expect, it } from 'vitest'
import {
  createPiecesStore,
  selectSongVersions,
  selectVersionMusic,
  type PieceMusic,
} from '@/entities/piece'
import { createMemoryStorage } from '@/shared/lib'
import { deleteSongVersion, saveVersionMusic } from './song-versions'

const music: PieceMusic = {
  key: 'C',
  meter: '6/8',
  tempo: 90,
  pattern: 'r1',
  lines: ['{verse} C C'],
}

describe('editing a published version', () => {
  it('keeps your edit as your copy, and Restore takes it away again', () => {
    const store = createPiecesStore({
      storage: createMemoryStorage(),
      otherTabs: new EventTarget(),
    })
    saveVersionMusic(store, 'silent', 'built:choir', music)
    const kept = selectSongVersions(store.getState(), 'silent').list
    expect(kept.map((each) => each.id)).toEqual(['built:choir'])
    expect(selectVersionMusic(store.getState(), 'silent', 'built:choir')?.meter).toBe('6/8')
    deleteSongVersion(store, 'silent', 'built:choir')
    expect(selectSongVersions(store.getState(), 'silent').list).toEqual([])
  })

  it('never makes a copy of your own version that is gone', () => {
    const store = createPiecesStore({
      storage: createMemoryStorage(),
      otherTabs: new EventTarget(),
    })
    saveVersionMusic(store, 'silent', 'v4', music)
    expect(selectSongVersions(store.getState(), 'silent').list).toEqual([])
  })
})
