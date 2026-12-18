import { describe, expect, it } from 'vitest'
import { SECTION_KINDS, sectionKindName, sectionKindNamed } from './chord-sheet'

describe('the section kinds', () => {
  it('names each kind in both languages', () => {
    for (const kind of SECTION_KINDS)
      for (const locale of ['en', 'ru'] as const) expect(sectionKindName(kind, locale)).toBeTruthy()
  })

  it.each([
    ['Verse 2', 'verse'],
    ['Припев', 'chorus'],
    ['Pre-chorus', 'preChorus'],
    ['Outro', 'outro'],
    ['Coda', 'ending'],
    ['Chorus (repeat)', 'chorus'],
    ['Andante', undefined],
  ])('reads %s as %s', (name, kind) => {
    expect(sectionKindNamed(name)).toBe(kind)
  })
})
