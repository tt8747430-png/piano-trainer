import { describe, expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import type { PlacedNote } from '@piano/music/arrangement'
import { barsOf, readDraft, writeDraft, type Draft } from '@/entities/piece'
import { commandState } from './commands'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const EIGHTH = TICKS_PER_BEAT / 3
const STEP = EIGHTH / 5
const ratio = { num: 5, numbase: 4, unit: 32 } as const

const five = Array.from({ length: 5 }, (_, i): PlacedNote => ({
  midi: midi(72 + i),
  spelled: { letter: 'C', accidental: 0 },
  startTick: i * STEP,
  durationTicks: STEP,
  ...(i === 0 ? { marks: { ratio } } : {}),
}))

const QUINTUPLET: Draft = {
  ...readDraft({
    key: 'C',
    meter: '6/8',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} _'],
    hands: { rh: 'r/2', lh: 'r/2' },
  }),
  hands: { rh: five, lh: [] },
}

const edited = (...actions: readonly EditorAction[]) => {
  const store = createEditorStore(QUINTUPLET, () => undefined)
  for (const action of actions) store.dispatch(action)
  return store.getState().draft
}
const at = (nth: number, extend?: true): EditorAction => ({
  type: 'place',
  tick: nth * STEP,
  layer: 'rh',
  ...(extend ? { extend } : {}),
})
const DELETE: EditorAction = { type: 'delete', back: false }
const START = { layer: 'rh', startTick: 0, durationTicks: STEP, marks: { ratio } }

describe('a tuplet of its own ratio', () => {
  it('keeps the ratio on the rest when its first note is deleted, and saves it', () => {
    const next = edited(at(0), DELETE)
    expect(next.hands.rh).toHaveLength(4)
    expect(next.rests).toEqual([START])
    expect(readDraft(writeDraft(next)).rests).toEqual([START])
  })

  it('keeps it as more notes are deleted, each rest at the start of what is left', () => {
    const next = edited(at(0), DELETE, at(1), DELETE)
    expect(next.rests).toEqual([{ ...START, durationTicks: STEP }])
  })

  it('is gone with its last note', () => {
    const alone = [0, 1, 2, 3, 4].flatMap((nth) => [at(nth), DELETE])
    expect(edited(...alone).rests).toEqual([])
  })

  it('stays beside a dynamic when the note is made a rest', () => {
    const next = edited(
      at(0),
      { type: 'mark', mark: { kind: 'dynamic', dynamic: 'p' } },
      { type: 'rest' },
    )
    expect(next.rests.map(({ startTick, marks }) => [startTick, marks])).toEqual([
      [0, { dynamic: 'p', ratio }],
    ])
  })

  it('is undone in one step', () => {
    expect(edited(at(0), DELETE, { type: 'undo' }).hands.rh).toEqual(five)
  })
})

describe('Remove time in a tuplet', () => {
  const offered = (...actions: readonly EditorAction[]) => {
    const store = createEditorStore(QUINTUPLET, () => undefined)
    for (const action of actions) store.dispatch(action)
    const { enabled } = commandState('score/remove-time', store.getState(), {
      recording: false,
      lasso: false,
    })
    store.dispatch({ type: 'removeTime' })
    return { enabled, length: barsOf(store.getState().draft)[0]?.bar.ticks }
  }

  it('is refused for a part of it, whose length no bar can lose', () => {
    expect(offered(at(0))).toEqual({ enabled: false, length: 2 * TICKS_PER_BEAT })
  })

  it('takes out the whole of it', () => {
    expect(offered(at(0), at(4, true))).toEqual({
      enabled: true,
      length: 2 * TICKS_PER_BEAT - EIGHTH,
    })
  })
})
