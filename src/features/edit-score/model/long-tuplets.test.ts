import { expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { midi, TICKS_PER_BEAT, type Meter } from '@piano/music'
import type { NoteValue } from '@piano/music/notation'
import { shownValue } from './chosen'
import { reduce } from './editor'
import { initialEditor, type EditorAction, type EditorState } from './state'
import { tupletRefusal } from './typed-tuplet'

const music = (meter: Meter, notes: string): PieceMusic => ({
  key: 'C',
  meter,
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ notes }],
  leadSheet: true,
})
const IN_FOUR = music('4/4', 'C5/1 D5/1 E5/1 F5/1')
const IN_SIX = music('6/8', 'C5/1 D5/1')

const opened = (written: PieceMusic, beat = 0): EditorState => ({
  ...initialEditor(readDraft(written)),
  layer: 'staff0',
  caret: beat * TICKS_PER_BEAT,
})

const notesOf = (state: EditorState) => state.draft.staves?.[0]?.notes ?? []

it.each<[string, PieceMusic, number, number, number | undefined, NoteValue, string | null]>([
  ['10', IN_FOUR, 0, 10, undefined, 32, null],
  ['14:8', IN_FOUR, 0, 14, 8, 32, null],
  ['15:8', IN_FOUR, 0, 15, 8, 16, null],
  ['20:16', IN_FOUR, 0, 20, 16, 64, null],
  ['28:24', IN_FOUR, 0, 28, 24, 32, null],
  ['10:6 in compound time', IN_SIX, 0, 10, 6, 16, null],
  ['11:8', IN_FOUR, 0, 11, 8, 32, 'tupletUneven'],
  ['13:8', IN_FOUR, 0, 13, 8, 32, 'tupletUneven'],
  ['25:16', IN_FOUR, 0, 25, 16, 64, 'tupletUneven'],
  ['16:15 of 32nds', IN_FOUR, 0, 16, 15, 32, 'tupletTooShort'],
  ['16:15 of eighths, longer than the bar', IN_FOUR, 0, 16, 15, 8, 'tupletPastBar'],
  ['10:8 of 16ths on the last beat', IN_FOUR, 3, 10, 8, 16, 'tupletPastBar'],
  ['16:8', IN_FOUR, 0, 16, 8, 32, 'notKnown'],
])('says whether a tuplet of %s fits', (_, written, beat, num, numbase, value, refusal) => {
  expect(tupletRefusal(opened(written, beat), { num, numbase, value })).toBe(refusal)
})

it('fills a beat with ten typed notes, keeps them when saved, and shows them as ten', () => {
  const ten: EditorAction = { type: 'tuplet', num: 10, numbase: 8, value: 32 }
  const entered = Array.from({ length: 10 }, (_, at) => midi(60 + at)).reduce<EditorState>(
    (state, key, at) => reduce(state, { type: 'key', key, time: at * 1000 }),
    reduce(opened(IN_FOUR), ten),
  )
  const saved = readDraft(writeDraft(entered.draft))
  const inBeat = notesOf({ ...entered, draft: saved }).filter((n) => n.startTick < TICKS_PER_BEAT)
  expect(inBeat.map((n) => n.durationTicks)).toEqual(Array(10).fill(TICKS_PER_BEAT / 10))
  expect(inBeat.flatMap((n) => n.marks?.ratio ?? [])).toEqual([{ num: 10, numbase: 8, unit: 32 }])
  const last = { ...opened(IN_FOUR), draft: saved, caret: (9 * TICKS_PER_BEAT) / 10 }
  expect(shownValue(last)).toEqual({ value: 32, dots: 0, tuplet: { num: 10, numbase: 8 } })
})

it('gives the chosen note the typed unit in place of its own value', () => {
  const triplets = reduce(opened(IN_FOUR), { type: 'tuplet', num: 3, numbase: 2, value: 8 })
  expect(notesOf(triplets)[0]?.durationTicks).toBe(TICKS_PER_BEAT / 3)
  const again = reduce(triplets, { type: 'tuplet', num: 3, numbase: 2, value: 16 })
  expect(notesOf(again)[0]?.durationTicks).toBe(TICKS_PER_BEAT / 6)
})
