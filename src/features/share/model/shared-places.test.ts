import { expect, it } from 'vitest'
import { addFlow, flowOf, focusFlow, savedMusic, type PieceMusic } from '@/entities/piece'
import type { Json } from '@/shared/api/supabase'
import { readSharedEntries } from './playlist-share'
import { publicSongBody, readPublicSong } from './public-song'
import { readSongLink, songLinkData } from './song-link'

const PLACED: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  layouts: { score: { moves: { 'bar@0': { label: { x: 1, y: 1 } } } } },
}
const SUITE = addFlow(PLACED)
const SECOND = flowOf(SUITE).id
const placedIn = (music: PieceMusic | undefined) =>
  ['f1', SECOND].filter((id) => music && focusFlow(music, id).layouts?.score?.moves !== undefined)

const linkOfFormat = async (v: number) => {
  const json = JSON.stringify({ v, t: 'Suite', m: savedMusic(SUITE) })
  const deflated = new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'))
  const bytes = new Uint8Array(await new Response(deflated).arrayBuffer())
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
}

it('a song link keeps the places of each movement, and one made before draws them in all', async () => {
  const now = await songLinkData({ title: 'Suite', music: SUITE })
  expect(placedIn((await readSongLink(now ?? ''))?.music)).toEqual(['f1'])
  expect(placedIn((await readSongLink(await linkOfFormat(3)))?.music)).toEqual(['f1', SECOND])
})

it('a shared playlist made before draws the places in every movement', () => {
  const entry = (format: number): Json[] =>
    JSON.parse(
      JSON.stringify([{ kind: 'own', grid: 2, format, title: 'Suite', ...savedMusic(SUITE) }]),
    )
  const musicOf = (format: number) => {
    const [read] = readSharedEntries(entry(format))
    return read?.kind === 'own' ? read.song.music : undefined
  }
  expect(placedIn(musicOf(3))).toEqual(['f1'])
  expect(placedIn(musicOf(2))).toEqual(['f1', SECOND])
})

it('a public song published before draws the places in every movement', () => {
  const body: unknown = JSON.parse(JSON.stringify(publicSongBody(SUITE, 'Suite')))
  expect(placedIn(readPublicSong(body)?.music)).toEqual(['f1'])
  expect(placedIn(readPublicSong({ ...savedMusic(SUITE), title: 'Suite' })?.music)).toEqual([
    'f1',
    SECOND,
  ])
})

it('a public song of one movement is published as it was', () => {
  expect(publicSongBody(PLACED, 'Song')).toEqual({ ...savedMusic(PLACED), title: 'Song' })
})
