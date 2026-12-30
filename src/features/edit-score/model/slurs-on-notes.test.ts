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
