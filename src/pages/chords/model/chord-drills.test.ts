import { expect, it } from 'vitest'
import { C_MAJOR, note } from '@piano/music'
import { chordChanges, shuffled } from './chord-drills'

it('shuffles two chords into the other order than the changes', () => {
  const chords = [
    { root: note('C'), quality: 'maj' },
    { root: note('F'), quality: 'maj' },
  ] as const
  expect(chordChanges(chords, C_MAJOR)?.line).toBe('C · F · C …')
  expect(shuffled(chords, C_MAJOR)?.line).toBe('F · C …')
})
