import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { markOn, takesMark } from './mark-on'
import { commandState } from './commands'
import { hideRests, markNotes, type MarkChoice } from './marks'
import { writeNotes, writeRest } from './notes'
import { categoryWait } from './palette-categories'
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

  it('stays with the beat as a note or a rest is written over its note', () => {
    const draft = readDraft({
      ...MUSIC,
      staves: [{ notes: 'C5/2[ferm,p,dolce] D5/2 | E5/4' }],
    })
    const note = writeNotes(draft, 'staff0', 0, [midi(76)], TICKS_PER_BEAT * 2).draft
    expect(writeDraft(note).staves?.[0]?.notes).toBe('E5/2[p,dolce] D5/2 | E5/4')
    const rest = writeRest(note, 'staff0', 0, TICKS_PER_BEAT * 2).draft
    expect(writeDraft(rest).staves?.[0]?.notes).toBe('r/2[p,dolce] D5/2 | E5/4')
    const again = writeNotes(rest, 'staff0', 0, [midi(76)], TICKS_PER_BEAT * 2).draft
    expect(writeDraft(again)).toEqual(writeDraft(note))
  })

  it('marks and hides a rest of voice 2, written as its own token, as Dorico’s voice rests', () => {
    const music = { ...MUSIC, staves: [{ notes: 'C5/4 v2:E4/2@1' }] }
    const draft = readDraft(music)
    const marked = markNotes(draft, 'staff0', REST, { kind: 'dynamic', dynamic: 'p' }, undefined, 2)
    expect(writeDraft(marked).staves?.[0]?.notes).toBe('C5/4 v2:E4/2@1 v2:r/2@3[p]')
    const hidden = hideRests(draft, 'staff0', REST, 2)
    const text = writeDraft(hidden).staves?.[0]?.notes
    expect(text).toBe('C5/4 v2:E4/2@1 v2:r/2@3[hide:rest]')
    expect(writeDraft(readDraft({ ...music, staves: [{ notes: text ?? '' }] }))).toEqual(
      writeDraft(hidden),
    )
    expect(hideRests(hidden, 'staff0', REST, 2).rests).toEqual([])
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

describe('a sign that waits for a note can go on a rest that takes it', () => {
  const atRest = () => {
    const store = createEditorStore(readDraft(MUSIC), () => undefined)
    store.dispatch({ type: 'place', tick: REST, layer: 'staff0' })
    return store
  }

  it.each<[string, MarkChoice, boolean]>([
    ['a fermata', { kind: 'articulation', articulation: 'fermata' }, true],
    ['a dynamic', { kind: 'dynamic', dynamic: 'p' }, true],
    ['a word', { kind: 'expression', expression: 'dolce' }, true],
    ['no staccato', { kind: 'articulation', articulation: 'staccato' }, false],
  ])('%s', (_sign, mark, taken) => {
    const store = atRest()
    expect(takesMark(store.getState(), mark)).toBe(taken)
    store.dispatch({ type: 'mark', mark })
    expect(markOn(store.getState(), mark)).toBe(taken)
  })

  it('and leaves its palette open', () => {
    expect(categoryWait('holds', 'staff0', false)).toBeNull()
    expect(categoryWait('dynamics', 'staff0', false)).toBeNull()
    expect(categoryWait('ornaments', 'staff0', false)).toBe('chooseNote')
  })
})

it('hides every chosen rest on every chosen staff in one step, and shows them again', () => {
  const draft = readDraft({
    ...MUSIC,
    staves: [{ notes: 'C5/1 r/1 D5/1 r/1 | r/4' }, { notes: 'C5/2 r/2[hide:rest] | E5/4' }],
  })
  const store = createEditorStore(draft, () => undefined)
  store.dispatch({ type: 'place', tick: 0, layer: 'staff0' })
  store.dispatch({ type: 'place', tick: TICKS_PER_BEAT * 7, layer: 'staff1', extend: true })
  const notes = () => writeDraft(store.getState().draft).staves?.map((staff) => staff.notes)
  const before = notes()
  const key = () => commandState('score/hide', store.getState(), { recording: false, lasso: false })
  expect(key()).toMatchObject({ enabled: true, checked: false })
  store.dispatch({ type: 'hide' })
  expect(key()).toMatchObject({ enabled: true, checked: true })
  const hidden = [
    'C5/1 r/1[hide:rest] D5/1 r/1[hide:rest] | r/4[hide:rest]',
    'C5/2 r/2[hide:rest] | E5/4',
  ]
  expect(notes()).toEqual(hidden)
  store.dispatch({ type: 'hide' })
  expect(store.getState().draft.rests).toEqual([])
  store.dispatch({ type: 'undo' })
  store.dispatch({ type: 'undo' })
  expect(notes()).toEqual(before)
})

it('offers Hide on a rest and not on a note', () => {
  const draft = readDraft({ ...MUSIC, staves: [{ notes: 'C5/2 r/2 | C5/4' }] })
  const store = createEditorStore(draft, () => undefined)
  const offered = (beat: number) => {
    store.dispatch({ type: 'place', tick: TICKS_PER_BEAT * beat, layer: 'staff0' })
    return commandState('score/hide', store.getState(), { recording: false, lasso: false }).enabled
  }
  expect([0, 2].map(offered)).toEqual([false, true])
})

it('hides the chosen rests of every voice printed there', () => {
  const draft = readDraft({ ...MUSIC, staves: [{ notes: 'C5/3 r/1 v2:E4/1@3 | C5/2 r/2' }] })
  const hidden = hideRests(draft, 'staff0', { from: 0, to: TICKS_PER_BEAT * 8 }, 1)
  expect(
    hidden.rests.map(({ startTick, voice }) => [startTick / TICKS_PER_BEAT, voice ?? 1]),
  ).toEqual([
    [3, 1],
    [6, 1],
    [0, 2],
    [3, 2],
  ])
  expect(hideRests(hidden, 'staff0', { from: 0, to: TICKS_PER_BEAT * 8 }, 1).rests).toEqual([])
})

it('loses Hide with the rest when a note is held over it, and keeps its dynamic', () => {
  const store = createEditorStore(
    readDraft({ ...MUSIC, staves: [{ notes: 'C5/2 r/2[p] | E5/4' }] }),
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: REST, layer: 'staff0' })
  store.dispatch({ type: 'hide' })
  store.dispatch({ type: 'place', tick: 0, layer: 'staff0' })
  store.dispatch({ type: 'meetNext', fit: 'extend' })
  const { draft } = store.getState()
  expect(draft.rests.map(({ marks }) => marks)).toEqual([{ dynamic: 'p' }])
  expect(readDraft(writeDraft(draft)).rests).toEqual(draft.rests)
})

it('takes away a hidden rest whose beat a shorter bar no longer has', () => {
  const store = createEditorStore(
    readDraft({ ...MUSIC, lines: ['{verse} _'], staves: [{ notes: 'r/4' }] }),
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: 3 * TICKS_PER_BEAT, layer: 'staff0' })
  store.dispatch({ type: 'hide' })
  expect(store.getState().draft.rests).toHaveLength(1)
  store.dispatch({ type: 'time', bar: 0, time: { meter: '6/8' } })
  expect(store.getState().draft.rests).toEqual([])
})

it('leaves no step to undo when an edit changes nothing on a rest under a held note', () => {
  const held = readDraft({ ...MUSIC, staves: [{ notes: 'C5/4 | E5/4' }] })
  const rest = {
    layer: 'staff0',
    startTick: TICKS_PER_BEAT,
    durationTicks: TICKS_PER_BEAT,
  } as const
  const store = createEditorStore(
    { ...held, rests: [{ ...rest, marks: { dynamic: 'f' } }] },
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: TICKS_PER_BEAT, layer: 'staff0' })
  store.dispatch({ type: 'stemLength', by: 1 })
  expect(store.getState().past).toEqual([])
})
