import { describe, expect, it } from 'vitest'
import { note, PIANO, signatureKey, type SpelledNote } from '@piano/music'
import { handOctaves, scaleExercise, ownHandOctaves } from './scales'

const EVERY_MAJOR = Array.from({ length: 15 }, (_, i) => signatureKey(i - 7, false).tonic)

describe('the octaves a hand can start a scale in', () => {
  it('are named as the note is written', () => {
    const named = (root: SpelledNote) =>
      handOctaves({ root, kind: 'major', octaves: 1, start: 0 }).find(({ octave }) => octave === 4)
    expect(named(note('C', -1))?.written).toBe(5)
    expect(named(note('B'))?.written).toBe(4)
  })

  it.each([1, 2, 3, 4])('fit the piano in every key over %i octaves', (octaves) => {
    for (const root of EVERY_MAJOR) {
      const run = { root, kind: 'major', octaves, start: 0 } as const
      const inReach = handOctaves(run).filter(({ out }) => out === undefined)
      expect(inReach.length).toBeGreaterThan(0)
      for (const { octave } of inReach) {
        const { notes } = scaleExercise({
          ...run,
          fingering: 'scale',
          startOctaves: { rh: octave, lh: octave },
        })
        expect(Math.max(...notes.map((each) => each.midi))).toBeLessThanOrEqual(PIANO.to)
        expect(Math.min(...notes.map((each) => each.midi))).toBeGreaterThanOrEqual(PIANO.from)
      }
    }
  })
})

it.each([1, 2, 3, 4])('the hands start one octave apart over %i octaves', (octaves) => {
  const own = ownHandOctaves({ root: note('E'), kind: 'major', octaves, start: 0 })
  expect(own.rh - own.lh).toBe(1)
})
