import { expect, it } from 'vitest'
import { barsOf, musicToSave, readDraft, writeDraft } from '@/entities/piece'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { clipEdited } from './clip-edits'
import { reduce } from './editor'
import { initialEditor, type EditorAction, type EditorState, type InsertScope } from './state'

const beat = (n: number) => n * TICKS_PER_BEAT
const RH = 'C5/1 D5/1 E5/1 F5/1 | G5/1 A5/1 B5/1 C6/1'
const LH = 'C3/4 | G3/4'

const song = (rh: string, lh: string) => ({
  key: 'C' as const,
  meter: '4/4' as const,
  tempo: 80,
  pattern: 'r1' as const,
  lines: ['{verse} C G'],
  hands: { rh, lh },
})

const inserting = (scope: InsertScope, at: number, stop: number | null = null): EditorState => ({
  ...initialEditor(readDraft(song(RH, LH)), true),
  layer: 'rh',
  caret: beat(at),
  insertScope: scope,
  insertStop: stop === null ? null : beat(stop),
})

const KEY: EditorAction = { type: 'key', key: midi(67), time: 0 }
const DELETE: EditorAction = { type: 'delete' }

const notes = ({ draft }: EditorState, hand: 'rh' | 'lh') =>
  draft.hands[hand].map(
    (n) => `${n.midi}@${n.startTick / TICKS_PER_BEAT}/${n.durationTicks / TICKS_PER_BEAT}`,
  )
const lengths = ({ draft }: EditorState) =>
  barsOf(draft).map(({ bar }) => bar.ticks / TICKS_PER_BEAT)

it.each<[string, InsertScope, EditorAction, number, readonly string[]]>([
  ['an inserted note', 'voice', KEY, 4, ['72@0/1', '67@1/1', '74@2/1', '76@3/1', '79@4/1']],
  ['one for every staff', 'global', KEY, 4, ['72@0/1', '67@1/1', '74@2/1', '76@3/1', '79@4/1']],
  ['one with little room', 'voice', KEY, 2, ['72@0/1', '67@1/1', '76@2/1', '77@3/1', '79@4/1']],
  ['a deleted note', 'voice', DELETE, 4, ['72@0/1', '76@1/1', '77@2/1', '79@4/1', '81@5/1']],
])('leaves the music after the stop where it is: %s', (_, scope, action, stop, start) => {
  const after = reduce(inserting(scope, 1, stop), action)
  expect(notes(after, 'rh').slice(0, 5)).toEqual(start)
  expect(notes(after, 'rh').slice(-1)).toEqual(['84@7/1'])
  expect(notes(after, 'lh')).toEqual(['48@0/4', '55@4/4'])
})

it('shortens an inserted note that would reach over the stop', () => {
  const long = { ...inserting('voice', 3, 4), value: { value: 2, dots: 0 } } as const
  expect(notes(reduce(long, KEY), 'rh').slice(2, 5)).toEqual(['76@2/1', '67@3/1', '79@4/1'])
})

it('makes only this bar longer or shorter', () => {
  const longer = reduce(inserting('bar', 1), KEY)
  expect(lengths(longer)).toEqual([5, 4])
  expect(notes(longer, 'rh').slice(0, 6)).toEqual([
    '72@0/1',
    '67@1/1',
    '74@2/1',
    '76@3/1',
    '77@4/1',
    '79@5/1',
  ])
  expect(notes(longer, 'lh')).toEqual(['48@0/5', '55@5/4'])
  expect(lengths({ ...longer, draft: readDraft(writeDraft(longer.draft)) })).toEqual([5, 4])
  const shorter = reduce({ ...longer, caret: beat(1) }, DELETE)
  expect(lengths(shorter)).toEqual([4, 4])
  expect(notes(shorter, 'rh')).toEqual(notes(inserting('bar', 1), 'rh'))
  expect(notes(shorter, 'lh')).toEqual(notes(inserting('bar', 1), 'lh'))
})

it('sets the stop at the caret, takes it off, and carries it with its bar', () => {
  const set = reduce(inserting('voice', 4), { type: 'insertStop' })
  expect(set.insertStop).toBe(beat(4))
  expect(reduce(set, { type: 'insertStop' }).insertStop).toBeNull()
  expect(reduce(inserting('voice', 0), { type: 'insertStop' }).insertStop).toBeNull()
  const longer = reduce({ ...set, caret: 0, insertScope: 'bar' }, KEY)
  expect(longer.insertStop).toBe(beat(5))
  expect(reduce(longer, { type: 'undo' }).insertStop).toBe(beat(4))
  const barMore = reduce(
    { ...set, caret: 0, layer: 'chords' },
    { type: 'bars', edit: 'insertBefore' },
  )
  expect(barMore.insertStop).toBe(beat(8))
})

it('moves the music on into the next bars once the bar is as long as a bar may be', () => {
  const after = Array.from({ length: 14 }).reduce<EditorState>(
    (state, _, nth) => reduce(state, { ...KEY, time: nth * 1000 }),
    inserting('bar', 1),
  )
  expect(lengths(after)[0]).toBe(16)
  expect(notes(after, 'rh').slice(-1)).toEqual(['84@21/1'])
  expect(musicToSave(after.draft)).not.toBeNull()
})

it('cuts what is pasted on every staff at the stop', () => {
  const start = {
    ...inserting('global', 0),
    draft: readDraft(song(RH, 'C3/1 D3/1 E3/2 | G3/1 A3/1 B3/2')),
  }
  const half = { from: 0, to: beat(2) }
  const copied = clipEdited(
    { ...start, selection: { anchor: half, head: half, staffHead: 'lh' } },
    'copy',
  )
  const pasted = clipEdited(
    { ...copied, selection: null, caret: beat(4), insert: true, insertStop: beat(5) },
    'paste',
  )
  expect(notes(pasted, 'rh').slice(4)).toEqual(['72@4/1', '81@5/1', '83@6/1', '84@7/1'])
  expect(notes(pasted, 'lh').slice(3)).toEqual(['48@4/1', '57@5/1', '59@6/2'])
})

it.each<InsertScope>(['voice', 'player', 'global'])(
  'adds a bar for a sign on a rest that is pushed past the end: %s',
  (scope) => {
    const draft = readDraft(song('C5/1 D5/1 E5/1 F5/1 | r/2 r/2[p]', 'C3/4 | r/4'))
    const before = { ...inserting(scope, 4), draft, value: { value: 2, dots: 0 } } as const
    const after = reduce(before, KEY)
    expect(after.draft.rests.map((rest) => [rest.startTick, rest.durationTicks])).toEqual([
      [beat(8), beat(2)],
    ])
    expect(lengths(after)).toEqual([4, 4, 4])
  },
)
