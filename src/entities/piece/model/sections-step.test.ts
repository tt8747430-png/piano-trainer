import { describe, expect, it } from 'vitest'
import { parsePieceRecord } from './piece-schema'
import { sectionsIntoLines } from './sections-step'
import { readSharedSong } from './store'

const PLAIN = { key: 'G', meter: '4/4', tempo: 80, pattern: 'M1' }

const CATALOG = {
  id: 'walk',
  kind: 'song',
  title: 'Walk',
  ...PLAIN,
  sections: [
    { kind: 'intro', lines: ['G G'] },
    { kind: 'verse', n: 1, lines: ['G C', 'D G'] },
  ],
  harmonies: [
    {
      id: 'walking',
      name: { en: 'Walking', ru: 'Шагом' },
      sections: { 1: ['G-G/B C', 'D-D/F# G'] },
    },
  ],
  versions: [
    {
      id: 'easy',
      name: { en: 'Easy', ru: 'Просто' },
      music: { ...PLAIN, sections: [{ kind: 'verse', lines: ['G D'] }] },
    },
  ],
}

const LINES = ['{intro} G G', '{verse n=1} G C', 'D G']

describe('the step from sections to marked lines', () => {
  it('moves a catalog song, its harmonies by line and its versions', () => {
    const { sections: _sections, ...rest } = CATALOG
    expect(sectionsIntoLines(CATALOG)).toStrictEqual({
      ...rest,
      lines: LINES,
      harmonies: [
        {
          id: 'walking',
          name: { en: 'Walking', ru: 'Шагом' },
          lines: { 1: 'G-G/B C', 2: 'D-D/F# G' },
        },
      ],
      versions: [{ ...CATALOG.versions[0], music: { ...PLAIN, lines: ['{verse} G D'] } }],
    })
  })

  it('moves a degree song’s progression and leaves a written one as it is', () => {
    const degree = {
      ...PLAIN,
      progression: [
        { kind: 'verse', lines: ['I:4 V:4'] },
        { kind: 'chorus', key: 'D', lines: ['I:4', 'IV:4'] },
      ],
    }
    expect(sectionsIntoLines(degree)).toStrictEqual({
      ...PLAIN,
      progression: ['{verse} I:4 V:4', '{chorus} {key=D} I:4', 'IV:4'],
    })
    expect(sectionsIntoLines({ ...PLAIN, progression: 'I:4 V:4' })).toStrictEqual({
      ...PLAIN,
      progression: 'I:4 V:4',
    })
  })

  it('changes nothing it has moved already', () => {
    const once = sectionsIntoLines(CATALOG)
    expect(sectionsIntoLines(once)).toStrictEqual(once)
    const degree = sectionsIntoLines({ ...PLAIN, progression: [{ kind: 'verse', lines: ['I:4'] }] })
    expect(sectionsIntoLines(degree)).toStrictEqual(degree)
  })

  it('reads a catalog row and a shared song still written in sections', () => {
    expect(parsePieceRecord(CATALOG)).toMatchObject({ ok: true, value: { lines: LINES } })
    expect(readSharedSong({ title: 'Shared', ...PLAIN, sections: CATALOG.sections })).toMatchObject(
      {
        music: { lines: LINES },
      },
    )
  })
})
