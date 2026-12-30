import { describe, expect, it } from 'vitest'
import { chartOf } from './chart'
import { ContentError } from './content-error'
import {
  hasLoneVerse,
  lineTokens,
  markedLine,
  markedSections,
  readSectionMark,
  sectionToken,
  unmarkedLine,
  type SectionMark,
} from './section-mark'
import type { ChartPiece } from './types'

const song = (lines: readonly string[]): ChartPiece => ({
  id: 'marks',
  kind: 'song',
  title: 'Marks',
  key: 'C',
  meter: '4/4',
  tempo: 90,
  pattern: 'M1',
  lines,
})

describe('a section mark', () => {
  it.each<[string, SectionMark]>([
    ['{verse}', { kind: 'verse' }],
    ['{verse n=2}', { kind: 'verse', n: 2 }],
    ['{chorus last}', { kind: 'chorus', last: true }],
    ['{part label=A}', { kind: 'part', label: 'A' }],
    ['{verse unnamed}', { kind: 'verse', unnamed: true }],
    ['{part label="B side"}', { kind: 'part', label: 'B side' }],
    ['{verse pattern=r1}', { kind: 'verse', pattern: 'r1' }],
    [
      '{ending en="and ending" ru="и окончание"}',
      { kind: 'ending', detail: { en: 'and ending', ru: 'и окончание' } },
    ],
    ['{part label="say \\"hi\\" {x}"}', { kind: 'part', label: 'say "hi" {x}' }],
    ['{preChorus}', { kind: 'preChorus' }],
    [
      '{verse v=2 i=1 m=A-B into=fill e=3}',
      { kind: 'verse', variation: 2, intro: 1, mains: ['A', null, 'B'], into: 'fill', ending: 3 },
    ],
    ['{chorus into=break}', { kind: 'chorus', into: 'break' }],
  ])('reads %s and writes it back', (token, mark) => {
    expect(readSectionMark(token)).toStrictEqual(mark)
    expect(sectionToken(mark)).toBe(token)
  })

  it.each([
    '{coda-ish}',
    '{verse n=0}',
    '{verse n=two}',
    '{verse key=Am}',
    '{verse meter=3/4}',
    '{verse en="only English"}',
    '{verse colour=red}',
    '{verse n=1 n=2}',
    '{n=1}',
    '{verse v=1}',
    '{verse v=5}',
    '{verse i=4}',
    '{verse m=--}',
    '{verse m=E}',
    '{verse into=stop}',
    'verse',
  ])('reads no mark from %s', (token) => {
    expect(readSectionMark(token)).toBeNull()
  })

  it('keeps a mark or words written with spaces as one token', () => {
    expect(lineTokens('{part label="B side"} C "Hel-lo there" G :|')).toStrictEqual([
      '{part label="B side"}',
      'C',
      '"Hel-lo there"',
      'G',
      ':|',
    ])
  })

  it('puts a mark on a line, or takes it off', () => {
    expect(markedLine({ kind: 'chorus' }, '{verse} C G')).toBe('{chorus} C G')
    expect(markedLine(null, '{verse} C G')).toBe('C G')
    expect(unmarkedLine('C G')).toBe('C G')
  })

  it('starts a section at each marked line', () => {
    expect(markedSections(['{intro} C', 'G', '{verse n=1} Am', '{chorus} F'])).toStrictEqual([
      { mark: { kind: 'intro' }, from: 0, lines: ['{intro} C', 'G'] },
      { mark: { kind: 'verse', n: 1 }, from: 2, lines: ['{verse n=1} Am'] },
      { mark: { kind: 'chorus' }, from: 3, lines: ['{chorus} F'] },
    ])
  })
})

describe('a chart of marked lines', () => {
  it('groups its bars into the sections the marks start', () => {
    const chart = chartOf(song(['{verse} C G', 'F C', '{chorus} {key=G} {meter=3/4} G D']))
    expect(chart.sections.map((section) => section.systems.map((system) => system.length))).toEqual(
      [[2, 2], [2]],
    )
    const [first] = chart.sections[1]?.systems[0] ?? []
    expect(first?.meterChange).toEqual({ meter: '3/4' })
    expect(first?.keyChange).toMatchObject({ tonic: { letter: 'G' } })
  })

  it('sings the words after a bar on its chords in turn', () => {
    const [bar] = chartOf(song(['{verse} C-G "" "Hel-" F "lo"'])).sections[0]?.systems[0] ?? []
    expect(bar?.chords.map((chord) => chord.words)).toEqual([
      undefined,
      { text: 'Hel', hyphen: true, held: 0 },
    ])
  })

  it.each([
    [['C G'], { line: 1 }, 'the first line starts no section'],
    [['{verse} C {chorus} G'], { section: 1, line: 1 }, 'a section starts a line: "{chorus}"'],
    [['{verse} C {key=G}'], { section: 1, line: 1 }, 'a mark with no bar after it'],
    [
      ['{verse} {key=G} {key=D} C'],
      { section: 1, line: 1 },
      'two of a kind before one bar: "{key=D}"',
    ],
    [['{verse} C "a" "b"'], { section: 1, line: 1 }, 'more words than chords in a bar'],
    [['{verse} "a" C'], { section: 1, line: 1 }, 'words before any bar: ""a""'],
    [
      ['{verse} C', '{chorus last=1} G'],
      { section: 1, line: 2 },
      'cannot read the section "{chorus last=1}"',
    ],
  ])('refuses %j', (lines, position, problem) => {
    expect(() => chartOf(song(lines))).toThrow(new ContentError('marks', position, problem))
  })
})

describe('a lone plain verse', () => {
  it.each([
    [['{verse} C F', 'G C'], true],
    [['C F'], true],
    [['{chorus} C F'], false],
    [['{verse n=1} C F'], false],
    [['{verse} C F', '{chorus} G C'], false],
  ])('%j → %s', (lines, lone) => {
    expect(hasLoneVerse(lines)).toBe(lone)
  })
})
