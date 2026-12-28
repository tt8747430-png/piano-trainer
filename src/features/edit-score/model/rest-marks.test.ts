import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import { hideRest, markNotes } from './marks'
import { createEditorStore } from './store'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  staves: [{ notes: 'C5/2 r/2 | E5/4' }],
  leadSheet: true,
}

const REST = 2 * TICKS_PER_BEAT

describe('marks on a rest', () => {
  it('puts a dynamic and a fermata on the rest at the caret, and takes them off again', () => {
    const draft = readDraft(MUSIC)
    const dynamic = markNotes(draft, 'staff0', REST, { kind: 'dynamic', dynamic: 'p' })
    const both = markNotes(dynamic, 'staff0', REST, {
      kind: 'articulation',
      articulation: 'fermata',
    })
    expect(writeDraft(both).staves?.[0]?.notes).toBe('C5/2 r/2[ferm,p] | E5/4')
    const off = markNotes(both, 'staff0', REST, { kind: 'dynamic', dynamic: 'p' })
    expect(writeDraft(off).staves?.[0]?.notes).toBe('C5/2 r/2[ferm] | E5/4')
  })

  it('leaves a sounding note’s place alone', () => {
    const draft = readDraft(MUSIC)
    expect(markNotes(draft, 'staff0', TICKS_PER_BEAT, { kind: 'dynamic', dynamic: 'p' })).toBe(
      draft,
    )
  })

  it('marks and hides a rest of voice 2, written as its own token, as Dorico’s voice rests', () => {
    const music = { ...MUSIC, staves: [{ notes: 'C5/4 v2:E4/2@1' }] }
    const draft = readDraft(music)
    const marked = markNotes(draft, 'staff0', REST, { kind: 'dynamic', dynamic: 'p' }, undefined, 2)
    expect(writeDraft(marked).staves?.[0]?.notes).toBe('C5/4 v2:E4/2@1 v2:r/2@3[p]')
    const hidden = hideRest(draft, 'staff0', REST, 2)
    const text = writeDraft(hidden).staves?.[0]?.notes
    expect(text).toBe('C5/4 v2:E4/2@1 v2:r/2@3[hide:rest]')
    expect(writeDraft(readDraft({ ...music, staves: [{ notes: text ?? '' }] }))).toEqual(
      writeDraft(hidden),
    )
    expect(hideRest(hidden, 'staff0', REST, 2).rests).toEqual([])
  })
})

it('lifts the rest that is printed under the caret, a half bar long in 6/4', () => {
  const store = createEditorStore(
    readDraft({ ...MUSIC, meter: '6/4', lines: ['{verse} C'], staves: [{ notes: 'C5/1 r/5' }] }),
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: 4 * TICKS_PER_BEAT, layer: 'staff0' })
  store.dispatch({ type: 'step', steps: 1 })
  expect(Object.keys(store.getState().draft.layouts.score?.moves ?? {})).toEqual([
    `staff0@${3 * TICKS_PER_BEAT}`,
  ])
})
