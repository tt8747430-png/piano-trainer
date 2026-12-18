import { describe, expect, it } from 'vitest'
import { readDraft, type PieceMusic } from '@/entities/piece'
import { marksLike } from './mark-edits'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  staves: [{ notes: 'C5/4[p] | E5/4[p]' }, { notes: 'C4/4[p] | E4/4' }],
  leadSheet: true,
}

describe('selecting similar marks', () => {
  it('finds the same kind of mark on every staff of the score', () => {
    const like = marksLike(readDraft(MUSIC), { layer: 'staff0', tick: 0, kind: 'dynamic' })
    expect(like.map((ref) => ref.layer).toSorted()).toEqual(['staff0', 'staff0', 'staff1'])
  })
})
