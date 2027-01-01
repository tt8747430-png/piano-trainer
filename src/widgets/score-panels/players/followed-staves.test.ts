import { expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { createEditorStore, type EditorAction } from '@/features/edit-score'
import { stavesParam, withTrack } from '@/features/playback'
import { singleStaff } from '@piano/music/notation'
import { followedStaves } from './followed-staves'

const CHOIR = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh: 'C5/4', lh: 'C3/4' },
  staves: [
    { name: 'Soprano', clef: 'treble', notes: 'G4/4' },
    { clef: 'treble', notes: 'E4/4' },
    { name: 'Bass', clef: 'bass', notes: 'C3/4' },
  ],
} as const

const silentAt = (place: number) => withTrack({}, singleStaff(place), { play: false, show: true })

it.each<readonly [string, EditorAction, number, number]>([
  ['a staff above is removed', { type: 'removeStaff', place: 0 }, 1, 0],
  ['a staff is added above', { type: 'addStaff', place: 0 }, 0, 1],
  [
    'the staves change places',
    {
      type: 'orderStaves',
      order: [singleStaff(1), singleStaff(2), singleStaff(0), 'treble', 'bass'],
    },
    1,
    0,
  ],
])('keeps a silent staff silent, and only it, when %s', (_, action, silent, lands) => {
  const store = createEditorStore(readDraft(CHOIR), () => undefined)
  const before = store.getState().draft.staves
  store.dispatch(action)
  const after = store.getState().draft.staves
  expect(after).not.toBe(before)
  expect(stavesParam(followedStaves(silentAt(silent), before, after))).toBe(
    stavesParam(silentAt(lands)),
  )
})

it('keeps the silence on its own staff when one of two empty staves changes its clef', () => {
  const silence = { clef: 'treble', notes: 'r/4' } as const
  const from = readDraft({ ...CHOIR, staves: [silence, silence] }).staves
  const to = from.map((staff, place) => (place === 1 ? { ...staff, clef: 'bass' as const } : staff))
  expect(from).toHaveLength(2)
  expect(stavesParam(followedStaves(silentAt(1), from, to))).toBe(stavesParam(silentAt(1)))
  expect(stavesParam(followedStaves(silentAt(0), from, to))).toBe(stavesParam(silentAt(0)))
})
