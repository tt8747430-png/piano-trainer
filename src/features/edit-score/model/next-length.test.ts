import { describe, expect, it } from 'vitest'
import { readDraft, type PieceMusic } from '@/entities/piece'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { chosenNotes, shownValue } from './chosen'
import { reduce } from './editor'
import { initialEditor, type EditorAction, type EditorState } from './state'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ notes: 'C5/1 D5/1 E5/1 F5/1' }],
  leadSheet: true,
}

const after = (...actions: EditorAction[]): EditorState =>
  actions.reduce(reduce, {
    ...initialEditor(readDraft(MUSIC)),
    layer: 'staff0',
    caret: 0,
  })

const EIGHTH = { type: 'value', value: 8, retime: false } as const
const lengthAtCaret = (state: EditorState) => chosenNotes(state)[0]?.durationTicks

describe('the length chosen for the next note, with the caret on a note', () => {
  it('is the one shown, and the note keeps its own', () => {
    const state = after(EIGHTH)
    expect(shownValue(state)?.value).toBe(8)
    expect(lengthAtCaret(state)).toBe(TICKS_PER_BEAT)
  })

  it('takes a dot, and the note stays undotted', () => {
    const state = after(EIGHTH, { type: 'dot' })
    expect(shownValue(state)).toMatchObject({ value: 8, dots: 1 })
    expect(lengthAtCaret(state)).toBe(TICKS_PER_BEAT)
  })

  it('stays shown as notes and rests are entered over others', () => {
    expect(shownValue(after(EIGHTH, { type: 'rest' }, { type: 'rest' }))?.value).toBe(8)
  })

  it('gives way to the note’s own length once the caret moves', () => {
    const state = after(EIGHTH, { type: 'place', tick: 2 * TICKS_PER_BEAT, layer: 'staff0' })
    expect(shownValue(state)?.value).toBe(4)
  })

  it('is the one a typed note gets, and it stays while more are typed', () => {
    const eighths = initialEditor(
      readDraft({ ...MUSIC, staves: [{ notes: 'C5/0.5 D5/0.5 E5/1 F5/1 G5/1' }] }),
    )
    const typed = [64, 65, 67].reduce<EditorState>(
      (state, key, index) => reduce(state, { type: 'key', key: midi(key), time: index * 1000 }),
      { ...eighths, layer: 'staff0', caret: 0 },
    )
    expect(typed.draft.staves?.[0]?.notes.slice(0, 3).map((note) => note.durationTicks)).toEqual([
      TICKS_PER_BEAT / 2,
      TICKS_PER_BEAT / 2,
      TICKS_PER_BEAT / 2,
    ])
  })

  it('still changes the note itself on touch', () => {
    const state = after({ ...EIGHTH, retime: true })
    expect(lengthAtCaret(state)).toBe(TICKS_PER_BEAT / 2)
  })
})
