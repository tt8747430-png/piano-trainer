import { describe, expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { readDraft, type NoteLayer } from '@/entities/piece'
import { reduce } from './editor'
import { notesOf } from './notes'
import { initialEditor, type EditorAction, type EditorState } from './state'

const choir = (rh = 'r/4 | r/4', lh = 'r/4 | r/4') =>
  readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C F'],
    staves: [
      { name: 'Soprano', clef: 'treble', notes: 'r/4 | r/4' },
      { name: 'Bass', clef: 'bass', notes: 'r/4 | r/4' },
    ],
    hands: { rh, lh },
  })

const writing = (layer: NoteLayer, more: Partial<EditorState> = {}): EditorState => ({
  ...initialEditor(choir()),
  caretShown: true,
  layer,
  value: { value: 4, dots: 0 },
  ...more,
})

const down: EditorAction = { type: 'reachCaret', direction: -1 }
const up: EditorAction = { type: 'reachCaret', direction: 1 }
const key = (pitch: number, time = 0): EditorAction => ({ type: 'key', key: midi(pitch), time })
const chord = (pitches: readonly number[], from = 0) => pitches.map((p, i) => key(p, from + i))

const run = (state: EditorState, actions: readonly EditorAction[]) => actions.reduce(reduce, state)

const written = ({ draft }: EditorState) =>
  Object.fromEntries(
    (['staff0', 'staff1', 'rh', 'lh'] as const).flatMap((layer) => {
      const notes = notesOf(draft, layer).map((n) => `${n.midi}@${n.startTick / TICKS_PER_BEAT}`)
      return notes.length > 0 ? [[layer, notes.join(' ')]] : []
    }),
  )

describe('a caret over several staves', () => {
  it.each<[string, NoteLayer, EditorAction[], object]>([
    [
      'writes one note on every staff',
      'staff0',
      [down, key(60)],
      { staff0: '60@0', staff1: '60@0' },
    ],
    [
      'shares a chord out from the top staff down',
      'staff0',
      [down, ...chord([48, 72])],
      { staff0: '72@0', staff1: '48@0' },
    ],
    [
      'gives the two piano staves their notes by pitch',
      'rh',
      [down, ...chord([48, 64, 67])],
      { rh: '64@0 67@0', lh: '48@0' },
    ],
    [
      'counts the piano as one of the staves',
      'staff1',
      [down, down, ...chord([48, 60, 67, 72])],
      { staff1: '67@0 72@0', rh: '60@0', lh: '48@0' },
    ],
    ['draws back when it returns', 'staff0', [down, up, key(60)], { staff0: '60@0' }],
    [
      'goes on together to the next beat',
      'staff0',
      [down, key(60), key(62, 900)],
      { staff0: '60@0 62@1', staff1: '60@0 62@1' },
    ],
    [
      'leaves the other staves once the caret moves to a staff',
      'staff0',
      [down, { type: 'staff', direction: -1 }, { type: 'staff', direction: 1 }, key(60)],
      { staff0: '60@0' },
    ],
  ])('%s', (_what, layer, actions, expected) => {
    expect(written(run(writing(layer), actions))).toEqual(expected)
  })

  it('takes a whole chord back with one Undo', () => {
    const played = run(writing('staff0'), [down, ...chord([48, 72])])
    expect(written(reduce(played, { type: 'undo' }))).toEqual({})
  })

  it('makes room once for all when Insert reaches every staff', () => {
    const start = run(writing('staff0'), [down, key(60)])
    const inserting = {
      ...start,
      caret: 0,
      struck: null,
      insert: true,
      insertScope: 'global' as const,
    }
    expect(written(reduce(inserting, key(62, 900)))).toEqual({
      staff0: '62@0 60@1',
      staff1: '62@0 60@1',
    })
  })

  it('writes rests and typed dynamics on every staff', () => {
    const start = run(writing('staff0'), [down, key(60), key(62, 900)])
    const loud = reduce(
      { ...start, caret: 0 },
      { type: 'dynamics', typed: { levels: [{ dynamic: 'f' }], graduals: [] } },
    )
    expect(
      (['staff0', 'staff1'] as const).map((layer) => notesOf(loud.draft, layer)[0]?.marks?.dynamic),
    ).toEqual(['f', 'f'])
    expect(written(reduce({ ...start, caret: 0 }, { type: 'rest' }))).toEqual({
      staff0: '62@1',
      staff1: '62@1',
    })
  })
})
