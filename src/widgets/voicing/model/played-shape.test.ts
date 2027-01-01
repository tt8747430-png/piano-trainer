import { expect, it } from 'vitest'
import { midi, type Midi } from '@piano/music'
import { playedShape } from './played-shape'

const keys = (...numbers: number[]): Midi[] => numbers.map((each) => midi(each))
const held = (...numbers: number[]) => new Set(keys(...numbers))

it.each([
  ['a chord struck again stays as it is', keys(60, 64, 67), held(60, 64, 67), keys(60, 64, 67)],
  ['another chord takes its place', keys(60, 64, 67), held(62, 65), keys(62, 65)],
  ['a single key joins the shape', keys(60, 64), held(67), keys(60, 64, 67)],
  ['a single key struck again stays', keys(60, 64), held(60), keys(60, 64)],
])('%s', (_, kept, now, shape) => {
  expect(playedShape(kept, now)).toEqual(shape)
})
