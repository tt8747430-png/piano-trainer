import { describe, expect, it } from 'vitest'
import { readDraft, withLayoutFormat, type Draft, type PieceMusic } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import { reduce } from './editor'
import {
  markOffsetOf,
  movedInAllLayouts,
  movedLocally,
  nudged,
  placedMark,
  positionReset,
  positionResetEverywhere,
  type MarkRef,
} from './mark-edits'
import { movedLayout } from './moved-layout'
import { positionsReset } from './reset-positions'
import { initialEditor } from './state'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  staves: [
    {
      notes: 'C5/4[p] | E5/4',
      spans: [{ kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 2, beat: '0' } }],
    },
  ],
  leadSheet: true,
}

const BAR = 4 * TICKS_PER_BEAT
const DYNAMIC: MarkRef = { layer: 'staff0', tick: 0, kind: 'dynamic' }
const SLUR: MarkRef = { layer: 'staff0', tick: 0, kind: 'slur' }

const ALL = { scope: 'global', layout: 'score' } as const
const HERE = { scope: 'local', layout: 'score' } as const

const withPart = (draft: Draft): Draft => ({
  ...draft,
  layouts: withLayoutFormat(draft.layouts, 'part:p1', {
    moves: { 'staff0@0': { dynamic: { x: 0, y: 7 } } },
  }),
})

