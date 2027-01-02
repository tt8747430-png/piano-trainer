import { describe, expect, it, test } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft, writeDraft } from '@/entities/piece'
import { restWords } from './mark-codes'
import { markPlaced, marksForField } from './mark-place'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const atRest = (rh = 'C5/2 r/2 | C5/4', line = '{verse} C C') => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: [line],
    hands: { rh, lh: 'C3/4 | C3/4' },
  })
  const store = createEditorStore(draft, () => undefined)
  store.dispatch({ type: 'place', tick: 2 * TICKS_PER_BEAT, layer: 'rh' })
  return store
}

describe('words typed at a rest', () => {
  it.each<[string, EditorAction, string]>([
    ['text', { type: 'text', text: 'solo' }, 'C5/2 r/2[txt:solo] | C5/4'],
    ['figures', { type: 'figures', text: '6 4' }, 'C5/2 r/2[fb:6%204] | C5/4'],
    ['a Roman numeral', { type: 'numeral' }, 'C5/2 r/2[rn:I] | C5/4'],
    ['a Nashville number', { type: 'nashville' }, 'C5/2 r/2[nn:1] | C5/4'],
  ])('stay there: %s', (_what, action, rh) => {
    const store = atRest()
    expect(markPlaced(store.getState(), action)).toBeNull()
    store.dispatch(action)
    expect(writeDraft(store.getState().draft).hands?.rh).toBe(rh)
  })

  it('are read back by their field, and leave with their text', () => {
    const store = atRest('C5/2 r/2[txt:solo,tbelow] | C5/4')
    expect(marksForField(store.getState(), 'words')?.text).toBe('solo')
    store.dispatch({ type: 'text', text: '' })
    expect(writeDraft(store.getState().draft).hands?.rh).toBe('C5/2 | C5/4')
  })
})

test.each([
  ['C5/2 r/2[txt:solo,tbelow] | C5/4', ['solo']],
  ['C5/2 r/2[p,dolce,txt:solo] | C5/4', ['p', 'dolce', 'solo']],
  ['C5/2 r/2 | C5/4', []],
])('Properties can say what is written at the rest of %s', (rh, said) => {
  expect(restWords(atRest(rh).getState())).toEqual(said)
})

it('a suspension goes to the last chosen note, and moves and leaves as one mark', () => {
  const store = atRest('C5/1 D5/1 E5/2 | C5/4')
  const written = () => writeDraft(store.getState().draft).hands?.rh
  store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
  store.dispatch({ type: 'figures', text: '4-3', until: 2 * TICKS_PER_BEAT })
  expect(written()).toBe('C5/1[fb:4-3%20r%3D2] D5/1 E5/2 | C5/4')
  store.dispatch({ type: 'chooseMark', mark: { kind: 'figures', tick: 0, layer: 'rh' } })
  store.dispatch({ type: 'moveMark', from: 0, to: TICKS_PER_BEAT })
  expect(written()).toBe('C5/1 D5/1[fb:4-3%20r%3D2] E5/2 | C5/4')
  store.dispatch({ type: 'delete' })
  expect(written()).toBe('C5/1 D5/1 E5/2 | C5/4')
})

it('a Nashville number with a comma in it is saved and opened again', () => {
  const store = atRest('C5/2 r/2 | C5/4', '{verse} Am(add4,add9) C')
  store.dispatch({ type: 'nashville' })
  const { draft } = store.getState()
  expect(draft.rests[0]?.marks.nashville).toBe('6m(add4,add9)')
  expect(readDraft(writeDraft(draft)).rests).toEqual(draft.rests)
})
