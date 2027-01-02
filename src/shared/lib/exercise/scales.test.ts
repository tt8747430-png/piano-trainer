import { describe, expect, it } from 'vitest'
import type { Performance } from '@piano/music/arrangement'
import {
  note,
  noteName,
  PIANO,
  signatureKey,
  type Hand,
  type ScaleKind,
  type SpelledNote,
} from '@piano/music'
import {
  contraryExercise,
  handOctaves,
  intervalFigure,
  ownHandOctaves,
  scaleExercise,
  sequenceExercise,
} from './scales'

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

const played = ({ notes }: Performance, hand: Hand) => notes.filter((each) => each.hand === hand)
const names = (performance: Performance, hand: Hand) =>
  played(performance, hand)
    .map((each) => noteName(each.spelled))
    .join(' ')

describe('melodic minor comes down as natural minor', () => {
  const run = { root: note('A'), kind: 'melodic', octaves: 1 } as const

  it('in 3rds', () => {
    expect(names(sequenceExercise({ ...run, figure: [0, 2] }), 'rh')).toBe(
      'A C B D C E D F# E G# F# A A F G E F D E C D B C A',
    )
  })

  it('in contrary motion, the left hand coming down first', () => {
    const contrary = contraryExercise(run)
    expect(names(contrary, 'rh')).toBe('A B C D E F# G# A G F E D C B A')
    expect(names(contrary, 'lh')).toBe('A G F E D C B A B C D E F# G# A')
  })
})

it.each<[ScaleKind, number, number]>([
  ['major', 2, 5],
  ['pent', 2, 4],
  ['wholeTone', 2, 4],
  ['chromatic', 3, 9],
])('a 3rd and a 6th in the %s scale are %i and %i steps', (kind, third, sixth) => {
  expect(intervalFigure(kind, 3)).toEqual([0, third])
  expect(intervalFigure(kind, 6)).toEqual([0, sixth])
})

describe('the finger on the key where a melodic minor scale turns', () => {
  const turns = (performance: Performance, hand: Hand) => {
    const own = played(performance, hand)
    const keys: number[] = own.map((each) => each.midi)
    const at = keys.indexOf(hand === 'rh' ? Math.max(...keys) : Math.min(...keys))
    return own.slice(at - 1, at + 2).map((each) => each.finger ?? 0)
  }
  const fits = ([before = 0, turn = 0, after = 0]: readonly number[]) =>
    [before, after].every((beside) => turn > beside || (turn === 1 && beside > 1 && beside < 5))

  it('follows the run up and begins the run down in every key', () => {
    const wrong = EVERY_MAJOR.flatMap((root) =>
      [0, 1, 2, 3, 4, 5, 6].flatMap((start) =>
        (['scale', 'thumb'] as const).flatMap((fingering) => {
          const run = { root, kind: 'melodic', octaves: 1, start, fingering } as const
          const turn = turns(scaleExercise(run), 'rh')
          return fits(turn)
            ? []
            : [`${noteName(root)} from ${start} ${fingering}: ${turn.join('')}`]
        }),
      ),
    )
    expect(wrong).toEqual([])
  })

  it('does so at both ends of contrary motion', () => {
    const wrong = EVERY_MAJOR.flatMap((root) =>
      (['rh', 'lh'] as const).flatMap((hand) => {
        const turn = turns(contraryExercise({ root, kind: 'melodic', octaves: 1 }), hand)
        return fits(turn) ? [] : [`${noteName(root)} ${hand}: ${turn.join('')}`]
      }),
    )
    expect(wrong).toEqual([])
  })
})
