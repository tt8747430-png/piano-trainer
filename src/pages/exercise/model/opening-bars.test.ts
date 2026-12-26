import { expect, it } from 'vitest'
import type { Performance } from '@/shared/lib/arrangement'
import { modes, rapidSwitch, sixthDiminishedChords } from '@/shared/lib/exercise'
import { note } from '@/shared/lib/music'
import { openingSystems } from './opening-bars'

const PHONE = 301
const LAPTOP = 677

const linesOf = (performance: Performance, room: number) =>
  openingSystems(performance, { count: 4, perSystem: 2, room, staff: 'treble' }).map(
    ({ from, music }) => [from, music.bars.length],
  )

const cChords = sixthDiminishedChords({ root: note('C'), minor: false, voicing: 'close' })

const PAIRS = [
  [0, 2],
  [2, 2],
]
const SINGLES = [
  [0, 1],
  [1, 1],
  [2, 1],
  [3, 1],
]

it('puts two bars on a line where their notes fit', () => {
  expect(linesOf(modes({ root: note('C') }), PHONE)).toEqual(PAIRS)
  expect(linesOf(modes({ root: note('F', 1) }), PHONE)).toEqual(PAIRS)
})

it('gives a bar its own line where sharps and flats would run into the notes', () => {
  expect(linesOf(rapidSwitch({ root: note('F', 1) }), PHONE)).toEqual(SINGLES)
  expect(linesOf(cChords, PHONE)).toEqual(SINGLES)
})

it('keeps the pair on a wide page', () => {
  expect(linesOf(rapidSwitch({ root: note('F', 1) }), LAPTOP)).toEqual(PAIRS)
})
