import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft, type NoteLayer } from '@/entities/piece'
import { commandState } from './commands'
import { expressionOn, markOn, takesMark } from './mark-on'
import type { MarkChoice } from './marks'
import { createEditorStore } from './store'

const F: MarkChoice = { kind: 'dynamic', dynamic: 'f' }
const P: MarkChoice = { kind: 'dynamic', dynamic: 'p' }
const SUBITO: MarkChoice = { kind: 'dynamicQualifier', qualifier: 'subito' }
const RIT: MarkChoice = { kind: 'expression', expression: 'riten' }
const POCO: MarkChoice = { kind: 'tempoQualifier', qualifier: 'poco' }
const SWING: MarkChoice = { kind: 'swing', swing: 'eighths' }
const STACCATO: MarkChoice = { kind: 'articulation', articulation: 'staccato' }

function editing(rh = 'C5/1 D5/1 E5/2', lh = 'C3/1 D3/1 E3/2') {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      hands: { rh, lh },
    }),
    () => undefined,
  )
  const place = (beat: number, layer: NoteLayer, extend = false) =>
    store.dispatch({ type: 'place', tick: beat * TICKS_PER_BEAT, layer, extend })
  return {
    place,
    bar: (last: NoteLayer = 'rh') => {
      place(0, 'rh')
      place(2, last, true)
    },
    press: (mark: MarkChoice) => store.dispatch({ type: 'mark', mark }),
    on: (mark: MarkChoice) => markOn(store.getState(), mark),
    takes: (mark: MarkChoice) => takesMark(store.getState(), mark),
    marks: (hand: 'rh' | 'lh' = 'rh') => store.getState().draft.hands[hand].map((n) => n.marks),
    rests: () => store.getState().draft.rests.map((rest) => rest.marks),
  }
}

describe('a mark’s key shows what is on the selection', () => {
  it.each([F, RIT, SWING])('a sign at the start of the chosen bar is on: %o', (mark) => {
    const { bar, press, on } = editing()
    bar()
    press(mark)
    expect(on(mark)).toBe(true)
    press(mark)
    expect(on(mark)).toBe(false)
  })

  it('a mark on one of two chosen staves is not on', () => {
    const { bar, press, on } = editing()
    bar()
    press(STACCATO)
    bar('lh')
    expect(on(STACCATO)).toBe(false)
    press(STACCATO)
    expect(on(STACCATO)).toBe(true)
  })

  it('a mark can be written when only the other chosen staff has notes', () => {
    const { bar, press, takes, marks } = editing('r/4')
    bar('lh')
    expect(takes(STACCATO)).toBe(true)
    press(STACCATO)
    expect(marks('lh').every((each) => each?.articulations?.includes('staccato'))).toBe(true)
  })
})

describe('a word before a dynamic or a tempo change', () => {
  it('goes on every chosen dynamic, each at its own level, and comes off again', () => {
    const { place, bar, press, on, takes, marks } = editing()
    place(0, 'rh')
    press(F)
    place(0, 'lh')
    press(P)
    bar('lh')
    expect(takes(SUBITO)).toBe(true)
    press(SUBITO)
    expect([marks('rh'), marks('lh')]).toEqual([
      [{ dynamic: 'f', dynamicQualifier: 'subito' }, undefined, undefined],
      [{ dynamic: 'p', dynamicQualifier: 'subito' }, undefined, undefined],
    ])
    expect(on(SUBITO)).toBe(true)
    press(SUBITO)
    expect([marks('rh')[0], marks('lh')[0]]).toEqual([{ dynamic: 'f' }, { dynamic: 'p' }])
  })

  it('comes off a chosen bar whose first note alone slows down', () => {
    const { bar, press, on, marks } = editing()
    bar()
    press(RIT)
    press(POCO)
    expect(on(POCO)).toBe(true)
    press(POCO)
    expect(marks()).toEqual([{ expression: 'riten' }, undefined, undefined])
  })

  it.each([
    [P, SUBITO],
    [RIT, POCO],
  ])('is written at a rest too: %o', (sign, word) => {
    const { place, press, takes, on, rests } = editing('C5/1 r/1 E5/2')
    place(1, 'rh')
    expect(takes(word)).toBe(false)
    press(word)
    expect(rests()).toEqual([])
    press(sign)
    expect(takes(word)).toBe(true)
    press(word)
    expect(on(word)).toBe(true)
  })
})

it.each([
  ['notes', 'C5/1 D5/1 E5/2'],
  ['a rest', 'r/1 D5/1 E5/2'],
])('the direction written on %s is the one shown, until it is pressed again', (_where, rh) => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      hands: { rh, lh: 'C3/4' },
    }),
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
  expect(expressionOn(store.getState())).toBeNull()
  store.dispatch({ type: 'mark', mark: { kind: 'expression', expression: 'dolce' } })
  expect(expressionOn(store.getState())).toBe('dolce')
  store.dispatch({ type: 'mark', mark: { kind: 'expression', expression: 'dolce' } })
  expect(expressionOn(store.getState())).toBeNull()
})

it.each([
  ['numeral', 'C5/1 D5/1 E5/2'],
  ['numeral', 'r/1 D5/1 E5/2'],
  ['nashville', 'C5/1 D5/1 E5/2'],
] as const)('the %s under the chosen beat of %s shows in its command', (type, rh) => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      hands: { rh, lh: 'C3/4' },
    }),
    () => undefined,
  )
  const shown = () =>
    commandState(`score/${type}`, store.getState(), { recording: false, lasso: false }).checked
  store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
  expect(shown()).toBe(false)
  store.dispatch({ type })
  expect(shown()).toBe(true)
  store.dispatch({ type })
  expect(shown()).toBe(false)
})
