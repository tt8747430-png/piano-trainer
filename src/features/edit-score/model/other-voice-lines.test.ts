import { describe, expect, it } from 'vitest'
import { readDraft, type Draft } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const BEAT = TICKS_PER_BEAT

const SECOND_VOICE: Pick<Draft, 'spans' | 'rests'> = {
  spans: [
    { kind: 'slur', layer: 'rh', voice: 2, from: 0, to: 2 * BEAT },
    { kind: 'noteLine', look: 'arrow', layer: 'rh', voice: 2, from: BEAT, to: 2 * BEAT },
  ],
  rests: [
    { layer: 'rh', voice: 2, startTick: 3 * BEAT, durationTicks: BEAT, marks: { dynamic: 'p' } },
  ],
}

const MUSIC = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} _ _'],
  hands: { rh: 'C6/4 v2:E5/1@1 v2:F5/1@2 v2:G5/1@3 | D6/4', lh: 'r/4 | r/4' },
} as const

const secondVoice = (...actions: readonly EditorAction[]) => {
  const store = createEditorStore({ ...readDraft(MUSIC), ...SECOND_VOICE }, () => undefined)
  for (const action of actions) store.dispatch(action)
  const { spans, rests, hands } = store.getState().draft
  const own = <T extends { readonly voice?: number }>(all: readonly T[]) =>
    all.filter(({ voice }) => voice === 2)
  return {
    first: hands.rh.filter((n) => n.voice === undefined).map((n) => [n.midi, n.startTick / BEAT]),
    spans: own(spans),
    rests: own(rests),
  }
}

const at = (beat: number): EditorAction => ({ type: 'place', tick: beat * BEAT, layer: 'rh' })

describe("another voice's lines and signs on rests", () => {
  it('stay as a note moves along the grid', () => {
    expect(secondVoice(at(0), { type: 'markStep', direction: 1, ticks: BEAT })).toEqual({
      first: [[84, 1]],
      ...SECOND_VOICE,
    })
  })

  it('stay as notes are pasted over the bar', () => {
    expect(
      secondVoice(at(4), { type: 'clip', edit: 'copy' }, at(0), { type: 'clip', edit: 'paste' }),
    ).toEqual({
      first: [
        [86, 0],
        [86, 4],
      ],
      ...SECOND_VOICE,
    })
  })
})
