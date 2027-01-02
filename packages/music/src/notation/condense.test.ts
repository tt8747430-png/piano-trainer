import { describe, expect, it } from 'vitest'
import { midi, type NoteLyrics } from '@piano/music'
import { condensedMusic } from './condense'
import { scoreToMei } from './mei'
import { notate } from './notate'
import type { TimedMusic, TimedNote } from './types'

const sung = (text: string): NoteLyrics => [{ text, hyphen: false, held: 0 }]

const note = (staff: number, startTick: number, lyrics?: NoteLyrics): TimedNote => ({
  midi: midi(60 + staff),
  spelled: { letter: 'C', accidental: 0 },
  hand: 'staff',
  staff,
  startTick,
  durationTicks: 480,
  ...(lyrics ? { lyrics } : {}),
})

const music = (notes: readonly TimedNote[]): TimedMusic => ({
  key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
  meter: '4/4',
  bars: [{ startTick: 0, beats: 4 }],
  notes,
  chords: [],
  staves: [{ clef: 'treble' }, { clef: 'treble' }],
})

describe('condensed lyrics', () => {
  it('shows the words once when both voices sing them together, below the staff', () => {
    const { music: condensed } = condensedMusic(
      music([note(0, 0, sung('Si')), note(1, 0, sung('Si'))]),
      [['staff0', 'staff1']],
    )
    const [upper, lower] = condensed.notes
    expect(upper?.lyrics).toBeUndefined()
    expect(lower?.lyrics).toEqual(sung('Si'))
  })

  it('shows the words once when only one voice slurs over them', () => {
    const slurred: NoteLyrics = [{ text: 'Si', hyphen: false, held: 1 }]
    const { music: condensed } = condensedMusic(
      music([note(0, 0, slurred), note(1, 0, sung('Si'))]),
      [['staff0', 'staff1']],
    )
    expect(condensed.notes.map((each) => each.lyrics)).toEqual([undefined, sung('Si')])
  })

  it('keeps both when the words differ', () => {
    const { music: condensed } = condensedMusic(
      music([note(0, 0, sung('Si')), note(1, 0, sung('lent'))]),
      [['staff0', 'staff1']],
    )
    expect(condensed.notes.map((each) => each.lyrics)).toEqual([sung('Si'), sung('lent')])
  })
})

describe('words sung by the whole choir', () => {
  const choir = (bass: string): TimedMusic => ({
    ...music([0, 1, 2, 3].map((staff) => note(staff, 0, sung(staff === 3 ? bass : 'Si')))),
    staves: [{ clef: 'treble' }, { clef: 'treble' }, { clef: 'bass' }, { clef: 'bass' }],
  })
  const said = (all: TimedMusic) =>
    condensedMusic(all, [
      ['staff0', 'staff1'],
      ['staff2', 'staff3'],
    ]).music.notes.flatMap((each) => (each.lyrics ? [each.staff] : []))

  it('stand once, between the two staves', () => {
    expect(said(choir('Si'))).toEqual([0])
  })

  it('stand under both staves when one voice sings others', () => {
    expect(said(choir('lent'))).toEqual([0, 2, 2])
  })
})

describe('condensed rests', () => {
  it('keeps the mark of a rest in a voice that rests the whole bar', () => {
    const whole: TimedMusic = {
      ...music([note(0, 0, sung('Si'))]),
      rests: [
        {
          hand: 'staff',
          staff: 1,
          startTick: 0,
          durationTicks: 4 * 10080,
          marks: { dynamic: 'pp' },
        },
      ],
    }
    const mei = scoreToMei(notate(whole, { condensed: [['staff0', 'staff1']] }))
    expect(mei).toContain('<dynam')
    expect(mei).toMatch(/<dynam[^>]*>pp</)
  })

  it.each([0, 1])(
    'are written once where everyone is silent, with the mark of voice %i',
    (staff) => {
      const silent: TimedMusic = {
        ...music([]),
        rests: [
          { hand: 'staff', staff, startTick: 0, durationTicks: 10080, marks: { dynamic: 'pp' } },
        ],
      }
      const [bar] = notate(silent, { condensed: [['staff0', 'staff1']] }).measures
      const voices = bar?.staves.staff0 ?? []
      expect(voices).toHaveLength(1)
      expect(voices[0]?.stem).toBe('auto')
      expect(voices[0]?.events[0]).toMatchObject({ kind: 'rest', marks: { dynamic: 'pp' } })
    },
  )
})

it('hangs the shared words on the upper voice, so its beams clear the verse numbers', () => {
  const both = [note(0, 0, sung('Si')), note(1, 0, sung('Si')), note(1, 480, sung('lent'))]
  const mei = scoreToMei(notate(music(both), { condensed: [['staff0', 'staff1']] }))
  const [upper = '', lower = ''] = mei.split('<layer n="2"')
  expect(upper).toContain('<syl>Si</syl>')
  expect(lower).not.toContain('<syl>Si</syl>')
  expect(lower).toContain('<syl>lent</syl>')
})

