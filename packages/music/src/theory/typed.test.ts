import { describe, expect, it } from 'vitest'
import { keySymbol } from './key'
import {
  parseTempoChange,
  parseTypedDynamicLine,
  parseTypedKey,
  parseTypedTempo,
  typedTempoSaid,
  openTimeSaid,
  parseTypedTime,
} from './typed'

describe('a typed time signature', () => {
  it('reads beats in brackets as the grouping of the meter they add up to', () => {
    expect(parseTypedTime('[2+2+3]/8')).toEqual({
      meter: '7/8',
      grouping: [2, 2, 3],
      symbol: false,
      pickup: 0,
    })
  })

  it('reads beats without brackets as an additive meter', () => {
    expect(parseTypedTime('2+2+3/8')).toEqual({ meter: '2+2+3/8', symbol: false, pickup: 0 })
  })

  it.each([
    ['4/4, 1', 1],
    ['4/4,0.5', 0.5],
    ['3/4,1.5', 1.5],
    ['4/4,4', null],
    ['4/4,0', null],
  ])('reads the pick-up of %s in beats', (typed, pickup) => {
    const time = parseTypedTime(typed)
    expect(time && 'pickup' in time ? time.pickup : null).toBe(pickup)
  })

  it.each([
    ['common', '4/4'],
    ['cut', '2/2'],
    ['alla breve', '2/2'],
  ])('reads %s as its sign', (typed, meter) => {
    expect(parseTypedTime(typed)).toEqual({ meter, symbol: true, pickup: 0 })
  })
})

describe('an open metre typed in the time field', () => {
  it.each([
    ['open', true],
    ['Open', true],
    ['x', 'x'],
    ['X', 'x'],
  ])('reads %s', (typed, open) => {
    expect(parseTypedTime(typed)).toEqual({ open })
  })

  it('says it back', () => {
    expect(openTimeSaid(true)).toBe('open')
    expect(openTimeSaid('x')).toBe('X')
  })
})

describe('several metres typed at once', () => {
  it.each([
    ['3/4 + 2/4', '3/4', ['2/4'], true],
    ['6/8+3/4', '6/8', ['3/4'], true],
    ['2/4 + 3/4 + 3+2/8', '2/4', ['3/4', '3+2/8'], true],
    ['2/4 (6/8)', '2/4', ['6/8'], false],
    ['3/4 / 2/4', '3/4', ['2/4'], false],
    ['3/4 = 2/4', '3/4', ['2/4'], false],
    ['3/4 – 2/4', '3/4', ['2/4'], false],
  ])('reads %s', (typed, meter, others, turns) => {
    expect(parseTypedTime(typed)).toMatchObject({ meter, others, turns })
  })

  it.each(['3/4 + x', '3/4 +', '3/4 (', '3/4 + 2/4 + 2/4 + 2/4 + 2/4'])('refuses %s', (typed) => {
    expect(parseTypedTime(typed)).toBeNull()
  })
})

describe('a tempo change typed in words', () => {
  it.each([
    ['rit.', { expression: 'rit' }],
    ['Mosso', { expression: 'mosso' }],
    ['più mosso', { expression: 'mosso', qualifier: 'piu' }],
    ['piu lento', { expression: 'lento', qualifier: 'piu' }],
    ['meno mosso', { expression: 'mosso', qualifier: 'meno' }],
    ['Mosso non troppo', { expression: 'mosso', qualifier: 'non-troppo' }],
    ['poco rit.', { expression: 'poco-rit' }],
    ['Lento', null],
    ['meno rit.', null],
  ])('reads %s', (typed, change) => {
    expect(parseTempoChange(typed)).toEqual(change)
  })
})

