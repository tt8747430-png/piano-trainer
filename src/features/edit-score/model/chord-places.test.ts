import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { barsOf, readDraft, writeDraft } from '@/entities/piece'
import { placesIn } from './caret-moves'
import { createEditorStore } from './store'

const F = { root: { letter: 'F', accidental: 0 }, quality: 'maj' } as const

const opened = () => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C'],
    hands: { rh: 'C5/4 | C5/1 D5/0.5 E5/0.5 F5/2', lh: '- | -' },
  })
  const sections = draft.sections.map((section) => ({
    ...section,
    systems: section.systems.map((system) =>
      system.map((bar, index) => (index === 1 ? { ...bar, chords: [] } : bar)),
    ),
  }))
  return createEditorStore({ ...draft, sections }, () => undefined)
}

const SECOND_BAR = 4 * TICKS_PER_BEAT

it('offers every beat of a bar without chords to a chord symbol', () => {
  const store = opened()
  expect(placesIn(store.getState(), 'chords').filter((tick) => tick >= SECOND_BAR)).toEqual(
    [0, 1, 2, 3].map((beat) => SECOND_BAR + beat * TICKS_PER_BEAT),
  )
})

it.each([
  ['on the third beat', 2 * TICKS_PER_BEAT],
  ['off the beat', 1.5 * TICKS_PER_BEAT],
])('writes a chord symbol over the chosen note %s', (_where, at) => {
  const store = opened()
  store.dispatch({ type: 'place', tick: SECOND_BAR + at, layer: 'rh' })
  store.dispatch({ type: 'layer', layer: 'chords' })
  store.dispatch({ type: 'chord', chord: F })
  const [, second] = barsOf(store.getState().draft)
  expect(second?.bar.chords.map((chord) => chord.at)).toEqual([at])
})

const G = { root: { letter: 'G', accidental: 0 }, quality: 'maj' } as const

const inSecondBar = (store: ReturnType<typeof opened>) =>
  barsOf(store.getState().draft)[1]?.bar.chords.map((chord) => chord.at)

it('keeps a chord symbol where it stands when the one before it is deleted', () => {
  const store = opened()
  for (const [at, chord] of [
    [0, F],
    [2 * TICKS_PER_BEAT, G],
  ] as const) {
    store.dispatch({ type: 'place', tick: SECOND_BAR + at, layer: 'chords' })
    store.dispatch({ type: 'chord', chord })
  }
  store.dispatch({ type: 'place', tick: SECOND_BAR, layer: 'chords' })
  store.dispatch({ type: 'delete' })
  expect(inSecondBar(store)).toEqual([2 * TICKS_PER_BEAT])
})

it('saves and opens a bar whose first chord symbol comes later', () => {
  const store = opened()
  store.dispatch({ type: 'place', tick: SECOND_BAR + 2 * TICKS_PER_BEAT, layer: 'chords' })
  store.dispatch({ type: 'chord', chord: F })
  const saved = writeDraft(store.getState().draft)
  expect(saved.lines).toEqual(['{verse} C _@2-F@2'])
  const reopened = createEditorStore(readDraft(saved), () => undefined)
  expect(inSecondBar(reopened)).toEqual([2 * TICKS_PER_BEAT])
})