describe('moves in one layout or in all', () => {
  it('keeps a global move on the mark and a local one on the score layout', () => {
    const draft = readDraft(MUSIC)
    const global = placedMark(draft, DYNAMIC, 2, -3, ALL)
    expect(global.staves[0]?.notes[0]?.marks?.offset).toEqual({ dynamic: { x: 2, y: -3 } })
    expect(global.layouts.score?.moves).toBeUndefined()
    const local = placedMark(global, DYNAMIC, 0, 4, HERE)
    expect(local.staves[0]?.notes[0]?.marks?.offset).toEqual({ dynamic: { x: 2, y: -3 } })
    expect(local.layouts.score?.moves).toEqual({ 'staff0@0': { dynamic: { x: 0, y: 4 } } })
    expect(movedLocally(local, DYNAMIC, 'score')).toBe(true)
  })

  it('shows the local move over the global one', () => {
    const draft = placedMark(placedMark(readDraft(MUSIC), DYNAMIC, 2, -3, ALL), DYNAMIC, 0, 4, HERE)
    expect(markOffsetOf(draft, DYNAMIC, 'score')).toEqual({ x: 0, y: 4 })
  })

  it('keeps a local move back at the default even when the mark has a global one', () => {
    const draft = placedMark(placedMark(readDraft(MUSIC), DYNAMIC, 0, 5, ALL), DYNAMIC, 0, 0, HERE)
    expect(draft.layouts.score?.moves).toEqual({ 'staff0@0': { dynamic: { x: 0, y: 0 } } })
    expect(markOffsetOf(draft, DYNAMIC, 'score')).toEqual({ x: 0, y: 0 })
  })

  it('moves a span’s parts locally too', () => {
    const draft = placedMark(readDraft(MUSIC), SLUR, 1, 2, HERE)
    expect(draft.spans[0]?.offset).toBeUndefined()
    expect(draft.layouts.score?.moves).toEqual({ 'staff0@0': { slur: { x: 1, y: 2 } } })
    expect(markOffsetOf(draft, SLUR, 'score')).toEqual({ x: 1, y: 2 })
  })

  it('applies a local move to all layouts', () => {
    const local = placedMark(readDraft(MUSIC), DYNAMIC, 1, 6, HERE)
    const all = movedInAllLayouts(local, DYNAMIC, 'score')
    expect(all.staves[0]?.notes[0]?.marks?.offset).toEqual({ dynamic: { x: 1, y: 6 } })
    expect(all.layouts.score?.moves).toBeUndefined()
    expect(movedInAllLayouts(all, DYNAMIC, 'score')).toBe(all)
  })

  it('resets the position in this layout or in all of them', () => {
    const both = withPart(
      placedMark(placedMark(readDraft(MUSIC), DYNAMIC, 0, -2, ALL), DYNAMIC, 0, 4, HERE),
    )
    const local = positionReset(both, DYNAMIC, HERE)
    expect(markOffsetOf(local, DYNAMIC, 'score')).toEqual({ x: 0, y: -2 })
    expect(local.layouts.parts?.p1?.moves).toEqual({ 'staff0@0': { dynamic: { x: 0, y: 7 } } })
    expect(positionReset(both, DYNAMIC, ALL)).toEqual(local)
    const global = positionReset(local, DYNAMIC, ALL)
    expect(global.staves[0]?.notes[0]?.marks?.offset).toBeUndefined()
    const everywhere = positionResetEverywhere(both, DYNAMIC)
    expect(everywhere.staves[0]?.notes[0]?.marks?.offset).toBeUndefined()
    expect(everywhere.layouts.score?.moves).toBeUndefined()
    expect(everywhere.layouts.parts?.p1?.moves).toBeUndefined()
  })

  it('moves in all layouts from the place seen here, and is seen to move', () => {
    const here = placedMark(readDraft(MUSIC), DYNAMIC, 0, 4, HERE)
    const moved = nudged(withPart(here), DYNAMIC, 1, ALL)
    expect(markOffsetOf(moved, DYNAMIC, 'score')).toEqual({ x: 0, y: 5 })
    expect(moved.staves[0]?.notes[0]?.marks?.offset).toEqual({ dynamic: { x: 0, y: 5 } })
    expect(markOffsetOf(moved, DYNAMIC, 'part:p1')).toEqual({ x: 0, y: 7 })
  })

  it('resets in this layout a mark that was moved in all of them', () => {
    const everywhere = placedMark(readDraft(MUSIC), DYNAMIC, 0, 5, ALL)
    const reset = positionReset(everywhere, DYNAMIC, HERE)
    expect(markOffsetOf(reset, DYNAMIC, 'score')).toEqual({ x: 0, y: 0 })
    expect(markOffsetOf(reset, DYNAMIC, 'part:p1')).toEqual({ x: 0, y: 5 })
  })

  it('switches the editor’s scope and edits in it, keeping the chosen mark', () => {
    const start = { ...initialEditor(readDraft(MUSIC)), mark: DYNAMIC }
    const local = reduce(start, { type: 'moveScope' })
    expect(local.moveScope).toBe('local')
    expect(local.mark).toEqual(DYNAMIC)
    const raised = reduce(local, { type: 'nudge', by: 2 })
    expect(raised.draft.layouts.score?.moves).toEqual({ 'staff0@0': { dynamic: { x: 0, y: 2 } } })
    const applied = reduce(raised, { type: 'moveToAllLayouts' })
    expect(applied.draft.staves[0]?.notes[0]?.marks?.offset).toEqual({ dynamic: { x: 0, y: 2 } })
    const reset = reduce(applied, { type: 'resetPosition', everywhere: true })
    expect(reset.draft.staves[0]?.notes[0]?.marks?.offset).toBeUndefined()
    expect(reduce(local, { type: 'moveScope', scope: 'global' }).moveScope).toBe('global')
  })

  it('moves labels in the layout only, and resets them with the bars', () => {
    const draft = readDraft(MUSIC)
    const layout = movedLayout(draft.layouts.score, 'bar@0', 'rehearsal', { x: 1, y: 2 })
    expect(layout.moves).toEqual({ 'bar@0': { rehearsal: { x: 1, y: 2 } } })
    expect(movedLayout(layout, 'bar@0', 'rehearsal', { x: 0, y: 0 }).moves).toBeUndefined()
    const moved = {
      ...draft,
      layouts: withLayoutFormat(
        draft.layouts,
        'score',
        movedLayout(
          movedLayout(layout, `chord@${BAR}`, 'symbol', { x: 0, y: 1 }),
          'title',
          'text',
          { x: 0, y: 3 },
        ),
      ),
    }
    const reset = positionsReset(moved, { from: 0, to: 0 }, 'score')
    expect(reset.layouts.score?.moves).toEqual({
      [`chord@${BAR}`]: { symbol: { x: 0, y: 1 } },
      title: { text: { x: 0, y: 3 } },
    })
  })
})
