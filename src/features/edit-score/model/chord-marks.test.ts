import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import { readDraft } from '@/entities/piece'
import { markNotes, markTurnsOn } from './marks'

it('counts a mark put on one note of a chord as the chord’s own', () => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    staves: [{ notes: 'C5+E5/2 D5/2' }],
    leadSheet: true,
  })
  const arpeggio = { kind: 'arpeggio', arpeggio: true } as const
  const one = markNotes(draft, 'staff0', { at: 0, key: midi(72) }, arpeggio)
  expect(markTurnsOn(one, 'staff0', 0, arpeggio)).toBe(false)
  expect(markTurnsOn(markNotes(one, 'staff0', 0, arpeggio), 'staff0', 0, arpeggio)).toBe(true)
})
