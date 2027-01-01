import { expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const beat = (n: number) => n * TICKS_PER_BEAT

const after = (music: Partial<PieceMusic>, actions: readonly EditorAction[]) => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C F'],
      hands: { rh: 'C5/4 | D5/4', lh: 'r/4 | r/4' },
      ...music,
    }),
    () => undefined,
  )
  for (const action of actions) store.dispatch(action)
  return writeDraft(store.getState().draft)
}

const at = (tick: number, layer: 'rh' | 'lh' = 'rh'): EditorAction => ({
  type: 'place',
  tick: beat(tick),
  layer,
})
const over = (from: number, to: number, layer: 'rh' | 'lh' = 'rh'): EditorAction[] => [
  at(from, layer),
  { type: 'place', tick: beat(to) - 1, layer, extend: true },
]
const clip = (edit: 'copy' | 'paste' | 'pasteVoice2' | 'pasteOssia'): EditorAction => ({
  type: 'clip',
  edit,
})
const key = (note: number): EditorAction => ({ type: 'key', key: midi(note), time: 0 })
const RIGHT: EditorAction = { type: 'markStep', direction: 1, ticks: beat(1) }

const ALTERED = 'D#5/1 B#4/1 Cb5/1 Ebb5/1'

it.each<[string, readonly EditorAction[], string]>([
  ['repeated', [...over(0, 4), { type: 'repeat' }], `${ALTERED} | ${ALTERED}`],
  ['pasted', [...over(0, 4), clip('copy'), at(4), clip('paste')], `${ALTERED} | ${ALTERED}`],
  [
    'pasted into voice 2',
    [at(0), clip('copy'), at(4), clip('pasteVoice2')],
    `${ALTERED} | r/4 v2:D#5/1@1`,
  ],
  [
    'an octave down',
    [...over(0, 4), { type: 'shift', semitones: -12 }],
    'D#4/1 B#3/1 Cb4/1 Ebb4/1 | r/4',
  ],
])('notes keep the spelling they were written with: %s', (_what, actions, expected) => {
  expect(after({ hands: { rh: `${ALTERED} | r/4`, lh: 'r/4 | r/4' } }, actions).hands?.rh).toBe(
    expected,
  )
})

it('keeps the spelling of a note pasted as an ossia', () => {
  const next = after({ hands: { rh: `${ALTERED} | r/4`, lh: 'r/4 | r/4' } }, [
    at(0),
    clip('copy'),
    at(4),
    clip('pasteOssia'),
  ])
  expect(next.ossia?.rh).toContain('D#5/1')
})

it.each([{ kind: 'slur' }, { kind: 'hairpin', form: 'cresc' }] as const)(
  'moves the $kind with its notes and leaves none behind',
  (drawn) => {
    const sign = { ...drawn, from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '2' } }
    const next = after(
      { hands: { rh: 'C5/1 D5/1 E5/1 | r/4', lh: 'r/4 | r/4' }, handSpans: { rh: [sign] } },
      [...over(0, 3), RIGHT, RIGHT],
    )
    expect(next.hands?.rh).toBe('r/2 C5/1 D5/1 | E5/1')
    expect(next.handSpans?.rh).toEqual([
      { ...sign, from: { bar: 1, beat: '2' }, to: { bar: 2, beat: '0' } },
    ])
  },
)

it('moves the pedal with the notes of the left hand', () => {
  const next = after({ hands: { rh: 'r/4 | r/4', lh: 'C3/2 | r/4' }, pedal: 'down@0 up@2' }, [
    ...over(0, 2, 'lh'),
    RIGHT,
  ])
  expect(next.pedal).toBe('down@1 up@3')
})

