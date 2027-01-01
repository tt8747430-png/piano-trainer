import { expect, it } from 'vitest'
import { readDraft, withLayoutFormat, type PieceMusic } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import type { Moves } from '@piano/music/notation'
import { reduce } from './editor'
import type { MarkRef } from './mark-edits'
import { initialEditor, type EditorAction, type EditorState } from './state'

const BEAT = TICKS_PER_BEAT
const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F'],
  staves: [
    {
      notes: 'C5/1[p] D5/1 E5/1[f] F5/1 | G5/4',
      spans: [{ kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '3' } }],
    },
  ],
  leadSheet: true,
}
const PLACE = { x: 1, y: 7 }
const OTHER = { x: 2, y: 3 }
const at = (beat: number) => `staff0@${beat * BEAT}`
const mark = (kind: string, beat = 0): MarkRef => ({ layer: 'staff0', tick: beat * BEAT, kind })

function placed(moves: Moves): EditorState {
  const draft = readDraft(MUSIC)
  return initialEditor({
    ...draft,
    pedal: [
      { tick: 0, kind: 'down' },
      { tick: 3 * BEAT, kind: 'up' },
    ],
    layouts: withLayoutFormat(withLayoutFormat(draft.layouts, 'score', { moves }), 'part:p1', {
      moves,
    }),
  })
}

it.each<readonly [string, Moves, readonly EditorAction[], Moves | undefined]>([
  [
    'goes with a mark moved to another beat',
    { [at(0)]: { dynamic: PLACE, text: OTHER } },
    [
      { type: 'chooseMark', mark: mark('dynamic') },
      { type: 'moveMark', from: 0, to: BEAT },
    ],
    { [at(0)]: { text: OTHER }, [at(1)]: { dynamic: PLACE } },
  ],
  [
    'of a mark that is written over goes',
    { [at(2)]: { dynamic: OTHER } },
    [
      { type: 'chooseMark', mark: mark('dynamic') },
      { type: 'moveMark', from: 0, to: 2 * BEAT },
    ],
    undefined,
  ],
  [
    'goes with a deleted mark, and only its own',
    { [at(0)]: { dynamic: PLACE }, [at(2)]: { dynamic: OTHER } },
    [{ type: 'chooseMark', mark: mark('dynamic') }, { type: 'delete' }],
    { [at(2)]: { dynamic: OTHER } },
  ],
  [
    'goes with a deleted slur, its ends and its arch too',
    { [at(0)]: { slur: PLACE, slurHead: OTHER, arch: OTHER } },
    [{ type: 'chooseMark', mark: mark('slur') }, { type: 'delete' }],
    undefined,
  ],
  [
    'goes with the start of a slur',
    { [at(0)]: { slur: PLACE, slurTail: OTHER, dynamic: PLACE } },
    [
      { type: 'chooseMark', mark: mark('slur') },
      { type: 'stretchMark', from: 0, end: 'start', to: BEAT },
    ],
    { [at(0)]: { dynamic: PLACE }, [at(1)]: { slur: PLACE, slurTail: OTHER } },
  ],
  [
    'goes with a pedal mark',
    { 'pedal@0': { pedal: PLACE } },
    [
      { type: 'chooseMark', mark: mark('pedal') },
      { type: 'moveMark', from: 0, to: BEAT },
    ],
    { [`pedal@${BEAT}`]: { pedal: PLACE } },
  ],
  [
    'goes with a chord symbol',
    { 'chord@0': { symbol: PLACE } },
    [{ type: 'moveChord', from: 0, to: BEAT }],
    { [`chord@${BEAT}`]: { symbol: PLACE } },
  ],
  [
    'goes with a deleted chord symbol',
    { 'chord@0': { symbol: PLACE } },
    [{ type: 'place', tick: 0, layer: 'chords' }, { type: 'delete' }],
    undefined,
  ],
  [
    'goes with a note moved along the grid',
    { [at(2)]: { dynamic: PLACE } },
    [
      { type: 'place', tick: 2 * BEAT, layer: 'staff0' },
      { type: 'markStep', direction: 1, ticks: BEAT },
    ],
    { [at(3)]: { dynamic: PLACE } },
  ],
  [
    'of other things stays',
    { [at(0)]: { dynamic: PLACE }, 'bar@1': { label: OTHER }, title: { text: OTHER } },
    [{ type: 'chooseMark', mark: mark('dynamic', 2) }, { type: 'delete' }],
    { [at(0)]: { dynamic: PLACE }, 'bar@1': { label: OTHER }, title: { text: OTHER } },
  ],
])('a place set by hand in one layout %s', (_, moves, actions, kept) => {
  const { layouts } = actions.reduce(reduce, placed(moves)).draft
  expect(layouts.score?.moves).toEqual(kept)
  expect(layouts.parts?.p1?.moves).toEqual(kept)
})
