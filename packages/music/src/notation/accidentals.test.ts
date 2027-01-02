import { describe, expect, it } from 'vitest'
import {
  midi,
  note,
  noteName,
  parseNoteInOctave,
  TICKS_PER_BEAT,
  type NoteMarks,
} from '@piano/music'
import { keyNamed } from '@piano/music/testing'
import { respelledAccidentals, type AccidentalRule } from './accidentals'
import { systemScore } from './system-score'
import { NOTATION_STYLE } from './beams'
import { scoreToMei } from './mei'
import { notate } from './notate'
import type { TimedMusic, TimedNote } from './types'

const SIGNS: Readonly<Record<number, string>> = { [-1]: '♭', 0: '♮', 1: '♯' }
const BAR = 4 * TICKS_PER_BEAT

const signed = (spelled: TimedNote['spelled'], accidental: number | null, courtesy: boolean) => {
  const sign = accidental === null ? '' : (SIGNS[accidental] ?? '')
  return `${noteName({ ...spelled, accidental: 0 })}${courtesy ? `(${sign})` : sign}`
}

function written(
  text: string,
  {
    key = 'C',
    changes = {},
    transposition,
    quarters = [],
    crossed = [],
    cutAt = 0,
    accidentals = NOTATION_STYLE.accidentals,
  }: {
    key?: string
    changes?: Readonly<Record<number, string>>
    transposition?: number
    quarters?: readonly number[]
    crossed?: readonly number[]
    cutAt?: number
    accidentals?: AccidentalRule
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
        const [main = '', ...before] = name.split('>').toReversed()
        const read = parseNoteInOctave(`${main}4`)
        if (!read) return []
        const grace = before
          .toReversed()
          .flatMap((each) => parseNoteInOctave(`${each}4`) ?? [])
          .map(({ midi, note }) => ({ midi, spelled: note }))
        const marks: NoteMarks = {
          ...(quarters.includes(at * names.length + i) ? { quarter: 1 } : {}),
          ...(grace.length > 0 ? { grace } : {}),
        }
        const held = bars.slice(at + 1).findIndex((later) => later[0] !== '_')
        const through = i < names.length - 1 ? 0 : held < 0 ? bars.length - at - 1 : held
        return {
          midi: read.midi,
          spelled: read.note,
          startTick: at * BAR + (i * BAR) / names.length,
          durationTicks: BAR / names.length + through * BAR,
          marks,
          ...(crossed.includes(at * names.length + i) ? { cross: 'below' } : {}),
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
  return respelledAccidentals(systemScore(score, cutAt, score.measures.length), {
    ...NOTATION_STYLE,
    accidentals,
  })
    .measures.map(({ staves }) =>
      (staves[staff]?.[0]?.events ?? [])
        .flatMap((event) => {
          if (event.kind !== 'notes') return []
          const graces = (event.marks?.grace ?? []).map(({ spelled }, i) => {
            const sign = event.graceSigns?.[i]
            return `${signed(spelled, sign?.accidental ?? null, sign?.courtesy !== undefined)}>`
          })
          const notes = event.notes.map(({ spelled, accidental, courtesy }) =>
            signed(spelled, accidental, courtesy !== undefined),
          )
          return [`${graces.join('')}${notes.join('+')}`]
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
    ['a note held through a whole bar', 'F# | _ | F', {}, 'F♯ | F | F(♮)'],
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

describe('grace notes', () => {
  it.each([
    ['print a sign that holds for the rest of the bar', 'G#>A G', {}, 'G♯>A G♮'],
    ['print none the bar has already', 'F# F#>G', {}, 'F♯ F>G'],
    ['print none the key has already', 'F#>G', { key: 'G' }, 'F>G'],
    ['print the natural against the key', 'F>G', { key: 'G' }, 'F♮>G'],
    ['print the natural against the bar', 'F# F>G', {}, 'F♯ F♮>G'],
    ['give their sign to the note they lean on', 'C#>C#', {}, 'C♯>C'],
    ['print one sign for two alike', 'F#>G>F#>G', {}, 'F♯>G>F>G'],
    ['remind of the last bar', 'F# | F>G', {}, 'F♯ | F(♮)>G'],
    ['are remembered in the next bar', 'F#>G | F', {}, 'F♯>G | F(♮)'],
    ['keep the rule beside a note crossing staves', 'F# F#>G A', { crossed: [2] }, 'F♯ F>G A'],
    ['all print where every note does', 'F# F#>G', { accidentals: 'every' }, 'F♯ F♯>G♮'],
  ] as const)('%s', (_, notes, options, expected) => {
    expect(written(notes, options)).toBe(expected)
  })

  it('print them on the page, in brackets when they only remind', () => {
    const graces = (mei: string) =>
      [...mei.matchAll(/<note [^>]*grace="[^>]*?(\/>|>.*?<\/note>)/g)].map(
        ([each]) => /accid="(\w+)"(?: enclose="(\w+)")?/.exec(each)?.slice(1) ?? [],
      )
    const f = { midi: midi(77), spelled: note('F') }
    const sung = (bar: number, sharp: boolean, grace: boolean): TimedNote => ({
      midi: midi(sharp ? 78 : 79),
      spelled: sharp ? note('F', 1) : note('G'),
      hand: 'rh',
      startTick: bar * BAR,
      durationTicks: BAR,
      ...(grace ? { marks: { grace: [f] } } : {}),
    })
    const page = (key: string, notes: readonly TimedNote[]) =>
      graces(
        scoreToMei(
          notate({
            key: keyNamed(key),
            meter: '4/4',
            bars: [0, 1].map((bar) => ({ startTick: bar * BAR, beats: 4 })),
            notes,
            chords: [],
          }),
          { style: NOTATION_STYLE },
        ),
      )
    expect(page('G', [sung(0, false, true)])).toEqual([['n', undefined]])
    expect(page('C', [sung(0, true, false), sung(1, false, true)])).toEqual([['n', 'paren']])
  })

  it('are moved with the notes of a transposing staff', () => {
    expect(written('A>Bb', { transposition: 2 })).toBe('B>C♮')
  })
})

it('says a double sharp still in force the way the engraver reads it', () => {
  const twice = [0, 1].map((beat): TimedNote => ({
    midi: midi(67),
    spelled: { letter: 'F', accidental: 2 },
    hand: 'rh',
    startTick: beat * TICKS_PER_BEAT,
    durationTicks: TICKS_PER_BEAT,
  }))
  const mei = scoreToMei(
    notate({
      key: keyNamed('C'),
      meter: '4/4',
      bars: [{ startTick: 0, beats: 4 }],
      notes: twice,
      chords: [],
    }),
  )
  expect([...mei.matchAll(/ (accid(?:\.ges)?="\w+")/g)].map(([, sign]) => sign)).toEqual([
    'accid="x"',
    'accid.ges="ss"',
  ])
})
