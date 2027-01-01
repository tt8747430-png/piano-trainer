import { expect, it } from 'vitest'
import { readDraft, type PieceMusic } from '@/entities/piece'
import { createEditorStore } from '@/features/edit-score'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { sheetGestures } from './sheet-gestures'

const TWO_VOICES: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh: 'C5/2 D5/2 v2:E4/1@1 v2:F4/1@2 v2:F4/2@3', lh: 'r/4' },
}
const F4 = { voice: 2, midi: midi(65) } as const
const LOWER = { layer: 'rh', voice: 2 } as const

function opened(music: PieceMusic = TWO_VOICES, transposing = false) {
  const store = createEditorStore(readDraft(music), () => undefined)
  const { dispatch } = store
  const gestures = sheetGestures({
    store,
    dispatch,
    run: () => false,
    openField: () => undefined,
    onAnchor: () => undefined,
    play: () => undefined,
    transposing,
    hidden: [],
  })
  const notes = () =>
    store.getState().draft.hands.rh.map((n) => [n.midi, n.voice ?? 1, n.startTick] as const)
  const marks = (voice: number) =>
    store
      .getState()
      .draft.hands.rh.filter((n) => (n.voice ?? 1) === voice)
      .map((n) => n.marks)
  return { store, gestures, notes, marks }
}

it('a pressed note is the one a drag moves, whichever voice was in hand', () => {
  const { gestures, notes } = opened()
  gestures.places.onPlace(TICKS_PER_BEAT, 'rh', false, F4)
  gestures.notes.onDrag(1, false)
  expect(notes()).toContainEqual([67, 2, TICKS_PER_BEAT])
  expect(notes()).toContainEqual([72, 1, 0])
})

it('a dragged stem is the one that turns and grows', () => {
  const { gestures, marks } = opened()
  gestures.stems.onStem(LOWER, TICKS_PER_BEAT, 'up')
  gestures.stems.onStemLength(LOWER, TICKS_PER_BEAT, 2)
  expect(marks(2)[1]).toMatchObject({ stem: 'up', offset: { stem: { y: 2 } } })
  expect(marks(1)).toEqual([undefined, undefined])
})

it('an arc to the same pitch ties the notes of its own voice', () => {
  const { store, gestures } = opened()
  gestures.onArc(LOWER, TICKS_PER_BEAT, 2 * TICKS_PER_BEAT, true)
  const tied = (voice: number) =>
    store.getState().draft.hands.rh.filter((n) => (n.voice ?? 1) === voice && n.startTick < 20160)
  expect(tied(2).at(-1)?.durationTicks).toBe(3 * TICKS_PER_BEAT)
  expect(tied(1)[0]?.durationTicks).toBe(2 * TICKS_PER_BEAT)
})

it('a staff printed in its player’s key is clicked in that key', () => {
  const music: PieceMusic = {
    ...TWO_VOICES,
    staves: [{ clef: 'treble', transposition: 2, notes: 'C5/4' }],
  }
  expect(opened(music, true).gestures.places.keyAt(0, 'staff0').tonic.letter).toBe('D')
  expect(opened(music, true).gestures.places.keyAt(0, 'rh').tonic.letter).toBe('C')
  expect(opened(music).gestures.places.keyAt(0, 'staff0').tonic.letter).toBe('C')
})

it('a tuplet dragged to the other side takes only its own voice there', () => {
  const { gestures, marks } = opened()
  gestures.onTupletSide(LOWER, 0, 'below')
  expect(marks(2)[0]).toMatchObject({ tupletSide: 'below' })
  expect(marks(1)[0]?.tupletSide).toBeUndefined()
})
