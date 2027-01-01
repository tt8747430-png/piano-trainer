import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import type { MarkFilter } from './state'
import { TICKS_PER_BEAT } from '@piano/music'
import { copyNotes, pasteNotes } from './clip'

const BAR = 4 * TICKS_PER_BEAT

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  staves: [
    {
      notes: 'C5/1[f] D5/1[stacc,txt:dolce] E5/1 F5/1 | r/4',
      spans: [
        { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '1' } },
        { kind: 'hairpin', form: 'cresc', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '2' } },
      ],
    },
  ],
  leadSheet: true,
}

const pasted = (without: readonly MarkFilter[]) => {
  const draft = readDraft(MUSIC)
  const clip = copyNotes(draft, 'staff0', { from: 0, to: BAR }, { without })
  return writeDraft(pasteNotes(draft, 'staff0', BAR, clip, false).draft).staves?.[0]
}

describe('copying a passage, as Dorico copies every item in the range', () => {
  it('carries its slurs and hairpins with the notes', () => {
    expect(pasted([])?.spans).toHaveLength(4)
    expect(pasted([])?.notes).toBe(
      'C5/1[f] D5/1[stacc,txt:dolce] E5/1 F5/1 | C5/1[f] D5/1[stacc,txt:dolce] E5/1 F5/1',
    )
  })

  it('leaves out the kinds the selection filter deselects', () => {
    const plain = pasted(['dynamics', 'articulations', 'words', 'slurs'])
    expect(plain?.notes).toBe('C5/1[f] D5/1[stacc,txt:dolce] E5/1 F5/1 | C5/1 D5/1 E5/1 F5/1')
    expect(plain?.spans).toHaveLength(2)
  })
})
