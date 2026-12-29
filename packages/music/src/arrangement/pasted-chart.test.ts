import { describe, expect, it } from 'vitest'
import { chordSymbol } from '@piano/music'
import { readPastedChart, slotsToCheck, withSlotWritten, type PastedChart } from './pasted-chart'

const GRACE = `title: Amazing Grace
artist: John Newton
key: G
capo: 2

[Intro]
G    C    G    D    x2

[Verse 1]
G       G7         C         G
Amazing grace, how sweet the sound
G                   D
That saved a wretch like me
G      G7        H7         G
I once was lost, but now am found
Was blind, but now I see

[Chorus] x3
C            G
  Praise the Lord
`

const slots = (chart: PastedChart, section: number, line: number) =>
  chart.sections[section]?.lines[line]?.slots.map((slot) => [
    slot.chord ? chordSymbol(slot.chord) : slot.written,
    slot.words,
  ])

describe('readPastedChart', () => {
  const chart = readPastedChart(GRACE)

  it('reads the directives', () => {
    expect(chart).toMatchObject({
      title: 'Amazing Grace',
      artist: 'John Newton',
      key: 'G',
      capo: '2',
    })
  })

  it('reads each [section] with its repeats', () => {
    expect(chart.sections.map((section) => [section.name, section.times])).toEqual([
      ['Intro', 1],
      ['Verse 1', 1],
      ['Chorus', 3],
    ])
  })

  it('puts each chord over the words sung on it', () => {
    expect(slots(chart, 1, 0)).toEqual([
      ['G', 'Amazing'],
      ['G7', 'grace, how'],
      ['C', 'sweet the'],
      ['G', 'sound'],
    ])
  })

  it('reads a chord line with no words, and its x2 as the line repeated', () => {
    expect(slots(chart, 0, 0)).toEqual([
      ['G', ''],
      ['C', ''],
      ['G', ''],
      ['D', ''],
    ])
    expect(chart.sections[0]?.lines[0]?.times).toBe(2)
  })

  it('sings words with no chords over them on the chord before them', () => {
    expect(slots(chart, 1, 3)).toEqual([['G', 'Was blind, but now I see']])
    expect(chart.sections[1]?.lines[3]?.slots[0]?.at).toBeNull()
  })

  it('sings the words before a line’s first chord with it', () => {
    expect(slots(chart, 2, 0)).toEqual([
      ['C', 'Praise the'],
      ['G', 'Lord'],
    ])
  })

  it('marks a chord it cannot read for checking, where it was written', () => {
    expect(slotsToCheck(chart).map((slot) => [slot.written, slot.at])).toEqual([
      ['H7', { line: 13, column: 17 }],
    ])
  })

  it.each([
    ['a letter late in a one-syllable word', 'C     G', 'I am here', ['I am', 'here']],
    ['before a last consonant', 'C       G', 'one long year', ['one long', 'year']],
    ['a letter late in a longer word', 'C   G', 'morning', ['mor', 'ning']],
    ['between two syllables', 'C  G', 'morning', ['mor', 'ning']],
    ['before a silent e', 'C      G', 'coming home', ['coming', 'home']],
    ['before a silent e and a comma', 'C        G', 'coming home, now', ['coming', 'home, now']],
    ['a letter late in a Russian word', 'C     G', 'Я пою тебе', ['Я пою', 'тебе']],
    ['both on one syllable', 'C  G', 'year', ['yea', 'r']],
  ])('moves a chord to its syllable: %s', (_, chords, words, sung) => {
    const chart = readPastedChart(`${chords}\n${words}`)
    expect(chart.sections[0]?.lines[0]?.slots.map((slot) => slot.words)).toEqual(sung)
  })

  it('splits a word a chord stands inside with a hyphen', () => {
    const split = readPastedChart('G       C\nAmazing grace')
    expect(split.sections[0]?.lines[0]?.slots.map((slot) => [slot.words, slot.hyphen])).toEqual([
      ['Amazing', false],
      ['grace', false],
    ])
    const inside = readPastedChart('G   C\nAmazing grace')
    expect(inside.sections[0]?.lines[0]?.slots.map((slot) => [slot.words, slot.hyphen])).toEqual([
      ['Ama', true],
      ['zing grace', false],
    ])
  })

  it('gives words before any chord the song’s first chord', () => {
    const opening = readPastedChart('Hush, little baby\nD        A\nDon’t say a word')
    expect(slots(opening, 0, 0)).toEqual([['D', 'Hush, little baby']])
  })

  it('reads ChordPro’s braced directives and a chart with no sections', () => {
    const braced = readPastedChart('{key: Am}\nAm  E\nLa  la')
    expect(braced.key).toBe('Am')
    expect(braced.sections.map((section) => section.name)).toEqual([null])
  })

  it('takes a line of mostly words as words, though it opens with a chord’s letter', () => {
    const words = readPastedChart('A man walked by')
    expect(slots(words, 0, 0)).toEqual([['', 'A man walked by']])
  })
})

