import { describe, expect, it } from 'vitest'
import {
  createPiecesStore,
  selectSongVersions,
  selectVersionMusic,
  type PieceMusic,
} from '@/entities/piece'
import { createMemoryStorage } from '@/shared/lib'
import {
  addMusicVersion,
  addSongVersion,
  deleteSongVersion,
  saveVersionMusic,
  setDefaultSongVersion,
} from './song-versions'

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

  it('still opens first after Restore when it was the one that did', () => {
    const store = createPiecesStore({
      storage: createMemoryStorage(),
      otherTabs: new EventTarget(),
    })
    setDefaultSongVersion(store, 'silent', 'built:choir')
    saveVersionMusic(store, 'silent', 'built:choir', music)
    deleteSongVersion(store, 'silent', 'built:choir')
    expect(selectSongVersions(store.getState(), 'silent').opens).toBe('built:choir')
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

describe('a new version from the one that is open', () => {
  const opened = () =>
    createPiecesStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() })

  it('starts with the open version’s music, and leaves that version as it was', () => {
    const store = opened()
    const mine = addMusicVersion(store, 'silent', 'Mine', music)
    if (!mine) throw new Error('The version was made')
    const copy = addSongVersion(store, 'silent', 'Mine 2', {}, mine)
    if (!copy) throw new Error('The copy was made')
    expect(selectVersionMusic(store.getState(), 'silent', copy)?.lines).toEqual(music.lines)
    saveVersionMusic(store, 'silent', copy, { ...music, lines: ['{verse} F F'] })
    expect(selectVersionMusic(store.getState(), 'silent', mine)?.lines).toEqual(music.lines)
  })

  it('keeps only the choices when the open version has no music of its own', () => {
    const store = opened()
    const copy = addSongVersion(store, 'silent', 'Easy 2', { version: 'easy' }, 'easy')
    const [kept] = selectSongVersions(store.getState(), 'silent').list
    expect(kept).toEqual({ id: copy, name: 'Easy 2', params: { version: 'easy' } })
  })

  it('takes its first notes when the open version had no music of its own', () => {
    const store = opened()
    const copy = addSongVersion(store, 'silent', 'Easy 2', { version: 'easy' }, 'easy')
    if (!copy) throw new Error('The copy was made')
    saveVersionMusic(store, 'silent', copy, music)
    expect(selectVersionMusic(store.getState(), 'silent', copy)?.lines).toEqual(music.lines)
    const [kept] = selectSongVersions(store.getState(), 'silent').list
    expect(kept?.params).toEqual({ version: 'easy' })
  })
})
