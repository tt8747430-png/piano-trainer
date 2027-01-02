import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft, type Draft } from '@/entities/piece'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const BEAT = TICKS_PER_BEAT
const DRAFT: Draft = {
  ...readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C'],
    hands: { rh: 'C5/1 D5/1 E5/1 F5/1 | G5/4', lh: 'C3/1 D3/1 E3/2 | C3/4' },
  }),
  spans: [
    { kind: 'slur', layer: 'rh', from: 0, to: 2 * BEAT },
    { kind: 'hairpin', form: 'cresc', layer: 'rh', from: 0, to: 3 * BEAT },
  ],
  pedal: [
    { tick: 0, kind: 'down' },
    { tick: 4 * BEAT, kind: 'up' },
  ],
}

function after(layer: 'rh' | 'lh', from: number, to: number, ...actions: readonly EditorAction[]) {
  const store = createEditorStore(DRAFT, () => undefined)
  store.dispatch({ type: 'place', tick: from * BEAT, layer })
  if (to > from) store.dispatch({ type: 'place', tick: to * BEAT, layer, extend: true })
  for (const action of actions) store.dispatch(action)
  return store.getState().draft
}
const lines = (draft: Draft) =>
  draft.spans.map(({ kind, from, to }) => `${kind} ${from / BEAT}-${to / BEAT}`)

const remove: EditorAction = { type: 'delete' }
const cut: EditorAction = { type: 'clip', edit: 'cut' }
const HAIRPIN = 'hairpin 0-3'

describe('a slur stays on notes, as in Dorico', () => {
  it.each<[string, number, number, string[]]>([
    ['moves to the next note when its first is deleted', 0, 0, ['slur 1-2', HAIRPIN]],
    ['moves to the note before when its last is deleted', 2, 2, ['slur 0-1', HAIRPIN]],
    ['stays when a note in the middle is deleted', 1, 1, ['slur 0-2', HAIRPIN]],
    ['goes when one note is left under it', 0, 1, [HAIRPIN]],
  ])('%s', (_how, from, to, expected) => {
    expect(lines(after('rh', from, to, remove)).sort()).toEqual([...expected].sort())
  })

  it('leaves the slur of another voice alone', () => {
    const draft = after(
      'rh',
      3,
      3,
      { type: 'changeVoice', to: 2 },
      { type: 'voiceStep', direction: 1 },
      remove,
    )
    expect(lines(draft)).toContain('slur 0-2')
  })
})

describe('a cut takes what it copies', () => {
  it('takes the slur and hairpin, and pasting brings back one of each', () => {
    expect(lines(after('rh', 0, 3, cut))).toEqual([])
    const back = after('rh', 0, 3, cut, { type: 'clip', edit: 'paste' })
    expect(lines(back).sort()).toEqual([HAIRPIN, 'slur 0-2'])
  })

  it('takes a pedal that lies inside it, and leaves one held past it', () => {
    expect(after('lh', 0, 2, cut).pedal).toEqual([])
    expect(after('lh', 0, 1, cut).pedal).toEqual(DRAFT.pedal)
  })
})

describe('a slur never ends where no note stands', () => {
  const slurred = (
    slur: Draft['spans'][number],
    actions: readonly EditorAction[],
    from = DRAFT,
  ) => {
    const store = createEditorStore({ ...from, spans: [slur] }, () => undefined)
    for (const action of actions) store.dispatch(action)
    return lines(store.getState().draft)
  }
  const at = (beat: number): EditorAction => ({ type: 'place', tick: beat * BEAT, layer: 'rh' })
  const graced = { kind: 'slur', layer: 'rh', from: 0, to: 2 * BEAT, grace: 0 } as const
  const withGrace = createEditorStore(DRAFT, () => undefined)
  withGrace.dispatch(at(0))
  withGrace.dispatch({ type: 'grace' })
  const grace = withGrace.getState().draft

  it('moves the end of a slur from a grace note to the note before', () => {
    expect(slurred(graced, [at(2), remove], grace)).toEqual(['slur 0-1'])
  })

  it('goes with its grace note when the note is deleted', () => {
    expect(slurred(graced, [at(0), remove], grace)).toEqual([])
  })

  it('stays on its grace note when the note under it takes a slur of its own', () => {
    expect(slurred(graced, [at(0), { type: 'line', line: 'slur' }], grace)).toEqual([
      'slur 0-3',
      'slur 0-2',
    ])
  })

  it('moves to a neighbour when it ended on a note of another voice', () => {
    const voiced = DRAFT.hands.rh.map((n) =>
      n.startTick < 2 * BEAT ? { ...n, voice: 2 as const } : n,
    )
    const two = { ...DRAFT, hands: { ...DRAFT.hands, rh: voiced } }
    const slur = { kind: 'slur', layer: 'rh', from: 0, to: 2 * BEAT, voice: 2 } as const
    expect(slurred(slur, [at(2), remove], two)).toEqual(['slur 0-1'])
  })

  it('starts on the next note when its time is taken out and a rest follows', () => {
    const slur = { kind: 'slur', layer: 'rh', from: 0, to: 3 * BEAT } as const
    expect(slurred(slur, [at(1), remove, at(0), { type: 'removeTime' }])).toEqual(['slur 1-2'])
  })
})

it('the slurs of an ossia leave with it', () => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C'],
    hands: { rh: 'C5/4 | C5/4', lh: 'C3/4 | C3/4' },
    ossia: { rh: 'E5/2 F5/2 | E5/2 F5/2' },
    ossiaSpans: {
      rh: [
        { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '2' } },
        { kind: 'slur', from: { bar: 2, beat: '0' }, to: { bar: 2, beat: '2' } },
      ],
    },
  })
  const store = createEditorStore(draft, () => undefined)
  store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
  store.dispatch({ type: 'ossia', edit: 'remove' })
  expect(store.getState().draft.spans).toEqual(draft.spans.slice(1))
})

describe('a slur of an ossia ends on a note of the ossia', () => {
  const song = (slurOf: 'hands' | 'ossia') => {
    const slur = (toBar: number, beat: string) => ({
      rh: [{ kind: 'slur' as const, from: { bar: 1, beat: '0' }, to: { bar: toBar, beat } }],
    })
    return readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C C C'],
      hands: { rh: 'C5/1 D5/1 E5/2 | C5/4 | r/4', lh: 'C3/4 | C3/4 | C3/4' },
      ...(slurOf === 'hands'
        ? { handSpans: slur(2, '0') }
        : { ossia: { rh: 'E5/2 F5/2 | E5/4 | -' }, ossiaSpans: slur(2, '0') }),
    })
  }
  const ossiaLines = (draft: Draft, ...actions: readonly EditorAction[]) => {
    const store = createEditorStore(draft, () => undefined)
    for (const action of actions) store.dispatch(action)
    return lines({
      ...store.getState().draft,
      spans: store.getState().draft.spans.filter((span) => span.ossia),
    })
  }
  const at = (beat: number, extend = false): EditorAction => ({
    type: 'place',
    tick: beat * BEAT,
    layer: 'rh',
    ...(extend ? { extend } : {}),
  })

  it('when it is pasted without the note it went to', () => {
    expect(
      ossiaLines(song('hands'), at(0), at(2, true), { type: 'clip', edit: 'copy' }, at(8), {
        type: 'clip',
        edit: 'pasteOssia',
      }),
    ).toEqual(['slur 8-10'])
  })

  it('when the bar it went to loses its ossia', () => {
    expect(ossiaLines(song('ossia'), at(4), { type: 'ossia', edit: 'remove' })).toEqual([
      'slur 0-2',
    ])
  })
})
