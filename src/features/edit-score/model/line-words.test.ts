import { barTicks } from '@piano/music'
import { expect, it } from 'vitest'
import { readDraft, writeDraft } from '@/entities/piece'
import { chosenLine } from './line-words'
import { reduce } from './editor'
import { initialEditor, type EditorAction, type EditorState } from './state'

const BAR = barTicks('4/4')
const opened = (rh: string): EditorState => ({
  ...initialEditor(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C C'],
      hands: { rh, lh: 'C3/4 | C3/4' },
    }),
    true,
  ),
  layer: 'rh',
})
const LINED = 'C5/1[ln-] D5/1[ln-] E5/1[ln-] F5/1 | G5/4'
const LINE = { layer: 'rh', tick: 0, kind: 'bracket' } as const
const after = (state: EditorState, ...actions: readonly EditorAction[]) =>
  actions.reduce(reduce, state)
const written = (state: EditorState) => writeDraft(state.draft).hands?.rh

it('writes the words of a chosen line on its first note, and takes them off', () => {
  const worded = after({ ...opened(LINED), mark: LINE }, { type: 'lineWords', words: 'poco rit.' })
  expect(written(worded)).toContain('C5/1[ln-,lnw:poco%20rit.]')
  expect(written(after(worded, { type: 'lineWords', words: '' }))).toBe(written(opened(LINED)))
})

it('finds the line from a note inside it', () => {
  const state = after(opened(LINED), { type: 'place', tick: BAR / 2, layer: 'rh' })
  expect(chosenLine(state)).toEqual({ layer: 'rh', tick: 0 })
  expect(chosenLine(after(state, { type: 'place', tick: BAR, layer: 'rh' }))).toBeNull()
})

it('keeps the words when the line changes its look or its start', () => {
  const state = opened('C5/1[ln-,lnw:sim.,lnw-end] D5/1[ln-] E5/1[ln-] F5/1 | G5/4')
  const chosen = after(
    state,
    { type: 'place', tick: 0, layer: 'rh' },
    { type: 'place', tick: (BAR * 3) / 4, layer: 'rh', extend: true },
    { type: 'line', line: 'line' },
  )
  expect(written(chosen)).toMatch(/C5\/1\[ln,lnw:sim\.,lnw-end\]/)
  const drawn = after(
    { ...state, mark: LINE },
    { type: 'stretchMark', from: 0, end: 'start', to: BAR / 4 },
  )
  expect(written(drawn)).toMatch(/^C5\/1 D5\/1\[ln-,lnw:sim\.,lnw-end\]/)
})
