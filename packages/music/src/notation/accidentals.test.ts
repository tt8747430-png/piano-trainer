import { describe, expect, it } from 'vitest'
import { noteName, parseNoteInOctave, TICKS_PER_BEAT } from '@piano/music'
import { keyNamed } from '@piano/music/testing'
import { respelledAccidentals } from './accidentals'
import { systemScore } from './system-score'
import { NOTATION_STYLE } from './beams'
import { notate } from './notate'
import type { TimedMusic } from './types'

const SIGNS: Readonly<Record<number, string>> = { [-1]: '♭', 0: '♮', 1: '♯' }
const BAR = 4 * TICKS_PER_BEAT

function written(
  text: string,
  {
    key = 'C',
    changes = {},
    transposition,
    quarters = [],
    cutAt = 0,
  }: {
    key?: string
    changes?: Readonly<Record<number, string>>
    transposition?: number
    quarters?: readonly number[]
    cutAt?: number
  } = {},
) {
  const bars = text.split(' | ').map((bar) => bar.split(' '))
  let now = key
  const music: TimedMusic = {
    key: keyNamed(key),
    meter: '4/4',
    bars: bars.map((_, at) => {
      now = changes[at] ?? now
      return { startTick: at * BAR, beats: 4, ...(now === key ? {} : { key: keyNamed(now) }) }
    }),
    notes: bars.flatMap((names, at) =>
      names.flatMap((name, i) => {
        const read = parseNoteInOctave(`${name}4`)
        if (!read) return []
        return {
          midi: read.midi,
          spelled: read.note,
          startTick: at * BAR + (i * BAR) / names.length,
          durationTicks: BAR / names.length,
          ...(quarters.includes(at * names.length + i) ? { marks: { quarter: 1 } } : {}),
          ...(transposition === undefined ? { hand: 'rh' } : { hand: 'staff', staff: 0 }),
        } as const
      }),
    ),
    chords: [],
    ...(transposition === undefined
      ? {}
      : { staves: [{ clef: 'treble', transposition }], piano: false }),
  }
  const staff = transposition === undefined ? 'treble' : 'staff0'
  const score = notate(music)
  return respelledAccidentals(systemScore(score, cutAt, score.measures.length), NOTATION_STYLE)
    .measures.map(({ staves }) =>
      (staves[staff]?.[0]?.events ?? [])
        .flatMap((event) => (event.kind === 'notes' ? event.notes : []))
        .map(({ spelled, accidental, courtesy }) => {
          const sign = accidental === null ? '' : (SIGNS[accidental] ?? '')
          return `${noteName({ ...spelled, accidental: 0 })}${courtesy ? `(${sign})` : sign}`
        })
        .join(' '),
    )
    .join(' | ')
}

describe('the reminders after an altered note', () => {
  it.each([
    ['the next bar, once', 'F# | F | F', {}, 'F♯ | F(♮) | F'],
    ['the home key', 'C | C# | C', { key: 'D' }, 'C♮ | C(♯) | C♮'],
    [
      'inside a section in another key',
      'C | F | F# | F#',
      { changes: { 1: 'D' } },
      'C | F♮ | F(♯) | F',
    ],
    [
      'after the music comes home',
      'C | F# | F# | F',
      { changes: { 1: 'D', 2: 'C' } },
      'C | F | F♯ | F(♮)',
    ],
    ['not over a change of signature', 'F# | F#', { changes: { 1: 'D' } }, 'F♯ | F'],
    ['over a change that keeps the signature', 'F# | F', { changes: { 1: 'Am' } }, 'F♯ | F(♮)'],
  ])('come in %s', (_, notes, options, expected) => {
    expect(written(notes, options)).toBe(expected)
  })

  it('come at the start of a line too', () => {
    expect(written('F# | F | F', { cutAt: 1 })).toBe('F(♮) | F')
    expect(written('F# | F#', { changes: { 1: 'D' }, cutAt: 1 })).toBe('F')
  })

  it('go by the written key of a transposing staff', () => {
    expect(written('Bb | B', { transposition: 2 })).toBe('C♮ | C(♯)')
    expect(written('C | C#', { key: 'D' })).toBe('C♮ | C(♯)')
  })
})

it.each([
  ['a plain note', 'F F', 'F F♮'],
  ['a sharp', 'F F#', 'F F♯'],
  ['a plain note in the next bar', 'F | F', 'F | F(♮)'],
])('takes a quarter tone back for %s', (_, notes, expected) => {
  expect(written(notes, { quarters: [0] }).replace(/^F♮/, 'F')).toBe(expected)
})
