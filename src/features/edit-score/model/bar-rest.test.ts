import { describe, expect, it } from 'vitest'
import { barsOf, readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import type { EditorState } from './state'
import { createEditorStore } from './store'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F G'],
  staves: [{ notes: 'C5/1 D5/1 E5/3 F5/1 G5/2 | A5/4' }],
}

const rested = (state: Partial<EditorState>) => {
  const store = createEditorStore(readDraft(MUSIC), () => undefined)
  store.setState({ layer: 'staff0', ...state })
  store.dispatch({ type: 'barRest' })
  const { draft } = store.getState()
  return { bars: barsOf(draft).length, notes: writeDraft(draft).staves?.[0]?.notes }
}

const at = (beat: number) => ({ from: beat * TICKS_PER_BEAT, to: beat * TICKS_PER_BEAT + 1 })

describe('a bar rest put in', () => {
  it.each<[string, Partial<EditorState>, string]>([
    ['the caret’s bar', { caret: 8 * TICKS_PER_BEAT }, 'C5/1 D5/1 E5/3 F5/1 G5/2'],
    [
      'the whole bar of one chosen note, ending a note held into it',
      { selection: { anchor: at(5), head: at(5) } },
      'C5/1 D5/1 E5/2 | r/4 | A5/4',
    ],
    [
      'the same bar while Insert is on, moving nothing',
      { insert: true, selection: { anchor: at(5), head: at(5) } },
      'C5/1 D5/1 E5/2 | r/4 | A5/4',
    ],
    ['every chosen bar', { selection: { anchor: at(5), head: at(8) } }, 'C5/1 D5/1 E5/2'],
  ])('silences %s', (_, state, notes) => {
    expect(rested(state)).toEqual({ bars: 3, notes })
  })

  it('takes no bar away while a chord symbol is chosen', () => {
    expect(rested({ layer: 'chords', selection: { anchor: at(4), head: at(4) } }).bars).toBe(3)
  })
})
