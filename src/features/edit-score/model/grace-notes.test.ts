import { expect, it } from 'vitest'
import { readDraft, writeDraft } from '@/entities/piece'
import { graceNotes } from './notes'

const graced = (rh: string) =>
  writeDraft(
    graceNotes(
      readDraft({
        key: 'C',
        meter: '4/4',
        tempo: 80,
        pattern: 'r1',
        lines: ['{verse} C'],
        hands: { rh, lh: 'r/4' },
      }),
      'rh',
      0,
      'acciaccatura',
    ).draft,
  ).hands?.rh

it.each([
  ['a note', 'C5/4', 'C5/4[gr:D5]'],
  ['a chord, a step above its top note', 'C5+E5+G5/4', 'C5+E5+G5/4[gr:A5]'],
])('puts one grace note before %s', (_what, before, after) => {
  expect(graced(before)).toBe(after)
})
