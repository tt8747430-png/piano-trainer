import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import type { PlacedNote } from '@piano/music/arrangement'
import { readDraft, type NoteLayer } from '@/entities/piece'
import { commandState } from './commands'
import { notesOf } from './notes'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const at = (beat: number, layer: NoteLayer, extend = false): EditorAction => ({
  type: 'place',
  tick: beat * TICKS_PER_BEAT,
  layer,
  extend,
})

const bothHands = (rh = 'C5/2 D5/2', lh = 'C3/2 D3/2') => {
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
  store.dispatch(at(0, 'rh'))
  store.dispatch(at(2, 'lh', true))
  const notes = (): readonly (readonly PlacedNote[])[] =>
    (['rh', 'lh'] as const).map((layer) => notesOf(store.getState().draft, layer))
  return { store, notes }
}

describe('an edit on notes chosen on both staves changes them all', () => {
  it.each<[string, EditorAction, (n: PlacedNote) => unknown, unknown]>([
    ['colour', { type: 'ink', ink: 'red' }, (n) => n.marks?.ink, 'red'],
    ['velocity', { type: 'velocity', velocity: 90 }, (n) => n.marks?.velocity, 90],
    ['rhythm slashes', { type: 'rhythmSlash' }, (n) => n.marks?.slash, 'rhythm'],
    [
      'the pass it plays on',
      { type: 'pass', pass: 1 },
      (n) => n.marks?.passes,
      [2, 3, 4, 5, 6, 7, 8],
    ],
    [
      'a quarter tone',
      { type: 'quarterTone', accidental: 'quarter-sharp' },
      (n) => n.marks?.quarter !== undefined,
      true,
    ],
  ])('%s', (_what, action, read, expected) => {
    const { store, notes } = bothHands()
    store.dispatch(action)
    expect(notes().map((hand) => hand.map(read))).toEqual([
      [expected, expected],
      [expected, expected],
    ])
  })

  it('a toggle is decided once: one staff already has it, so all get it', () => {
    const { store, notes } = bothHands('C5/2 D5/2')
    store.dispatch(at(0, 'rh'))
    store.dispatch(at(2, 'rh', true))
    store.dispatch({ type: 'rhythmSlash' })
    store.dispatch(at(0, 'rh'))
    store.dispatch(at(2, 'lh', true))
    store.dispatch({ type: 'rhythmSlash' })
    expect(
      notes()
        .flat()
        .map((n) => n.marks?.slash),
    ).toEqual(Array(4).fill('rhythm'))
    expect(
      commandState('score/rhythm-slash', store.getState(), { recording: false, lasso: false })
        .checked,
    ).toBe(true)
    store.dispatch({ type: 'rhythmSlash' })
    expect(
      notes()
        .flat()
        .map((n) => n.marks?.slash),
    ).toEqual(Array(4).fill(undefined))
  })

  it('a dragged velocity is one step to undo', () => {
    const { store, notes } = bothHands()
    const before = store.getState().past.length
    store.dispatch({ type: 'velocity', velocity: 70, joins: false })
    store.dispatch({ type: 'velocity', velocity: 80, joins: true })
    store.dispatch({ type: 'velocity', velocity: 90, joins: true })
    expect(store.getState().past.length).toBe(before + 1)
    store.dispatch({ type: 'undo' })
    expect(
      notes()
        .flat()
        .map((n) => n.marks?.velocity),
    ).toEqual(Array(4).fill(undefined))
  })
})

it('halves two staves about the first note of them all', () => {
  const { store, notes } = bothHands('C5/2 D5/2', 'r/2 D3/2')
  store.dispatch({ type: 'scale', by: 0.5 })
  expect(
    notes().map((hand) =>
      hand.map((n) => [n.startTick, n.durationTicks].map((t) => t / TICKS_PER_BEAT)),
    ),
  ).toEqual([
    [
      [0, 1],
      [1, 1],
    ],
    [[1, 1]],
  ])
})
