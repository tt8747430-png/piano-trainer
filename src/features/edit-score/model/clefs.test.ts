import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type Draft } from '@/entities/piece'
import { clefAt, movedClef, setClefIn } from './clefs'

const draft: Draft = readDraft({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F G C'],
  staves: [{ notes: 'C5/1 D5/1 E5/1 F5/1' }],
  leadSheet: true,
})
const saved = (next: Draft) => readDraft(writeDraft(next))
const inForce = (next: Draft, staff: 'rh' | 'staff0') =>
  [0, 1, 2, 3].map((bar) => clefAt(saved(next), bar, staff))

describe.each(['rh', 'staff0'] as const)('a clef on %s', (staff) => {
  it.each([
    ['stands from its bar on', setClefIn(draft, 2, staff, 'alto'), 'treble treble alto alto'],
    ['stands from the start', setClefIn(draft, 0, staff, 'alto'), 'alto alto alto alto'],
    [
      'goes back after the chosen bars',
      setClefIn(draft, 1, staff, 'alto', 2),
      'treble alto alto treble',
    ],
    [
      'goes back after the first bars',
      setClefIn(draft, 0, staff, 'alto', 1),
      'alto alto treble treble',
    ],
  ])('%s', (_what, next, clefs) => {
    expect(inForce(next, staff).join(' ')).toBe(clefs)
  })

  it('moves to another bar', () => {
    const moved = movedClef(setClefIn(draft, 2, staff, 'alto'), staff, 2, 1)
    expect(moved && inForce(moved, staff).join(' ')).toBe('treble alto alto alto')
  })
})
