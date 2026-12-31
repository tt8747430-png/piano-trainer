import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT, type NoteLineLook } from '@piano/music'
import { readDraft, writeDraft, type NoteLayer, type PieceMusic } from '@/entities/piece'
import { reduce } from './editor'
import { initialEditor, type EditorState } from './state'

const HANDS: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh: 'E5/1 F5/1 C5+G5/1 A5/1', lh: 'C3/1 D3/1 E3+C4/1 F3/1' },
}

const at = (beat: number) => ({ from: beat * TICKS_PER_BEAT, to: beat * TICKS_PER_BEAT + 1 })

const chosen = (
  layer: NoteLayer,
  from: number,
  to: number,
  staffHead?: NoteLayer,
): EditorState => ({
  ...initialEditor(readDraft(HANDS), true),
  layer,
  caret: from * TICKS_PER_BEAT,
  selection: { anchor: at(from), head: at(to), ...(staffHead ? { staffHead } : {}) },
})

const drawn = (state: EditorState, look: Exclude<NoteLineLook, 'solid'> | null = null) =>
  reduce(state, { type: 'line', line: look ? `noteLine-${look}` : 'noteLine' })

const lines = ({ draft }: EditorState) =>
  draft.spans.map(({ from, to, ...line }) => ({
    ...line,
    from: from / TICKS_PER_BEAT,
    to: to / TICKS_PER_BEAT,
  }))

describe('lines from note to note', () => {
  it('joins the first and last chosen notes, and a second press takes the line away', () => {
    const line = drawn(chosen('rh', 0, 2))
    expect(lines(line)).toEqual([{ kind: 'noteLine', look: 'solid', layer: 'rh', from: 0, to: 2 }])
    expect(lines(drawn(line))).toEqual([])
  })

  it('goes from one chosen note to the next', () => {
    expect(lines(drawn(chosen('rh', 1, 1)))).toMatchObject([{ from: 1, to: 2 }])
  })

  it('crosses from one hand to the other, and is saved', () => {
    const line = drawn(chosen('lh', 0, 2, 'rh'), 'arrow')
    const wanted = [
      { kind: 'noteLine', look: 'arrow', layer: 'lh', from: 0, to: 2, endsOn: 'above' },
    ]
    expect(lines(line)).toEqual(wanted)
    expect(readDraft(writeDraft(line.draft)).spans).toEqual(line.draft.spans)
  })

  it('changes its look instead of a second line', () => {
    expect(lines(drawn(drawn(chosen('rh', 0, 2)), 'wavy'))).toMatchObject([{ look: 'wavy' }])
  })

  it('goes when a note at its end is deleted, and stays when one between is', () => {
    const line = drawn(chosen('rh', 0, 2))
    const without = (beat: number) =>
      reduce({ ...line, selection: { anchor: at(beat), head: at(beat) } }, { type: 'delete' })
    expect(lines(without(1))).toHaveLength(1)
    expect(lines(without(2))).toEqual([])
  })
})
