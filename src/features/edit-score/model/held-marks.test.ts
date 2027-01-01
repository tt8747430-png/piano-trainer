import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type Draft, type PieceMusic } from '@/entities/piece'
import { midi, TICKS_PER_BEAT, type NoteMarks } from '@piano/music'
import {
  copyMark,
  isMarkIn,
  markSetToggled,
  marksAt,
  markStep,
  moveMark,
  unmark,
} from './mark-edits'
import { markNotes, setFigures, setText, type MarkChoice } from './marks'
import { markPlaced } from './mark-place'
import { notesOf, withNotes, writeNotes } from './notes'
import { createEditorStore } from './store'

const music = (notes: string): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  staves: [{ notes }],
  leadSheet: true,
})
const draftOf = (notes: string) => readDraft(music(notes))
const written = (draft: Draft) => writeDraft(draft).staves?.[0]?.notes
const beat = (n: number) => (n - 1) * TICKS_PER_BEAT
const PIANO: MarkChoice = { kind: 'dynamic', dynamic: 'p' }

describe('a mark on a beat inside a held note', () => {
  it.each([
    'C5/4 r/2@3[p] | E5/4',
    'C5/4 r/3@2[p] r/1@4[f] | E5/4',
    'C5/4 v2:E4/4@1 r/2@3[txt:aside] v2:r/1@4[f] | E5/4',
    'C5/2 r/1@2[p] D5/2 | E5/4',
    'C5/4[fb:4] r/2@3[fb:3] | E5/4',
  ])('is saved and read again: %s', (notes) => {
    expect(written(draftOf(notes))).toBe(notes)
  })

  it('is saved in a hand’s own bars too', () => {
    const hands = { rh: 'C5/4 r/2@3[p] | E5/4', lh: 'C3/4 | C3/4' }
    const { staves: _staves, leadSheet: _lead, ...piece } = music('')
    expect(writeDraft(readDraft({ ...piece, hands })).hands).toEqual(hands)
  })

  it('goes on and off where the caret stands', () => {
    const draft = draftOf('C5/4 | E5/4')
    const on = markNotes(draft, 'staff0', beat(3), PIANO)
    expect(written(on)).toBe('C5/4 r/2@3[p] | E5/4')
    expect(written(markNotes(on, 'staff0', beat(3), PIANO))).toBe('C5/4 | E5/4')
    expect(written(setText(draft, 'staff0', beat(2), 'aside', 1))).toBe(
      'C5/4 r/3@2[txt:aside] | E5/4',
    )
    expect(written(setFigures(draftOf('C5/4[fb:4] | E5/4'), 'staff0', beat(3), '3', 1))).toBe(
      'C5/4[fb:4] r/2@3[fb:3] | E5/4',
    )
  })

  it('is never a fermata, which belongs to the note', () => {
    const draft = draftOf('C5/4 | E5/4')
    const fermata: MarkChoice = { kind: 'articulation', articulation: 'fermata' }
    expect(markNotes(draft, 'staff0', beat(3), fermata)).toBe(draft)
  })

  it('stays on its beat as a longer note is written over it, and goes to a note struck there', () => {
    const rests = draftOf('C5/2 r/2[ferm,p] | E5/4')
    const held = writeNotes(rests, 'staff0', 0, [midi(72)], 4 * TICKS_PER_BEAT).draft
    expect(written(held)).toBe('C5/4 r/2@3[p] | E5/4')
    const struck = writeNotes(held, 'staff0', beat(3), [midi(74)], 2 * TICKS_PER_BEAT).draft
    expect(written(struck)).toBe('C5/2 D5/2[p] | E5/4')
  })
})

describe('a chosen mark with no note of its own', () => {
  const at = (n: number) => ({ layer: 'staff0', tick: beat(n), kind: 'dynamic' }) as const

  it.each([
    ['inside a held note', 'C5/4 r/2@3[p] | E5/4', 'C5/4 | E5/4'],
    ['on a rest', 'C5/2 r/2[p] | E5/4', 'C5/2 r/2 | E5/4'],
  ])('is found, hidden and deleted %s', (_where, notes, without) => {
    const draft = draftOf(notes)
    expect(marksAt(draft, 'staff0', beat(3))).toEqual([at(3)])
    expect(isMarkIn(markSetToggled(draft, at(3), 'hidden'), at(3), 'hidden')).toBe(true)
    expect(written(unmark(draft, at(3)))).toBe(without)
  })

  it('moves from a note to a beat inside it, and on to the next note', () => {
    const draft = draftOf('C5/4[p] | E5/4')
    const moved = moveMark(draft, at(1), beat(4))
    expect(written(moved)).toBe('C5/4 r/1@4[p] | E5/4')
    expect(written(moveMark(moved, at(4), beat(5)))).toBe('C5/4 | E5/4[p]')
    expect(written(copyMark(draft, at(1), beat(3)))).toBe('C5/4[p] r/2@3[p] | E5/4')
  })

  it('steps by notes and beats, an ornament by notes only', () => {
    const draft = draftOf('C5/2.5[p] D5/1.5 | E5/4')
    expect(markStep(draft, at(1), 1)).toBe(beat(2))
    expect(markStep(draft, at(3), 1)).toBe(beat(3.5))
    expect(markStep(draft, { ...at(1), kind: 'ornament' }, 1)).toBe(beat(3.5))
  })
})

