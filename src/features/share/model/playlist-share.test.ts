import { expect, it } from 'vitest'
import type { ShelvedPlaylist } from '@/entities/library'
import { catalogSongSource, composeSongs, pieceById } from '@/entities/piece'
import type { SharedPlaylist } from '@/shared/api/groups'
import { playlistShareOf, songsKeptFor } from './playlist-share'

const songs = composeSongs([catalogSongSource])
const shareOf = (items: readonly string[]) => {
  const playlist: ShelvedPlaylist = {
    id: 'songs-1',
    name: 'Class',
    look: { picture: 'piano', paint: 'sky' },
    parent: null,
    items,
  }
  return playlistShareOf(playlist, playlist.name, songs, pieceById, ({ id }) => id)
}

it('shares a song of the app that this device does not have yet', () => {
  expect(shareOf(['house', 'newer-song'])).toMatchObject({
    complete: true,
    songs: [
      { kind: 'built-in', id: 'house' },
      { kind: 'built-in', id: 'newer-song' },
    ],
  })
})

it('keeps the songs shared online while one the learner wrote is not on this device', () => {
  const online: SharedPlaylist = {
    playlistKey: 'songs-1',
    id: 'shared',
    groupId: 'class',
    name: 'Class',
    picture: 'piano',
    paint: 'sky',
    ownerName: 'Clara',
    mine: true,
    canEdit: false,
    updatedAt: '',
    songs: [
      { kind: 'built-in', id: 'house' },
      { kind: 'own', title: 'Mine' },
    ],
  }
  const missing = shareOf(['house', 'song-7'])
  expect(songsKeptFor(missing, online).songs).toEqual(online.songs)
  expect(songsKeptFor(missing, undefined).songs).toEqual([{ kind: 'built-in', id: 'house' }])
  expect(songsKeptFor(shareOf([]), online).songs).toEqual([])
})