describe('a ChordPro chart', () => {
  const names = (chart: PastedChart) => chart.sections.map((section) => section.name)

  it('puts each chord written inside the words over the words after it', () => {
    const chart = readPastedChart('[G]Amazing [G7]grace, how [C]sweet the [G]sound')
    expect(slots(chart, 0, 0)).toEqual([
      ['G', 'Amazing'],
      ['G7', 'grace, how'],
      ['C', 'sweet the'],
      ['G', 'sound'],
    ])
  })

  it('splits a word exactly where the chord is written', () => {
    const line = readPastedChart('And Hal[C]le[G]lujah').sections[0]?.lines[0]
    expect(line?.slots.map(({ words, hyphen }) => [words, hyphen])).toEqual([
      ['And Halle', true],
      ['lujah', false],
    ])
  })

  it('reads a line of chords alone, with its repeats, and leaves notes to the player out', () => {
    const chart = readPastedChart('| [G] | [D/F#] [Em7] | [*slowly] x2')
    expect(slots(chart, 0, 0)).toEqual([
      ['G', ''],
      ['D/F#', ''],
      ['Em7', ''],
    ])
    expect(chart.sections[0]?.lines[0]?.times).toBe(2)
  })

  it.each([
    ['{soc}\n[C]La\n{eoc}\n[G]Then', ['chorus', null]],
    ['{start_of_verse: Verse 2}\n[C]La\n{end_of_verse}', ['Verse 2']],
    ['{start_of_bridge label="Middle"}\n[C]La', ['Middle']],
    ['{comment: Chorus}\n[C]La', ['Chorus']],
    ['{c: Play softly}\n[C]La', [null]],
  ])('%j has the sections %j', (text, expected) => {
    expect(names(readPastedChart(text))).toEqual(expected)
  })

  it('sings the chorus again where {chorus} stands', () => {
    const chart = readPastedChart('{soc}\n[C]La la\n{eoc}\n[G]Then\n{chorus}')
    expect(names(chart)).toEqual(['chorus', null, 'chorus'])
    expect(slots(chart, 2, 0)).toEqual([['C', 'La la']])
  })

  it('leaves out tablature, remarks and directives it has no use for', () => {
    const text = '# mine\n{t: Song}\n{textsize: 12}\n{sot}\ne|--0--|\n{eot}\n[C]La'
    const chart = readPastedChart(text)
    expect(chart.title).toBe('Song')
    expect(chart.sections.flatMap((section) => section.lines)).toHaveLength(1)
  })

  it('writes a checked chord inside its brackets', () => {
    const text = '[C]One [H7]two [G]three'
    const [slot] = slotsToCheck(readPastedChart(text))
    expect(slot && withSlotWritten(text, slot, 'Bm7b5')).toBe('[C]One [Bm7b5]two [G]three')
  })

  it('still takes a single letter in brackets for a section', () => {
    expect(names(readPastedChart('[A]\nC  G\n[B]\nF  G'))).toEqual(['A', 'B'])
  })
})

describe('a line of chords is told from a line of words', () => {
  it.each([
    'C6/9 Am7',
    'C7alt F',
    'CΔ7 F',
    'C7(b9) F7(#11)',
    'C7(♭9) F7(♯11)',
    '(Am) (E)',
    'D/C7',
    'Bm7b5 E7#9',
    'Csus F°7',
  ])('%s is chords, each one read', (line) => {
    const chart = readPastedChart(line)
    expect(chart.sections[0]?.lines[0]?.slots.every((slot) => slot.at !== null)).toBe(true)
    expect(slotsToCheck(chart)).toEqual([])
  })

  it.each([
    ['G7x9 C', ['G7x9']],
    ['Am7b11', ['Am7b11']],
  ])('%s is chords, with %j to check', (line, unread) => {
    expect(slotsToCheck(readPastedChart(line)).map((slot) => slot.written)).toEqual(unread)
  })

  it.each(['Go Go Go', 'Ah', 'Do Eh', 'A man', 'Come home', 'Am I alone', 'Dad Bad'])(
    '%s is words',
    (line) => {
      expect(slots(readPastedChart(line), 0, 0)).toEqual([['', line]])
    },
  )
})

describe('withSlotWritten', () => {
  it('writes a checked chord in place and keeps the columns after it', () => {
    const [slot] = slotsToCheck(readPastedChart(GRACE))
    if (!slot) throw new Error('no slot to check')
    const fixed = withSlotWritten(GRACE, slot, 'C6')
    expect(fixed.split('\n')[13]).toBe('G      G7        C6         G')
    expect(slotsToCheck(readPastedChart(fixed))).toEqual([])
  })

  it('takes a longer chord out of the spaces after it', () => {
    const text = 'G X  C\nHello there you'
    const [slot] = slotsToCheck(readPastedChart(text))
    if (!slot) throw new Error('no slot to check')
    expect(withSlotWritten(text, slot, 'Am7').split('\n')[0]).toBe('G Am7 C')
  })
})
