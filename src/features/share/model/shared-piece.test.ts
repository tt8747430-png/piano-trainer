import { expect, it } from 'vitest'
import { catalogSongSource, composeSongs, songMusic } from '@/entities/piece'
import { sharedPieces } from './shared-piece'

const songs = composeSongs([catalogSongSource])
const written = songs.items().find((each) => songMusic(songs, each.id))
const music = written && songMusic(songs, written.id)
if (!written || !music) throw new Error('No written-out song')

it("counts a learner's own songs among a shared playlist's pieces, in order", () => {
  const pieces = sharedPieces(
    [
      { kind: 'own', song: { title: 'Dor de cer', music } },
      { kind: 'built-in', id: written.id },
      { kind: 'built-in', id: 'gone' },
    ],
    (id) => songs.items().find((each) => each.id === id),
  )
  expect(pieces.map(({ title }) => title)).toEqual(['Dor de cer', written.title])
})
