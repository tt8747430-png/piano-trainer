import { describe, expect, it } from 'vitest'
import { INTERVAL_GROUPS, note, noteName, PITCH_CLASSES } from '@piano/music'
import { drawRound } from './draw'

const INTERVALS_ASKED = Object.values(INTERVAL_GROUPS).flat()

describe('an interval round', () => {
  it('never asks for a double sharp or a double flat', () => {
    const doubled = INTERVALS_ASKED.flatMap((interval) =>
      PITCH_CLASSES.flatMap((pc) => {
        const question = drawRound(
          { kind: 'intervals', drill: 'entry', intervals: [interval], ways: ['up'] },
          { index: 0, random: () => pc / PITCH_CLASSES.length + 0.001 },
        )
        if (question.mode !== 'build-interval') throw new Error('an interval is asked')
        const notes = [question.lowNote, question.highNote]
        return notes.some((note) => Math.abs(note.accidental) > 1)
          ? [`${interval}: ${notes.map(noteName).join('–')}`]
          : []
      }),
    )
    expect(doubled).toEqual([])
  })
})

it('asks every term once before any comes again', () => {
  const terms = ['accent', 'legato', 'rubato', 'staccato', 'tenuto']
  const before: ReturnType<typeof drawRound>[] = []
  for (let index = 0; index < 10; index++)
    before.push(drawRound({ kind: 'terms', terms }, { index, random: Math.random, before }))
  const asked = before.map((question) => ('term' in question ? question.term : ''))
  expect(asked.slice(0, 5).toSorted()).toEqual(terms)
  expect(asked.slice(5).toSorted()).toEqual(terms)
})

describe('the answers to choose from', () => {
  const turn = (seed: number) => {
    let at = seed
    return () => (at = (at * 16807) % 2147483647) / 2147483647
  }
  const key = (letter: 'C' | 'G' | 'F') => ({ tonic: note(letter), minor: false })
  const orders = (asks: Parameters<typeof drawRound>[0]) =>
    new Set(
      Array.from({ length: 40 }, (_, i) => {
        const question = drawRound(asks, { index: i, random: turn(i + 1) })
        return 'options' in question ? question.options.join(' ') : ''
      }),
    )

  it.each<[string, Parameters<typeof drawRound>[0], string]>([
    [
      'chord roles',
      { kind: 'roles', keys: [key('C'), key('G')], numerals: ['I', 'IV', 'V'] },
      'I IV V',
    ],
    [
      'intervals, from the narrowest',
      { kind: 'intervals', drill: 'ear', intervals: ['P5', 'm2', 'M3'], ways: ['up'] },
      'm2 M3 P5',
    ],
  ])('stand in one order in every round: %s', (_, asks, order) => {
    expect([...orders(asks)]).toEqual([order])
  })

  it('count a signature from flats to sharps, the right one in any place', () => {
    const counts = [...orders({ kind: 'signatures', keys: [key('C')] })].filter((each) =>
      each.includes('0'),
    )
    expect(counts.toSorted()).toEqual(
      ['3♭ 2♭ 1♭ 0', '2♭ 1♭ 0 1♯', '1♭ 0 1♯ 2♯', '0 1♯ 2♯ 3♯'].toSorted(),
    )
  })
})

it('never offers two intervals that sound the same', () => {
  const question = (random: () => number) =>
    drawRound(
      { kind: 'intervals', drill: 'ear', intervals: ['A11'], ways: ['up'] },
      { index: 0, random },
    )
  const offered = Array.from({ length: 60 }, () => question(Math.random)).flatMap((round) =>
    round.mode === 'name-interval' ? round.options : [],
  )
  expect(offered).toContain('A11')
  expect(offered).not.toContain('d12')
})

it('never offers a half cadence beside the Phrygian one, which is a half cadence too', () => {
  const question = drawRound(
    {
      kind: 'cadences',
      drill: 'quiz',
      cadences: ['phrygian', 'half', 'plagal', 'deceptive'],
      keys: [{ tonic: note('A'), minor: true }],
    },
    { index: 0, random: () => 0 },
  )
  expect(question).toMatchObject({
    cadence: 'phrygian',
    options: ['phrygian', 'plagal', 'deceptive'],
  })
})
