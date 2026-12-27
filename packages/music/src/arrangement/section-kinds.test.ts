import { describe, expect, it } from 'vitest'
import { SECTION_KINDS, SONG_SECTION_KINDS, sectionKindName, sectionKindNamed } from './chord-sheet'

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

describe('a section named in a score, a pasted chart or chord-sheet text', () => {
  it('is found with a number, a hyphen, a slash or a space in its name', () => {
    expect(sectionKindNamed('Verse-1')).toBe('verse')
    expect(sectionKindNamed('Chorus/Refrain')).toBe('chorus')
    expect(sectionKindNamed('Pre Chorus')).toBe('preChorus')
    expect(sectionKindNamed('Chorus (x2)')).toBe('chorus')
  })

  it('is looked for only among the kinds the caller asks for', () => {
    expect(sectionKindNamed('Outro', SONG_SECTION_KINDS)).toBeUndefined()
    expect(sectionKindNamed('Outro')).toBe('outro')
  })
})
