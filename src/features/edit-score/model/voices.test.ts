import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { midi } from '@/shared/lib/music'
import { createEditorStore } from './store'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F'],
  hands: { rh: 'E5/2 D5/2 | C5/1', lh: 'C3/1 | -' },
}

const opened = () => createEditorStore(readDraft(MUSIC), () => undefined)

type Store = ReturnType<typeof opened>

const rh = (store: Store) => writeDraft(store.getState().draft).hands?.rh
const voices = (store: Store) =>
  store
    .getState()
    .draft.hands.rh.map((n) => [n.midi, n.voice ?? 1])
    .sort(([a = 0], [b = 0]) => b - a)

const atStart = (store: Store) => store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
const play = (store: Store, key: number) => store.dispatch({ type: 'key', key: midi(key), time: 0 })

describe('four voices in the editor', () => {
  it('creates voices 2, 3 and 4 with ⇧V, and no fifth', () => {
    const store = opened()
    atStart(store)
    const made = [2, 3, 4].map((voice) => {
      store.dispatch({ type: 'voice', create: 'voice' })
      const chosen = store.getState().voice
      atStart(store)
      play(store, 76 - voice * 4)
      return chosen === voice
    })
    expect(made).toEqual([true, true, true])
    store.dispatch({ type: 'voice', create: 'voice' })
    expect(store.getState().voice).toBe(4)
    expect(rh(store)).toBe('E5/2 D5/2 v2:Ab4/1@1 v3:E4/1@1 v4:C4/1@1 | C5/1')
  })

  it('cycles with V through the written voices and one more, back to voice 1', () => {
    const store = opened()
    atStart(store)
    store.dispatch({ type: 'voice', create: 'voice' })
    play(store, 67)
    store.dispatch({ type: 'voice', create: 'voice' })
    atStart(store)
    play(store, 64)
    const seen = [1, 2, 3, 4, 5].map(() => {
      store.dispatch({ type: 'voice' })
      return store.getState().voice
    })
    expect(seen).toEqual([4, 1, 2, 3, 4])
  })

  it('writes into voice 4 and undoes it, leaving the other voices', () => {
    const store = opened()
    atStart(store)
    for (const key of [67, 64, 60]) {
      store.dispatch({ type: 'voice', create: 'voice' })
      atStart(store)
      play(store, key)
    }
    expect(voices(store)).toContainEqual([60, 4])
    store.dispatch({ type: 'undo' })
    expect(rh(store)).toBe('E5/2 D5/2 v2:G4/1@1 v3:E4/1@1 | C5/1')
  })

  it('moves the chosen notes into voice 3, then back to voice 1, and undoes it', () => {
    const store = opened()
    store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
    store.dispatch({ type: 'move', by: 'step', direction: 1, extend: true })
    store.dispatch({ type: 'changeVoice', to: 3 })
    expect(voices(store)).toEqual([
      [76, 3],
      [74, 3],
      [72, 1],
    ])
    expect(rh(store)).toBe('r/4 v3:E5/2@1 v3:D5/2@3 | C5/1')
    store.dispatch({ type: 'changeVoice', to: 1 })
    expect(rh(store)).toBe('E5/2 D5/2 | C5/1')
    store.dispatch({ type: 'undo' })
    store.dispatch({ type: 'undo' })
    expect(rh(store)).toBe('E5/2 D5/2 | C5/1')
  })

  it('moves only the voice the selection is filtered to', () => {
    const store = opened()
    atStart(store)
    store.dispatch({ type: 'voice', create: 'voice' })
    play(store, 67)
    store.dispatch({ type: 'selectAll' })
    store.dispatch({ type: 'filter', keep: 'voice2' })
    store.dispatch({ type: 'changeVoice', to: 4 })
    expect(voices(store)).toEqual([
      [76, 1],
      [74, 1],
      [72, 1],
      [67, 4],
    ])
    expect(store.getState().selection?.keep).toBe('voice4')
  })
})
