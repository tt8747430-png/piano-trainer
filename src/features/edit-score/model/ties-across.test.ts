import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft, writeDraft, type NoteLayer, type PieceMusic } from '@/entities/piece'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const BEAT = TICKS_PER_BEAT
const piano = (rh: string, lh = 'C3/4'): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh, lh },
})
const tie: EditorAction = { type: 'tie' }
const opened = (music: PieceMusic) => createEditorStore(readDraft(music), () => undefined)
type Store = ReturnType<typeof opened>

const place = (store: Store, beat: number, layer: NoteLayer = 'rh', extend = false) =>
  store.dispatch({ type: 'place', tick: beat * BEAT, layer, ...(extend ? { extend } : {}) })
const ties = (store: Store) =>
  store.getState().draft.spans.map(({ kind, from, to, ...rest }) => ({
    kind,
    ...rest,
    from: from / BEAT,
    to: to / BEAT,
  }))

describe('a tie to a later note', () => {
  it('is drawn from every chosen note to the chord that holds it, and taken off again', () => {
    const store = opened(piano('C4/1 E4/1 G4/1 C4+E4+G4/1'))
    place(store, 0)
    place(store, 3, 'rh', true)
    store.dispatch(tie)
    expect(ties(store)).toEqual(
      [0, 1, 2].map((from) => ({ kind: 'tie', layer: 'rh', from, to: 3 })),
    )
    store.dispatch(tie)
    expect(ties(store)).toEqual([])
  })

  it('goes to the next note of the same pitch when one note is chosen', () => {
    const store = opened(piano('C4/1 E4/1 C4/1 C4/1'))
    place(store, 0)
    store.dispatch(tie)
    expect(ties(store)).toEqual([{ kind: 'tie', layer: 'rh', from: 0, to: 2 }])
    const { draft } = store.getState()
    expect(readDraft(writeDraft(draft)).spans).toEqual(draft.spans)
  })

  it('goes when its notes no longer share a pitch', () => {
    const store = opened(piano('C4/1 E4/1 C4/2'))
    place(store, 0)
    store.dispatch(tie)
    place(store, 2)
    store.dispatch({ type: 'step', steps: 1 })
    expect(ties(store)).toEqual([])
  })
})

it('ties two hands, and two voices of a staff', () => {
  const hands = opened(piano('r/2 C4/2', 'C4/2 r/2'))
  place(hands, 0, 'lh')
  place(hands, 2, 'rh', true)
  hands.dispatch(tie)
  expect(ties(hands)).toEqual([{ kind: 'tie', layer: 'lh', from: 0, to: 2, endsOn: 'above' }])

  const voices = opened(piano('C5/2 r/2 v2:C5/2@3'))
  place(voices, 0)
  place(voices, 2, 'rh', true)
  voices.dispatch(tie)
  expect(ties(voices)).toEqual([{ kind: 'tie', layer: 'rh', from: 0, to: 2, endVoice: 2 }])
})

it('ties a chosen grace note to its note', () => {
  const store = opened(piano('C4/4'))
  place(store, 0)
  store.dispatch({ type: 'grace', kind: 'acciaccatura' })
  store.dispatch({ type: 'step', steps: -1 })
  store.dispatch(tie)
  expect(ties(store)).toEqual([{ kind: 'tie', layer: 'rh', from: 0, to: 0, grace: 0 }])
})
