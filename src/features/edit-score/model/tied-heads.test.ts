import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft, writeDraft } from '@/entities/piece'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const written = (beat: number, action: EditorAction) => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C C'],
      hands: { rh: 'C5/1.5 D5/1.5 E5/1 | C5/4', lh: 'C3/4 | C3/4' },
    }),
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: beat * TICKS_PER_BEAT, layer: 'rh' })
  store.dispatch(action)
  return writeDraft(store.getState().draft).hands?.rh
}

it.each<[string, EditorAction]>([
  ['an articulation', { type: 'mark', mark: { kind: 'articulation', articulation: 'staccato' } }],
  ['a step up', { type: 'step', steps: 1 }],
  ['an octave down', { type: 'shift', semitones: -12 }],
])('takes the whole tied note from either of its heads: %s', (_, action) => {
  const fromFirst = written(1.5, action)
  expect(fromFirst).not.toBe('C5/1.5 D5/1.5 E5/1 | C5/4')
  expect(written(2, action)).toBe(fromFirst)
})