describe('the place a mark goes to in a held note', () => {
  const put = (caretShown: boolean) => {
    const store = createEditorStore(draftOf('C5/4 | E5/4'), () => undefined)
    store.dispatch({ type: 'place', tick: beat(3), layer: 'staff0' })
    store.setState({ caretShown })
    store.dispatch({ type: 'mark', mark: PIANO })
    return written(store.getState().draft)
  }

  it('is the caret while writing, and the note when it is only chosen', () => {
    expect(put(true)).toBe('C5/4 r/2@3[p] | E5/4')
    expect(put(false)).toBe('C5/4[p] | E5/4')
  })

  it('takes a figure typed there', () => {
    const store = createEditorStore(draftOf('C5/4[fb:4] | E5/4'), () => undefined)
    store.dispatch({ type: 'place', tick: beat(3), layer: 'staff0' })
    store.setState({ caretShown: true })
    expect(markPlaced(store.getState(), { type: 'figures', text: '3' })).toBeNull()
    store.dispatch({ type: 'figures', text: '3' })
    expect(written(store.getState().draft)).toBe('C5/4[fb:4] r/2@3[fb:3] | E5/4')
  })

  it('is reached with Space, by the chosen length each time', () => {
    const store = createEditorStore(draftOf('C5/4 | E5/4'), () => undefined)
    store.dispatch({ type: 'place', tick: 0, layer: 'staff0' })
    store.setState({ caretShown: true })
    store.dispatch({ type: 'value', value: 4, retime: false })
    store.dispatch({ type: 'advance' })
    store.dispatch({ type: 'advance' })
    expect(store.getState().caret).toBe(beat(3))
  })
})

describe('what belongs to a mark', () => {
  const marked = (marks: NoteMarks): Draft => {
    const draft = draftOf('C5/1 D5/1 E5/2 | E5/4')
    const notes = notesOf(draft, 'staff0')
    return withNotes(
      draft,
      'staff0',
      notes.map((n) => (n.startTick === 0 ? { ...n, marks } : n)),
    )
  }
  const marksOn = (draft: Draft, n: number) =>
    notesOf(draft, 'staff0').find((note) => note.startTick === beat(n))?.marks

  it.each<[string, NoteMarks]>([
    [
      'dynamic',
      {
        dynamic: 'f',
        dynamicQualifier: 'subito',
        dynamicWords: 'dolce',
        dynamicWordsFirst: true,
        dynamicEditorial: true,
        dynamicVoice: true,
      },
    ],
    ['expression', { expression: 'rit', tempoQualifier: 'poco' }],
    ['ornament', { ornament: 'trill', trillAccidental: 'flat', trillUpper: true }],
    ['fermata', { articulations: ['fermata'], fermataHold: 2 }],
    [
      'dynamic',
      {
        dynamic: 'p',
        hidden: ['dynamic'],
        answers: ['dynamic'],
        offset: { dynamic: { x: 3, y: 4 } },
      },
    ],
  ])('is moved, copied and deleted with the %s: %o', (kind, marks) => {
    const draft = marked(marks)
    const ref = { layer: 'staff0', tick: 0, kind } as const
    const moved = moveMark(draft, ref, beat(2))
    expect([marksOn(moved, 1), marksOn(moved, 2)]).toEqual([undefined, marks])
    const copied = copyMark(draft, ref, beat(2))
    expect([marksOn(copied, 1), marksOn(copied, 2)]).toEqual([marks, marks])
    expect(marksOn(unmark(draft, ref), 1)).toBeUndefined()
  })

  it('leaves the beat’s other marks where they are', () => {
    const draft = marked({
      dynamic: 'p',
      dynamicWords: 'dolce',
      articulations: ['staccato'],
      hidden: ['staccato', 'dynamic'],
    })
    const moved = moveMark(draft, { layer: 'staff0', tick: 0, kind: 'dynamic' }, beat(2))
    expect(marksOn(moved, 1)).toEqual({ articulations: ['staccato'], hidden: ['staccato'] })
  })

  it('gives way to the mark that is laid over it', () => {
    const subito = markNotes(marked({ dynamic: 'p' }), 'staff0', beat(2), {
      kind: 'dynamic',
      dynamic: 'f',
      qualifier: 'subito',
    })
    const moved = moveMark(subito, { layer: 'staff0', tick: 0, kind: 'dynamic' }, beat(2))
    expect(marksOn(moved, 2)).toEqual({ dynamic: 'p' })
  })
})
