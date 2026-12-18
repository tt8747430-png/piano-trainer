import { describe, expect, it } from 'vitest'
import { note, noteName } from './note'
import { SCALE_KINDS, scaleKindName, scaleNameAfterRoot, spellScale } from './scale'

describe('the scales', () => {
  it('holds each scale once, named in both languages both ways', () => {
    expect(new Set(SCALE_KINDS).size).toBe(SCALE_KINDS.length)
    for (const kind of SCALE_KINDS)
      for (const locale of ['en', 'ru'] as const) {
        expect(scaleKindName(kind, locale).trim()).not.toBe('')
        expect(scaleNameAfterRoot(kind, locale).trim()).not.toBe('')
      }
  })

  it.each([
    ['major', 'C D E F G A B'],
    ['harmonic', 'A B C D E F G#'],
    ['dorian', 'D E F G A B C'],
    ['blues', 'A C D E♭ E G'],
  ])('spells %s', (kind, notes) => {
    const root = note(notes.charAt(0) === 'C' ? 'C' : notes.charAt(0) === 'D' ? 'D' : 'A')
    expect(
      spellScale(root, kind)
        .map((tone) => noteName(tone.note))
        .join(' '),
    ).toBe(notes)
  })
})
