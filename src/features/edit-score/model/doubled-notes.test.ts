import { expect, it } from 'vitest'
import { readDraft, writeDraft } from '@/entities/piece'
import { barsChosen } from './form-edits'
import { doublesJoined } from './notes'
import { createEditorStore } from './store'

const opened = (rh: string, lh: string) =>
  createEditorStore(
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

it('joins a note two voices share when they become one voice, keeping the longer', () => {
  const store = opened('C5/4 v2:C5/1@1 v2:E5/1@2', 'r/4')
  const { draft } = store.getState()
  store.setState({ selection: barsChosen(draft, 0, 0) })
  store.dispatch({ type: 'changeVoice', to: 1 })
  const notes = store.getState().draft.hands.rh.filter((n) => n.startTick === 0)
  expect(notes.map((n) => [n.midi, n.durationTicks / 10080])).toEqual([[72, 4]])
  expect(writeDraft(store.getState().draft).hands?.rh).not.toMatch(/C5\/1/)
})

it('joins a low octave that a transposition folds onto one note', () => {
  const store = opened('C5/4', 'C1+C2/4')
  store.dispatch({ type: 'transpose', semitones: -5, applies: { key: true, chords: true } })
  expect(store.getState().draft.hands.lh.map((n) => n.midi)).toEqual([31])
})

it('ends a held note where its own voice strikes the same key again', () => {
  const store = opened('C5/2 E5/2 v2:C5+G5/1@2 v2:E5/1@3', 'r/4')
  const { draft } = store.getState()
  store.setState({ selection: barsChosen(draft, 0, 0) })
  store.dispatch({ type: 'changeVoice', to: 1 })
  expect(
    store
      .getState()
      .draft.hands.rh.map((n) => [n.midi, n.startTick / 10080, n.durationTicks / 10080]),
  ).toEqual([
    [72, 0, 1],
    [72, 1, 1],
    [79, 1, 1],
    [76, 2, 2],
  ])
})

it.each([
  [
    'a passage repeated under a note it holds on',
    'v2:E3/.5@1 v2:E3/2@1.5',
    [0, 1],
    { type: 'repeat' },
    [
      [0, 0.5],
      [0.5, 1.5],
      [2, 0.5],
      [2.5, 2],
    ],
  ],
  [
    'a passage turned round',
    'v2:E3/2@1 v2:E3/1@4',
    [1, 3],
    { type: 'retrograde' },
    [
      [0, 1],
      [1, 1],
    ],
  ],
] as const)(
  'ends a held note where it is struck again: %s',
  (_what, second, [from, to], action, held) => {
    const store = opened('r/4', `C3/1 D3/1 F3/1 G3/1 ${second}`)
    store.dispatch({ type: 'place', tick: from * 10080, layer: 'lh' })
    store.dispatch({ type: 'place', tick: to * 10080, layer: 'lh', extend: true })
    store.dispatch(action)
    expect(
      store
        .getState()
        .draft.hands.lh.filter((n) => n.midi === 52)
        .map((n) => [n.startTick / 10080, n.durationTicks / 10080]),
    ).toEqual(held)
  },
)

it('keeps the words, the finger and the articulations of both notes it joins', () => {
  const [long] = opened('C5/4', 'r/4').getState().draft.hands.rh
  if (!long) throw new Error('a note was written')
  const joined = doublesJoined([
    { ...long, marks: { articulations: ['accent'] } },
    {
      ...long,
      durationTicks: 10080,
      finger: 3,
      courtesy: true,
      lyrics: [{ text: 'la', hyphen: false, held: 0 }],
      marks: { articulations: ['staccato', 'accent'], dynamic: 'p' },
    },
  ])
  expect(joined).toEqual([
    {
      ...long,
      finger: 3,
      courtesy: true,
      lyrics: [{ text: 'la', hyphen: false, held: 0 }],
      marks: { articulations: ['accent', 'staccato'], dynamic: 'p' },
    },
  ])
})
