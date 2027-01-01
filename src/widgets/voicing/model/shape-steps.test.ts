import { expect, it } from 'vitest'
import { midi, pitchClass, type Midi } from '@piano/music'
import {
  afterPlayed,
  afterTap,
  lastStep,
  takenBack,
  withRoot,
  type ShapeSteps,
} from './shape-steps'

const keys = (...numbers: number[]): Midi[] => numbers.map((each) => midi(each))
const EMPTY: ShapeSteps = [{ keys: [], root: null }]
const shapes = (steps: ShapeSteps) => steps.map((step) => step.keys)

const CHORD = afterPlayed(EMPTY, keys(64, 60, 67))

it.each<[string, ShapeSteps, readonly (readonly number[])[]]>([
  ['a chord is the shape', CHORD, [[], [60, 64, 67]]],
  ['struck again it stays as it is', afterPlayed(CHORD, keys(60, 64, 67)), [[], [60, 64, 67]]],
  ['another takes its place', afterPlayed(CHORD, keys(62, 65)), [[], [60, 64, 67], [62, 65]]],
  [
    'a single key joins the shape',
    afterPlayed(CHORD, keys(70)),
    [[], [60, 64, 67], [60, 64, 67, 70]],
  ],
  ['a single key struck again stays', afterPlayed(CHORD, keys(60)), [[], [60, 64, 67]]],
  ['a tap takes a key out', afterTap(CHORD, midi(64)), [[], [60, 64, 67], [60, 67]]],
  [
    'the last change is taken back',
    takenBack(afterPlayed(CHORD, keys(62, 65))),
    [[], [60, 64, 67]],
  ],
  ['nothing is taken back from the start', takenBack(EMPTY), [[]]],
])('%s', (_, steps, left) => {
  expect(shapes(steps)).toEqual(left)
})

it('a chosen root stays for its shape and goes with the next chord', () => {
  const rooted = withRoot(CHORD, pitchClass(9))
  expect(lastStep(rooted).root).toBe(9)
  expect(lastStep(afterPlayed(rooted, keys(71))).root).toBe(9)
  expect(lastStep(afterPlayed(rooted, keys(62, 65))).root).toBeNull()
  expect(lastStep(takenBack(afterPlayed(rooted, keys(62, 65)))).root).toBe(9)
})