it.each<[string, string, readonly EditorAction[], string]>([
  [
    'a longer note',
    'C5/1 D5/1[f] E5/2 | r/4',
    [at(0), { type: 'value', value: 2 }, key(76)],
    'E5/2 E5/2 r/1@2[f] | r/4',
  ],
  [
    'a note made longer',
    'C5/1 D5/1[f] E5/2 | r/4',
    [at(0), { type: 'lengthen', steps: 2 }],
    'C5/2 E5/2 r/1@2[f] | r/4',
  ],
  [
    'a tuplet',
    'C5/1 D5/1[f] E5/2 | r/4',
    [at(0), { type: 'tuplet', num: 3 }],
    'C5/2:3 r/1:3 r/1[f] E5/2 | r/4',
  ],
  [
    'a pasted note at its beat',
    'C5/1 r/3 | G5/1[f] A5/3',
    [at(0), clip('copy'), at(4), clip('paste')],
    'C5/1 | C5/1[f] A5/3',
  ],
  [
    'a pasted note with its own',
    'C5/1[p] r/3 | G5/1[f] A5/3',
    [at(0), clip('copy'), at(4), clip('paste')],
    'C5/1[p] | C5/1[p] A5/3',
  ],
])('a dynamic stays on its beat under %s', (_what, rh, actions, expected) => {
  expect(after({ hands: { rh, lh: 'r/4 | r/4' } }, actions).hands?.rh).toBe(expected)
})

it('leaves the dynamic on a rest of voice 1 when voice 2 is written there', () => {
  const next = after({ hands: { rh: 'r/1[f] D5/1 E5/2 | r/4', lh: 'r/4 | r/4' } }, [
    at(0),
    { type: 'voice' },
    key(60),
  ])
  expect(next.hands?.rh).toBe('r/1[f] D5/1 E5/2 v2:C4/1@1 | r/4')
})

it.each<[string, readonly EditorAction[], 'rh' | 'lh', string]>([
  ['hands are exchanged', [{ type: 'swapHands' }], 'lh', 'above'],
  ['it is pasted into the other hand', [clip('copy'), at(4, 'lh'), clip('paste')], 'lh', 'above'],
  ['it is moved to the staff it stands on', [{ type: 'moveToStaff', by: 1 }], 'lh', 'none'],
])('a crossed note still stands on a staff of the piano when %s', (_what, actions, hand, side) => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C F'],
      hands: { rh: 'C5/1 | r/4', lh: 'r/4 | r/4' },
    }),
    () => undefined,
  )
  for (const action of [at(0), { type: 'cross', to: 'below' } as const, ...actions])
    store.dispatch(action)
  const { draft } = store.getState()
  expect(draft.hands[hand].map((n) => n.cross ?? 'none')).toEqual([side])
  expect(readDraft(writeDraft(draft)).hands[hand].map((n) => n.cross ?? 'none')).toEqual([side])
})

it.each<[string, string, readonly EditorAction[], string]>([
  [
    'time taken out',
    'C5/1 D5/1 r/1[p] E5/1 | r/4',
    [...over(2, 3), { type: 'removeTime' }],
    'C5/1 D5/1 E5/1[p] | r/4',
  ],
  [
    'notes turned around',
    'C5/2 r/1[p] D5/1 | r/4',
    [...over(0, 4), { type: 'retrograde' }],
    'D5/1 r/1 C5/2[p] | r/4',
  ],
])('gives a rest’s dynamic to the note that lands on it: %s', (_how, rh, actions, now) => {
  expect(after({ hands: { rh, lh: 'r/4 | r/4' } }, actions).hands?.rh).toBe(now)
})

it.each([
  ['the next note', 2, [{ startTick: 0, durationTicks: beat(1) }]],
  ['the barline', 3, [{ startTick: 0, durationTicks: beat(1) }]],
])('ends a rest with a dynamic at %s once time is taken out of it', (_where, to, kept) => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C F'],
      hands: { rh: 'r/2[mp] F4/2 | r/4', lh: 'r/4 | r/4' },
    }),
    () => undefined,
  )
  for (const action of over(1, to)) store.dispatch(action)
  store.dispatch({ type: 'removeTime' })
  expect(store.getState().draft.rests).toMatchObject(kept)
})
