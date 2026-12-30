import { describe, expect, it } from 'vitest'
import { readDraft, type SectionMark } from '@/entities/piece'
import { newSection, setSectionKind, setSectionWords } from './sections'

const marks = (draft: { readonly sections: readonly { readonly mark: SectionMark }[] }) =>
  draft.sections.map(({ mark }) => mark)

describe('a section’s name', () => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 90,
    pattern: 'r1',
    lines: ['{verse n=1} C F', '{part label=A} G C', '{verse n=2} F C'],
  })

  it('can be left out, and the verses after it count on without it', () => {
    expect(marks(setSectionKind(draft, 0, null))).toEqual([
      { kind: 'verse', unnamed: true },
      { kind: 'part', label: 'A' },
      { kind: 'verse', n: 1 },
    ])
  })

  it('comes back when a kind is chosen', () => {
    const unnamed = setSectionKind(draft, 1, null)
    expect(marks(setSectionKind(unnamed, 1, 'part'))[1]).toEqual({ kind: 'part', label: 'A' })
  })

  it('goes with its words, and words typed after that stand alone', () => {
    const worded = setSectionWords(draft, 1, 'softly')
    const unnamed = setSectionKind(worded, 1, null)
    expect(marks(unnamed)[1]).toEqual({ kind: 'part', unnamed: true })
    expect(marks(setSectionWords(unnamed, 1, 'Minore'))[1]).toEqual({
      kind: 'part',
      unnamed: true,
      detail: { en: 'Minore', ru: 'Minore' },
    })
  })

  it('stays left out in a section split from one without a name', () => {
    const split = newSection(setSectionKind(draft, 1, null), 3)
    expect(marks(split).slice(1, 3)).toEqual([
      { kind: 'part', unnamed: true },
      { kind: 'part', unnamed: true },
    ])
  })
})
