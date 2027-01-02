import { expect, it } from 'vitest'
import { flowOf, renameFlow, splitFlow, type PieceMusic } from '@/entities/piece'
import { movementMusic } from './song-movements'

const SUITE: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G', '{chorus} F C'],
}

const titles = (music: PieceMusic) => movementMusic(music).map(({ title }) => title)

it('gives a song’s only movement its title', () => {
  expect(titles(SUITE)).toEqual([undefined])
  expect(titles(renameFlow(SUITE, 'f1', 'Allegro'))).toEqual(['Allegro'])
})

it('gives every movement in order', () => {
  const split = splitFlow(SUITE, 2)
  expect(titles(renameFlow(split, flowOf(split).id, 'Finale'))).toEqual([undefined, 'Finale'])
})
