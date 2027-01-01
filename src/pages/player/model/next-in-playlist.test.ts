import { expect, it } from 'vitest'
import { DEFAULT_PLAYLIST_LOOK } from '@/entities/library'
import { nextInPlaylist } from './next-in-playlist'

const concert = {
  id: 'concert',
  name: 'Concert',
  look: DEFAULT_PLAYLIST_LOOK,
  parent: null,
  items: ['waltz', 'air', 'march'],
}

it.each([
  ['waltz', 'air'],
  ['air', 'march'],
  ['march', undefined],
  ['in-no-playlist', undefined],
])('after %s comes %s', (song, next) => {
  expect(nextInPlaylist({ playlists: [concert] }, song)?.song).toBe(next)
})
