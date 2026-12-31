import { expect, it } from 'vitest'
import { notesOf } from './notes'
import { readDraft, type PieceMusic } from '@/entities/piece'
import { midi } from '@piano/music'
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
const START: EditorState = { ...initialEditor(readDraft(MUSIC)), layer: 'staff0', caret: 0 }
const typed = (key: number, time = 0): EditorAction => ({ type: 'key', key: midi(key), time })
const ACCENT: EditorAction = {
  type: 'mark',
  mark: { kind: 'articulation', articulation: 'accent' },
}
const SHARP: EditorAction = { type: 'accidental', accidental: 1 }
const seen = (...actions: EditorAction[]) =>
  notesOf(actions.reduce(reduce, START).draft, 'staff0').map(
    ({ midi: key, marks }) => `${key}${marks?.articulations?.includes('accent') ? '>' : ''}`,
  )

it('gives an accidental to the note just written over older ones', () => {
  expect(seen(typed(67), SHARP)).toEqual(['68', '74', '76', '77'])
})

it('gives an articulation to the note just written over older ones', () => {
  expect(seen(typed(67), ACCENT)).toEqual(['67>', '74', '76', '77'])
})

it('gives an articulation to the last note once the writing reaches the end', () => {
  expect(seen(...[67, 69, 71, 72].map((key, i) => typed(key, i * 1000)), ACCENT)).toEqual([
    '67',
    '69',
    '71',
    '72>',
  ])
})

it('leaves the older note alone after a rest is written', () => {
  expect(seen({ type: 'rest' }, SHARP, ACCENT)).toEqual(['74', '76', '77'])
})

it('changes the note under the caret when nothing was just written', () => {
  expect(seen(SHARP, ACCENT)).toEqual(['73>', '74', '76', '77'])
})
