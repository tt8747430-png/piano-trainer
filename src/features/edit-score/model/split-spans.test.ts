import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT, voiceOf } from '@piano/music'
import { readDraft, type Draft, type DraftSpan } from '@/entities/piece'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const BEAT = TICKS_PER_BEAT
const staves = (notes: readonly string[], spans: readonly DraftSpan[]): Draft => ({
  ...readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    leadSheet: true,
    staves: notes.map((each) => ({ notes: each })),
  }),
  spans: [...spans],
})
const slur = (layer: 'staff0' | 'staff1', voice?: 2): DraftSpan => ({
  kind: 'slur',
  layer,
  from: 0,
  to: 3 * BEAT,
  ...(voice ? { voice } : {}),
})

const after = (draft: Draft, action: EditorAction) => {
  const store = createEditorStore(draft, () => undefined)
  store.dispatch({ type: 'place', tick: 0, layer: 'staff0' })
  store.dispatch({ type: 'place', tick: 3 * BEAT, layer: 'staff0', extend: true })
  store.dispatch(action)
  return store
    .getState()
    .draft.spans.map(
      (span) =>
        `${span.kind} ${span.layer} v${voiceOf(span)} ${span.from / BEAT}-${span.to / BEAT}`,
    )
    .sort()
}

const CHORDS = 'C4+E4/1 D4+F4/1 E4+G4/1 F4+A4/1'
const LINE = 'C5/1 D5/1 E5/1 F5/1'
const LOW = 'E4/2 D4/2'
const EXPLODE: EditorAction = { type: 'explode' }
const IMPLODE: EditorAction = { type: 'implode' }

describe('slurs as notes are exploded over staves', () => {
  it('stand over each line of the chords', () => {
    expect(after(staves([CHORDS, 'r/4'], [slur('staff0')]), EXPLODE)).toEqual([
      'slur staff0 v1 0-3',
      'slur staff1 v1 0-3',
    ])
  })

  it('go with their own voice', () => {
    const voices = `${LINE} v2:C4/1@1 v2:B3/1@2 v2:C4/1@3 v2:A3/1@4`
    expect(after(staves([voices, 'r/4'], [slur('staff0', 2)]), EXPLODE)).toEqual([
      'slur staff1 v1 0-3',
    ])
  })

  it('take the place of those on the staff they are written over', () => {
    const old: DraftSpan = { kind: 'slur', layer: 'staff1', from: 0, to: 2 * BEAT }
    expect(after(staves([CHORDS, LOW], [slur('staff0'), old]), EXPLODE)).toEqual([
      'slur staff0 v1 0-3',
      'slur staff1 v1 0-3',
    ])
  })
})

describe('slurs as staves are imploded onto one', () => {
  it('are written once where the lines join in chords', () => {
    const both = staves([LINE, 'E4/1 F4/1 G4/1 A4/1'], [slur('staff0'), slur('staff1')])
    expect(after(both, IMPLODE)).toEqual(['slur staff0 v1 0-3', 'slur staff1 v1 0-3'])
  })

  it('come along in the voice their notes take', () => {
    const low: DraftSpan = { kind: 'slur', layer: 'staff1', from: 0, to: 2 * BEAT }
    expect(after(staves([LINE, LOW], [low]), IMPLODE)).toEqual([
      'slur staff0 v2 0-2',
      'slur staff1 v1 0-2',
    ])
  })
})