it('stacks the names of two voices on one staff, as choral scores print them', () => {
  const mei = scoreToMei(
    notate(music([note(0, 0, sung('Si')), note(1, 0, sung('Si'))]), {
      condensed: [['staff0', 'staff1']],
    }),
    {
      labels: { staff0: { text: 'Tenor 1, Tenor 2', short: 'T1, T2' } },
    },
  )
  expect(mei).toContain('Tenor 1<lb/>Tenor 2</rend></label>')
  expect(mei).toContain('T1<lb/>T2</rend></labelAbbr>')
})

describe('a voice that is silent for a whole bar, as Dorico writes it', () => {
  const barOf = (whole: TimedMusic) =>
    notate(whole, { condensed: [['staff0', 'staff1']] }).measures[0]?.staves.staff0 ?? []

  it('leaves the bar to the first voice, whose stems turn as in a lone voice', () => {
    const voices = barOf(music([note(0, 0, sung('Si'))]))
    expect(voices.map(({ voice = 1, stem }) => [voice, stem])).toEqual([[1, 'auto']])
  })

  it('shows its rest when it is the first voice', () => {
    expect(barOf(music([note(1, 0, sung('Si'))])).map(({ voice = 1 }) => voice)).toEqual([1, 2])
  })

  it('shows a rest that carries a sign', () => {
    const rest = { hand: 'staff', staff: 1, startTick: 0, durationTicks: 40320 } as const
    const voices = barOf({
      ...music([note(0, 0, sung('Si'))]),
      rests: [{ ...rest, marks: { articulations: ['fermata'] } }],
    })
    expect(voices.map(({ voice = 1 }) => voice)).toEqual([1, 2])
  })
})

describe('where the words of the upper voice stand', () => {
  const upper = (notes: readonly TimedNote[]) =>
    notate(music(notes), { condensed: [['staff0', 'staff1']] }).measures[0]?.staves.staff0?.[0]
      ?.lyrics

  it.each([
    ['between the staves while the lower voice is silent', [note(0, 0, sung('Si'))], 'below'],
    [
      'between the staves while the lower voice has no words',
      [note(0, 0, sung('Si')), note(1, 0)],
      'below',
    ],
    [
      'over the staff while the lower voice sings its own',
      [note(0, 0, sung('Si')), note(1, 0, sung('Oh'))],
      'above',
    ],
  ])('%s', (_where, notes, place) => {
    expect(upper(notes)).toBe(place)
  })
})

it('keeps a line free under the words of a staff that has another below it', () => {
  const mei = scoreToMei(
    notate(music([note(0, 0, sung('Si')), note(1, 0, sung('Si'))]), {
      staves: ['staff0', 'staff1'],
    }),
  )
  const [upper = '', lower = ''] = mei.split('<staff n="2"')
  expect(upper).toContain('<verse n="2"/>')
  expect(lower).not.toContain('<verse n="2"/>')
})

describe('the words of three voices on one staff', () => {
  const linesOf = (bars: readonly (readonly (string | undefined)[])[]) => {
    const notes = bars.flatMap((words, bar) =>
      words.map((text, staff) => note(staff, bar * 40320, text ? sung(text) : undefined)),
    )
    const whole: TimedMusic = {
      ...music(notes),
      bars: bars.map((_, bar) => ({ startTick: bar * 40320, beats: 4 })),
      staves: [{ clef: 'treble' }, { clef: 'treble' }, { clef: 'treble' }],
    }
    const mei = scoreToMei(notate(whole, { condensed: [['staff0', 'staff1', 'staff2']] }))
    return [
      ...mei.matchAll(/<verse xml:id="[^"]*" n="(\d)"([^>]*)>.*?<syl[^>]*>(.*?)<\/syl>/g),
    ].map(([, n = '', place = '', text = '']) => `${text} ${place.includes('above') ? 'above' : n}`)
  }

  it('stand on a line for each voice, in the order of the voices', () => {
    expect(linesOf([['Glo', 'San', 'Ave']])).toEqual(['Glo above', 'San 1', 'Ave 2'])
  })

  it('keep their lines in the bars where one of them is silent', () => {
    expect(
      linesOf([
        ['Glo', 'San', 'Ave'],
        ['ri', undefined, 've'],
      ]),
    ).toEqual(['Glo above', 'San 1', 'Ave 2', 'ri above', 've 2'])
  })

  it('stand on the first line where the voices sing them together', () => {
    expect(linesOf([['Glo', 'Glo', 'Glo']])).toEqual(['Glo 1'])
  })
})
