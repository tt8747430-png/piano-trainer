import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft, writeDraft, type NoteLayer, type PieceMusic } from '@/entities/piece'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const BEAT = TICKS_PER_BEAT
const PIANO: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  hands: { rh: 'r/2 E5/1 G5/1 | C5/4', lh: 'C3/1 G3/1 r/2 | C3/4' },
}
const CHOIR: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ notes: 'C5/1 D5/1 E5/2' }, { notes: 'E4/1 F4/1 G4/2' }],
}
const slur: EditorAction = { type: 'line', line: 'slur' }

const opened = (music: PieceMusic) => createEditorStore(readDraft(music), () => undefined)
type Store = ReturnType<typeof opened>
type At = readonly [layer: NoteLayer, beat: number]

function chosen(store: Store, [layer, beat]: At, [toLayer, toBeat]: At) {
  store.dispatch({ type: 'place', tick: beat * BEAT, layer })
  store.dispatch({ type: 'place', tick: toBeat * BEAT, layer: toLayer, extend: true })
}
const slurs = (store: Store) =>
  store.getState().draft.spans.map(({ kind: _kind, from, to, ...rest }) => ({
    ...rest,
    from: from / BEAT,
    to: to / BEAT,
  }))
const UP = { layer: 'lh', from: 0, to: 3, endsOn: 'above' }

function slurred(): Store {
  const store = opened(PIANO)
  chosen(store, ['lh', 0], ['rh', 3])
  store.dispatch(slur)
  return store
}

describe('a slur from one hand to the other', () => {
  it('joins a note of each hand, whichever was chosen first, and goes again', () => {
    const store = slurred()
    expect(slurs(store)).toEqual([UP])
    chosen(store, ['rh', 3], ['lh', 0])
    store.dispatch(slur)
    expect(slurs(store)).toEqual([])
    chosen(store, ['rh', 2], ['lh', 4])
    store.dispatch(slur)
    expect(slurs(store)).toEqual([{ layer: 'rh', from: 2, to: 4, endsOn: 'below' }])
  })

  it('is saved and opened again', () => {
    const { draft } = slurred().getState()
    expect(readDraft(writeDraft(draft)).spans).toEqual(draft.spans)
  })

  it('moves to the nearest note of its own hand when an end is deleted', () => {
    const store = slurred()
    store.dispatch({ type: 'place', tick: 0, layer: 'lh' })
    store.dispatch({ type: 'delete' })
    store.dispatch({ type: 'place', tick: 3 * BEAT, layer: 'rh' })
    store.dispatch({ type: 'delete' })
    expect(slurs(store)).toEqual([{ ...UP, from: 1, to: 2 }])
    store.dispatch({ type: 'place', tick: 2 * BEAT, layer: 'rh' })
    store.dispatch({ type: 'delete' })
    expect(slurs(store)).toEqual([])
  })

  it('follows its ends when the hands are swapped', () => {
    const store = slurred()
    chosen(store, ['rh', 0], ['rh', 3])
    store.dispatch({ type: 'swapHands' })
    expect(slurs(store)).toEqual([{ layer: 'rh', from: 0, to: 3, endsOn: 'below' }])
  })

  it('is copied with both hands and left out when only one is copied', () => {
    const store = slurred()
    chosen(store, ['lh', 0], ['rh', 3])
    store.dispatch({ type: 'clip', edit: 'copy' })
    store.dispatch({ type: 'place', tick: 4 * BEAT, layer: 'rh' })
    store.dispatch({ type: 'clip', edit: 'paste' })
    expect(slurs(store)).toEqual([UP, { ...UP, from: 4, to: 7 }])
    const one = slurred()
    chosen(one, ['lh', 0], ['lh', 3])
    one.dispatch({ type: 'clip', edit: 'copy' })
    one.dispatch({ type: 'place', tick: 4 * BEAT, layer: 'lh' })
    one.dispatch({ type: 'clip', edit: 'paste' })
    expect(slurs(one)).toEqual([UP])
  })
})

it('slurs each staff on its own when the staves are two instruments', () => {
  const store = opened(CHOIR)
  chosen(store, ['staff0', 0], ['staff1', 2])
  store.dispatch(slur)
  expect(slurs(store)).toEqual([
    { layer: 'staff0', from: 0, to: 2 },
    { layer: 'staff1', from: 0, to: 2 },
  ])
})

it('joins two voices of one staff when no voice has both notes', () => {
  const store = opened({
    ...PIANO,
    hands: { rh: 'C5/1 D5/1 v2:E4/2@3 | C5/4', lh: 'C3/4 | C3/4' },
  })
  chosen(store, ['rh', 1], ['rh', 2])
  store.dispatch(slur)
  expect(slurs(store)).toEqual([{ layer: 'rh', from: 1, to: 2, endVoice: 2 }])
})

const TWO_VOICES: PieceMusic = {
  ...PIANO,
  hands: { rh: 'C5/1 D5/1 r/2 v2:E4/1@3 v2:F4/1@4 | C5/4', lh: 'C3/4 | C3/4' },
}

it('keeps a slur on the voice it was drawn in, and takes it off again', () => {
  const store = opened(TWO_VOICES)
  store.dispatch({ type: 'voice' })
  chosen(store, ['rh', 2], ['rh', 3])
  store.dispatch(slur)
  expect(slurs(store)).toEqual([{ layer: 'rh', voice: 2, from: 2, to: 3 }])
  store.dispatch(slur)
  expect(slurs(store)).toEqual([])
})

it('keeps a slur between two voices when another note of one of them goes', () => {
  const store = opened(TWO_VOICES)
  chosen(store, ['rh', 1], ['rh', 3])
  store.dispatch(slur)
  const drawn = [{ layer: 'rh', from: 1, to: 3, endVoice: 2 }]
  expect(slurs(store)).toEqual(drawn)
  store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
  store.dispatch({ type: 'delete' })
  expect(slurs(store)).toEqual(drawn)
})

it('a slur to the next note of its voice is drawn beside one that ends in another voice', () => {
  const draft = readDraft({
    ...PIANO,
    hands: { rh: 'C5/1 D5/1 E5/1 F5/1 | C5/4', lh: 'C3/4 | C3/4' },
  })
  const rh = draft.hands.rh.map((n) => (n.startTick === BEAT ? { ...n, voice: 2 as const } : n))
  const store = createEditorStore(
    {
      ...draft,
      hands: { ...draft.hands, rh },
      spans: [{ kind: 'slur', layer: 'rh', from: 0, to: BEAT, endVoice: 2 }],
    },
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
  store.dispatch(slur)
  expect(slurs(store)).toEqual([
    { layer: 'rh', from: 0, to: 3 },
    { layer: 'rh', from: 0, to: 1, endVoice: 2 },
  ])
})