const TYPED_TEMPOS = [
  ['q=72-80', { mark: 72, to: 80, unit: '4', text: null, flags: {} }],
  ['h.=80–72', { mark: 72, to: 80, unit: '2.', text: null, flags: {} }],
  [
    'Allegro (q=120)',
    { mark: 120, to: null, unit: '4', text: 'Allegro', flags: { bracketed: true } },
  ],
  ['[q=96]', { mark: 96, to: null, unit: '4', text: null, flags: { hidden: true } }],
  ['Largo [q=50]', { mark: 50, to: null, unit: '4', text: 'Largo', flags: { wordOnly: true } }],
  ['q = c. 60', { mark: 60, to: null, unit: '4', text: null, flags: { approx: true } }],
  ['c. q = 60', { mark: 60, to: null, unit: '4', text: null, flags: { approx: true } }],
  ['w=40', { mark: 40, to: null, unit: '1', text: null, flags: {} }],
  ['b=20', { mark: 20, to: null, unit: 'breve', text: null, flags: {} }],
  ['2w=20', { mark: 20, to: null, unit: 'breve', text: null, flags: {} }],
] as const

it.each(TYPED_TEMPOS)('reads the tempo %s', (typed, tempo) => {
  expect(parseTypedTempo(typed)).toEqual(tempo)
})

it.each(TYPED_TEMPOS)('writes the tempo %s so that it reads the same again', (typed) => {
  const read = parseTypedTempo(typed)
  if (!read?.unit || read.mark === null) throw new Error('No tempo read')
  const { mark, to, unit, text, flags } = read
  expect(parseTypedTempo(typedTempoSaid({ mark, to: to ?? undefined, unit, text, flags }))).toEqual(
    read,
  )
})

describe('a key signature typed by its name', () => {
  it.each([
    ['2s', 'D'],
    ['3fm', 'Cm'],
    ['D dorian', 'D dorian'],
    ['D Dorian', 'D dorian'],
    ['d DORIAN', 'D dorian'],
    ['Bb Mixolydian', 'B♭ mixolydian'],
    ['f sharp Phrygian', 'F# phrygian'],
    ['f#', 'F#m'],
    ['E flat major', 'E♭'],
    ['3b', 'E♭'],
    ['2# minor', 'Bm'],
    ['Cb', 'C♭'],
    ['open', 'open'],
  ])('%s is %s', (typed, key) => {
    const read = parseTypedKey(typed)
    expect(read && keySymbol(read)).toBe(key)
  })

  it.each(['G##', 'G#', 'Fb', 'D ionian', 'Gb locrian', 'H', ''])(
    '%s is no key a signature writes',
    (typed) => {
      expect(parseTypedKey(typed)).toBeNull()
    },
  )
})

describe('a dynamic line typed over notes', () => {
  const plain = { peak: null, words: false, niente: [false] }
  it.each([
    ['p<f', { ...plain, hairpin: 'cresc', from: 'p', to: 'f' }],
    ['decresc.', { ...plain, hairpin: 'dim', from: null, to: null, words: true }],
    ['p cresc. f', { ...plain, hairpin: 'cresc', from: 'p', to: 'f', words: true }],
    ['n<f', { ...plain, hairpin: 'cresc', from: null, to: 'f', niente: [true] }],
    ['f > niente', { ...plain, hairpin: 'dim', from: 'f', to: null, niente: [true] }],
    [
      'p<f>p',
      { hairpin: 'messa', from: 'p', peak: 'f', to: 'p', words: false, niente: [false, false] },
    ],
    [
      'n<f>n',
      { hairpin: 'messa', from: null, peak: 'f', to: null, words: false, niente: [true, true] },
    ],
    [
      'f>n<f',
      { hairpin: 'messaDown', from: 'f', peak: null, to: 'f', words: false, niente: [true, true] },
    ],
    [
      'p<>',
      { hairpin: 'messa', from: 'p', peak: null, to: null, words: false, niente: [false, false] },
    ],
    ['n>f', null],
    ['p<mf<f', null],
    ['x<f', null],
  ])('reads %s', (typed, line) => {
    expect(parseTypedDynamicLine(typed)).toEqual(line)
  })
})
