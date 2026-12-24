import { describe, expect, it } from 'vitest'
import type { ChartPiece } from '@/entities/piece'
import { movementSearch } from './movement-search'

const sonatina: ChartPiece = {
  id: 'sonatina',
  kind: 'song',
  title: 'Sonatina',
  key: 'C',
  meter: '4/4',
  tempo: 120,
  pattern: 'r1',
  lines: ['{verse} C'],
  flow: {
    id: 'f1',
    title: 'Allegro',
    before: [],
    after: [
      {
        id: 'f2',
        title: 'Andante',
        music: { key: 'F', meter: '3/4', tempo: 80, pattern: 'r1', lines: ['{verse} F'] },
      },
    ],
  },
}

describe('opening another movement', () => {
  it('starts it from the top at its own tempo', () => {
    expect(movementSearch(sonatina, undefined, 'f2')).toEqual({
      flow: 'f2',
      bar: undefined,
      loop: undefined,
      tempo: undefined,
    })
  })

  it('keeps the practice speed: half of one tempo is half of the next', () => {
    expect(movementSearch(sonatina, 60, 'f2').tempo).toBe(40)
  })
})
