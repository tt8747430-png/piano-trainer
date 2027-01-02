import { describe, expect, it } from 'vitest'
import { createEditorStore, type EditorAction, type MarkRef } from '@/features/edit-score'
import { readDraft, type NoteLayer } from '@/entities/piece'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { TICKS_PER_BEAT } from '@piano/music'
import { propertiesOf } from './properties'

await allLocalesReady()

const t = i18n.getFixedT('en', 'editor')
const BEAT = TICKS_PER_BEAT

function editing(rh = 'C5/1 D5/1 E5/1 F5/1', lh = 'C3/1 D3/1 E3/1 F3/1') {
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
  const place = (beat: number, layer: NoteLayer = 'rh', extend = false) =>
    store.dispatch({ type: 'place', tick: beat * BEAT, layer, extend })
  const act = (...actions: readonly EditorAction[]) =>
    actions.forEach((action) => store.dispatch(action))
  const choose = (mark: MarkRef) => store.dispatch({ type: 'chooseMark', mark })
  const offered = () => propertiesOf(store.getState(), t, 'en')
  const property = (id: string) => offered().find((each) => each.id === id)
  const ids = () => offered().map((each) => each.id)
  const clear = (id: string) => {
    const shown = property(id)
    if (shown) store.dispatch(shown.clear)
  }
  const pick = (id: string, value: string) => {
    const act = property(id)?.pick?.options.find((each) => each.value === value)?.act
    if (act) store.dispatch(act)
  }
  const marks = (layer: 'rh' | 'lh' = 'rh') =>
    store.getState().draft.hands[layer].map((n) => n.marks)
  return { store, place, act, choose, property, ids, clear, pick, marks }
}

describe('a chosen mark shows only its own properties', () => {
  it.each([
    ['trill', true],
    ['mordent', false],
    ['turn', false],
  ] as const)('a %s has a trill accidental: %s', (ornament, has) => {
    const { place, act, choose, ids } = editing()
    place(0)
    act({ type: 'mark', mark: { kind: 'ornament', ornament } })
    choose({ kind: 'ornament', layer: 'rh', tick: 0, voice: 1 })
    expect(ids().includes('trillAccidental')).toBe(has)
  })

  it('a dynamic on a rest leaves the note before it alone', () => {
    const { place, act, choose, ids, store } = editing('C5/1 r/1 E5/2')
    place(0)
    act({ type: 'mark', mark: { kind: 'dynamic', dynamic: 'f' } })
    place(1)
    act({ type: 'mark', mark: { kind: 'dynamic', dynamic: 'p' } })
    choose({ kind: 'dynamic', layer: 'rh', tick: BEAT })
    expect(store.getState().draft.rests.map((rest) => rest.marks)).toEqual([{ dynamic: 'p' }])
    expect(ids()).toEqual(['hidden', 'answer', 'offset'])
  })

  it('a fermata on a rest leaves the note before it alone', () => {
    const { place, act, choose, ids } = editing('C5/1 r/1 E5/2')
    const fermata = { kind: 'articulation', articulation: 'fermata' } as const
    place(0)
    act({ type: 'mark', mark: fermata })
    place(1)
    act({ type: 'mark', mark: fermata })
    choose({ kind: 'fermata', layer: 'rh', tick: BEAT })
    expect(ids()).toEqual(['hidden', 'answer', 'offset'])
  })

  it('a dynamic and the hairpin that starts with it keep their own', () => {
    const { place, act, choose, ids } = editing()
    place(0)
    act({ type: 'mark', mark: { kind: 'dynamic', dynamic: 'p' } })
    place(2, 'rh', true)
    act({ type: 'line', line: 'cresc' })
    choose({ kind: 'dynamic', layer: 'rh', tick: 0 })
    expect(ids()).toContain('dynamicEditorial')
    expect(ids()).not.toContain('niente')
    choose({ kind: 'hairpin', layer: 'rh', tick: 0, to: 2 * BEAT })
    expect(ids()).toContain('niente')
    expect(ids()).not.toContain('dynamicEditorial')
  })
})

