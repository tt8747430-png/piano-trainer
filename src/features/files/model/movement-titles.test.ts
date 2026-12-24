import { expect, it } from 'vitest'
import { movementTitles } from './movement-titles'

it('takes the words the files share as the song and the rest as each movement', () => {
  expect(movementTitles(['Sonatina, Allegro', 'Sonatina, Andante con moto'])).toEqual({
    song: 'Sonatina',
    movements: ['Allegro', 'Andante con moto'],
  })
})

it('leaves movements that are only numbered without a title', () => {
  expect(movementTitles(['Suite 1', 'Suite 2'])).toEqual({
    song: 'Suite',
    movements: [undefined, undefined],
  })
})

it('keeps each title whole when the files share nothing', () => {
  expect(movementTitles(['Prelude', 'Fugue'])).toEqual({
    song: undefined,
    movements: ['Prelude', 'Fugue'],
  })
})
