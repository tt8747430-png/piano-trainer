import { expect, it } from 'vitest'
import { note } from '@piano/music'
import { scaleExample } from './scale-example'

it.each([
  [note('A'), 'natural', '123123454321321'],
  [note('C', 1), 'melodic', '231234132132143'],
] as const)('turns at the top with a finger that suits both ways: %s %s', (root, kind, fingers) => {
  const { notes } = scaleExample(root, kind).music
  expect(notes.map((each) => each.finger).join('')).toBe(fingers)
})
