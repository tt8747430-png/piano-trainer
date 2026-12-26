import { describe, expect, it } from 'vitest'
import { readDraft, type Draft } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import { graceNotes } from './notes'
import { timeMoved } from './spans'

const plain = readDraft({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh: 'C5/1 D5/1 E5/1 F5/1', lh: 'r/4' },
})
const layer = 'rh'
const at = 0
const graced = graceNotes(plain, layer, at, 'appoggiatura').draft
const slurred: Draft = {
  ...graced,
  spans: [{ kind: 'slur', layer, from: at, to: at, grace: 0 }],
}

describe('a slur from a grace note', () => {
  it('goes when its grace note goes', () => {
    expect(graceNotes(slurred, layer, at, 'appoggiatura').draft.spans).toEqual([])
  })

  it('moves in time with its note', () => {
    const moved = timeMoved(slurred, (tick) => tick + TICKS_PER_BEAT)
    expect(moved.spans).toMatchObject([
      { from: at + TICKS_PER_BEAT, to: at + TICKS_PER_BEAT, grace: 0 },
    ])
  })
})
