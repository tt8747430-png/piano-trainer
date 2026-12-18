import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import { markNotes } from './marks'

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
})