it('a slur whose end was moved says so and can be reset', () => {
  const { place, act, choose, property, clear, store } = editing()
  place(0)
  place(2, 'rh', true)
  act({ type: 'line', line: 'slur' })
  const [slur] = store.getState().draft.spans
  choose({ kind: 'slur', layer: 'rh', tick: 0, ...(slur && { to: slur.to }), curve: 'above' })
  act({ type: 'slurEnd', end: 'end', to: { x: 3, y: 2 } })
  expect(store.getState().draft.spans[0]?.offset).toBeDefined()
  expect(property('offset')?.active).toBe(true)
  clear('offset')
  expect(store.getState().draft.spans[0]?.offset).toBeUndefined()
})

it('beams feathered both ways are shown as mixed and cleared together', () => {
  const { place, property, pick, clear, marks } = editing('C5/0.5 D5/0.5 E5/0.5 F5/0.5 G5/2')
  place(0)
  pick('feather', 'featherAccel')
  place(1)
  pick('feather', 'featherRit')
  place(0)
  place(1, 'rh', true)
  expect(property('feather')).toMatchObject({ active: true, pick: { value: null } })
  clear('feather')
  expect(marks().filter((each) => each?.feather)).toEqual([])
})

it('a bar’s one dynamic is bracketed alone, and another written later is not', () => {
  const { place, act, property, clear, marks } = editing()
  place(0)
  act({ type: 'mark', mark: { kind: 'dynamic', dynamic: 'p' } })
  place(3, 'rh', true)
  act({ type: 'flag', flag: 'dynamicEditorial' })
  expect(marks().map((each) => each?.dynamicEditorial)).toEqual([
    true,
    undefined,
    undefined,
    undefined,
  ])
  place(0)
  expect(property('dynamicEditorial')?.active).toBe(true)
  clear('dynamicEditorial')
  expect(property('dynamicEditorial')?.active).toBe(false)
})

it('a place set in this layout is taken back by Reset, whichever layouts are being changed', () => {
  const { place, act, choose, property, clear } = editing()
  place(0)
  act({ type: 'mark', mark: { kind: 'dynamic', dynamic: 'p' } })
  choose({ kind: 'dynamic', layer: 'rh', tick: 0 })
  act({ type: 'moveScope', scope: 'local' }, { type: 'nudge', by: 2 })
  act({ type: 'moveScope', scope: 'global' })
  expect(property('offset')?.active).toBe(true)
  clear('offset')
  expect(property('offset')?.active).toBe(false)
})

it('a tie between voices is dashed from its own properties', () => {
  const { store, choose, property, clear } = editing()
  store.setState(({ draft }) => ({
    draft: { ...draft, spans: [{ kind: 'tie', layer: 'rh', from: 0, to: BEAT, endVoice: 2 }] },
  }))
  choose({ kind: 'tie', layer: 'rh', tick: 0, to: BEAT })
  expect(property('dashed')).toMatchObject({ group: 'ties', label: 'Dashed tie', active: false })
  expect(property('tieDashed')).toBeUndefined()
  clear('dashed')
  expect(property('dashed')?.active).toBe(true)
  expect(store.getState().draft.spans[0]).toMatchObject({ dashed: true })
})

it('several chosen dynamics of different sizes and places say so, and take one size together', () => {
  const { place, act, choose, property, pick, marks } = editing()
  const dynamic = (beat: number): MarkRef => ({ kind: 'dynamic', layer: 'rh', tick: beat * BEAT })
  for (const beat of [0, 2]) {
    place(beat)
    act({ type: 'mark', mark: { kind: 'dynamic', dynamic: 'p' } })
  }
  choose(dynamic(2))
  act({ type: 'markSize', size: 150 }, { type: 'nudge', by: 2 })
  choose(dynamic(0))
  act({ type: 'chooseMark', mark: dynamic(2), more: true })
  expect(property('markSize')).toMatchObject({ active: true, pick: { value: null } })
  expect(property('offset')).toMatchObject({ active: true, offset: { said: 'Different places' } })
  pick('markSize', '150')
  expect(property('markSize')?.pick?.value).toBe('150')
  expect(marks().map((each) => each?.markSize)).toEqual([150, undefined, 150, undefined])
})
