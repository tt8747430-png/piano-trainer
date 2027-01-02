import { describe, expect, it } from 'vitest'
import { chordSymbol, parseKey } from '@piano/music'
import {
  keyOfPastedChart,
  readPastedChart,
  slotsToCheck,
  withSlotWritten,
  type PastedChart,
} from './pasted-chart'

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
G      G7        G1         G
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

  it.each([
    ['BPM: 72', { tempo: '72' }],
    ['72 bpm', { tempo: '72' }],
    ['♩ = 96', { tempo: '96' }],
    ['Capo on 3rd fret', { capo: '3rd fret' }],
    ['Capo 2', { capo: '2' }],
    ['(Tuned 1/2 step down)', { tuning: '1/2 step down' }],
    ['Full step down', { tuning: 'Full step down' }],
  ])('takes the line %j for what it says, not for words', (line, said) => {
    const bare = readPastedChart(`${line}\nC\nla`)
    expect(bare).toMatchObject(said)
    expect(bare.title).toBeUndefined()
    expect(slots(bare, 0, 0)).toEqual([['C', 'la']])
  })

  it.each([
    ['[Chorus] (x2)', 2],
    ['[Chorus] 2x', 2],
    ['[Chorus x2]', 2],
    ['[Chorus (2x)]', 2],
    ['[Chorus] x0', 1],
    ['Chorus (2x):', 2],
    ['(Chorus)', 1],
    ['**Chorus**', 1],
    ['<Chorus> x3', 3],
  ])('reads %j as the head of a chorus', (head, times) => {
    const { sections } = readPastedChart(`${head}\nC  G\nla la`)
    expect(sections.map((section) => [section.name, section.times])).toEqual([['Chorus', times]])
  })

  it.each(['[Am]\n[G]Hello', '[A]\n[G]Hello', '[D/F#]\nC  G\nla la'])(
    'plays the chord that stands alone in brackets in %j',
    (text) => {
      const [section] = readPastedChart(text).sections
      expect(section?.name).toBeNull()
      expect(section?.lines).toHaveLength(2)
    },
  )

  it.each(['A', 'A2', 'B'])('keeps [%s] over chord lines as the name of a section', (name) => {
    expect(readPastedChart(`[${name}]\nC  G\nla la`).sections.map((each) => each.name)).toEqual([
      name,
    ])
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
      ['G1', { line: 13, column: 17 }],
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
    ['both on one syllable', 'C  G', 'year', ['year', '']],
    [
      'both on one syllable, the words going on',
      'C   G   D',
      'Light the way',
      ['Light', '', 'the way'],
    ],
    ['two on a word’s first syllable', 'C G   D', 'streaming', ['strea', '', 'ming']],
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

  it.each([
    ['Evening Walk\n\nVerse\nG  D\nWalking home', 'Evening Walk', undefined, ['Verse']],
    ['\nEvening Walk\nKey: G\n\nG  D\nWalking home', 'Evening Walk', undefined, [null]],
    [
      'Evening Walk\nAnn Miller\n\n[Verse]\nG  D\nWalking home',
      'Evening Walk',
      'Ann Miller',
      ['Verse'],
    ],
    ['Evening Walk\n\n[G]Walking [D]home', 'Evening Walk', undefined, [null]],
    ['Walking home\nat night\n\nG  D\nStars are bright', undefined, undefined, [null]],
    ['Walking home at night', undefined, undefined, [null]],
  ])(
    'takes the lines standing alone at the top for the title and artist: %j',
    (text, title, artist, names) => {
      const titled = readPastedChart(text)
      expect([titled.title, titled.artist]).toEqual([title, artist])
      expect(titled.sections.map((section) => section.name)).toEqual(names)
    },
  )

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
    const text = '[C]One [G1]two [G]three'
    const [slot] = slotsToCheck(readPastedChart(text))
    expect(slot && withSlotWritten(text, slot, 'Bm7b5')).toBe('[C]One [Bm7b5]two [G]three')
  })

  it('still takes a single letter in brackets for a section', () => {
    expect(names(readPastedChart('[A]\nC  G\n[B]\nF  G'))).toEqual(['A', 'B'])
  })
})

describe('a section named without brackets', () => {
  it.each([
    ['Verse 1:\nC\nla', ['Verse 1']],
    ['CHORUS\nC\nla', ['CHORUS']],
    ['Pre-Chorus:\nC\nla', ['Pre-Chorus']],
    ['Припев:\nC\nля', ['Припев']],
    ['1 куплет\nC\nля', ['куплет 1']],
    ['2-й куплет:\nC\nля', ['куплет 2']],
    ['[2nd Verse]\nC\nla', ['Verse 2']],
    ['Break my heart\nC\nla', [null]],
    ['C\nBridge', [null]],
  ])('%j opens %j', (text, names) => {
    expect(readPastedChart(text).sections.map((section) => section.name)).toEqual(names)
  })

  it('may have its chords on the same line', () => {
    const text = 'Intro: C  G1  Am'
    const chart = readPastedChart(text)
    expect(chart.sections[0]?.name).toBe('Intro')
    expect(slots(chart, 0, 0)?.map(([written]) => written)).toEqual(['C', 'G1', 'Am'])
    const [slot] = slotsToCheck(chart)
    expect(slot && withSlotWritten(text, slot, 'B7')).toBe('Intro: C  B7  Am')
  })

  it('is played again where its name stands alone', () => {
    const chart = readPastedChart('Chorus:\nC\nla\nVerse:\nG\nlo\nChorus x2\n\nOutro:')
    expect(chart.sections.map(({ name, times }) => [name, times])).toEqual([
      ['Chorus', 1],
      ['Verse', 1],
      ['Chorus', 2],
    ])
    expect(slots(chart, 2, 0)).toEqual([['C', 'la']])
  })
})

describe('a chart in the German and Russian way', () => {
  const read = (text: string) => slots(readPastedChart(text), 0, 0)?.map(([symbol]) => symbol)

  it('has H for B, and then B for B flat', () => {
    expect(read('H7  Em  B  D/H  Bb')).toEqual(['B7', 'Em', 'B♭', 'D/B', 'B♭'])
    expect(read('[Hm]One [B]two')).toEqual(['Bm', 'B♭'])
  })

  it('keeps B as B where no H is written', () => {
    expect(read('B7  Em')).toEqual(['B7', 'Em'])
  })
})

describe('bars written as bars', () => {
  it.each([
    ['|C |G |Am |F |', ['C', 'G', 'Am', 'F'], 1],
    ['|C|G|', ['C', 'G'], 1],
    ['|| C . . . | G . . . ||', ['C', 'G'], 1],
    ['|: C | G :|', ['C', 'G'], 2],
    ['C  G  (x3)', ['C', 'G'], 3],
    ['C  G  2x', ['C', 'G'], 2],
    ['| C | % | G | % |', ['C', 'C', 'G', 'G'], 1],
    ['C  N.C.  %', ['C', 'N.C.', 'N.C.'], 1],
    ['| C G | % | F |', ['C', 'G', 'C', 'G', 'F'], 1],
    ['| C G | % | % |', ['C', 'G', 'C', 'G', 'C', 'G'], 1],
    ['| [C] [G] | [%] | [F] |', ['C', 'G', 'C', 'G', 'F'], 1],
    ['[C]la [%]la', ['C', 'C'], 1],
  ])('%j has the bars %j, %i times', (text, written, times) => {
    const chart = readPastedChart(text)
    expect(slots(chart, 0, 0)?.map(([each]) => each)).toEqual(written)
    expect(chart.sections[0]?.lines[0]?.times).toBe(times)
    expect(slotsToCheck(chart)).toEqual([])
  })

  it('repeats the last bar of the line above', () => {
    const chart = readPastedChart('C  G\nla la\n%  Am\nlo lo')
    expect(slots(chart, 0, 1)).toEqual([
      ['G', 'lo'],
      ['Am', 'lo'],
    ])
  })

  it('repeats every chord of the last bar of the line above', () => {
    const chart = readPastedChart('| C | G Am |\nla la la\n| % | F |\nlo lo')
    expect(slots(chart, 0, 1)?.map(([each]) => each)).toEqual(['G', 'Am', 'F'])
  })

  it('asks once about a chord it cannot read, and not about the bar that repeats it', () => {
    const chart = readPastedChart('C  G  Xq7  %')
    expect(slotsToCheck(chart).map((slot) => slot.written)).toEqual(['Xq7'])
  })
})

describe('what stands between the chords', () => {
  it.each([
    ['C - G - Am – F', ['C', 'G', 'Am', 'F']],
    ['C  G*  Am**', ['C', 'G', 'Am']],
    ['C  N.C.  G', ['C', 'N.C.', 'G']],
  ])('%j has the chords %j, none to check', (text, written) => {
    const chart = readPastedChart(text)
    expect(slots(chart, 0, 0)?.map(([each]) => each)).toEqual(written)
    expect(slotsToCheck(chart)).toEqual([])
  })

  it.each([
    [
      'C  N.C.  G\nla la   lo',
      [
        ['C', 'la la'],
        ['N.C.', ''],
        ['G', 'lo'],
      ],
    ],
    [
      'N.C.  C\nOh    my',
      [
        ['N.C.', ''],
        ['C', 'Oh my'],
      ],
    ],
    [
      '[C]La [N.C.]la [G]lo',
      [
        ['C', 'La la'],
        ['N.C.', ''],
        ['G', 'lo'],
      ],
    ],
    ['C\nla\nN.C.\nlo', [['C', 'lo']]],
    ['C\nla\n\nN.C.', [['N.C.', '']]],
    ['C\nla\n[N.C.]', [['N.C.', '']]],
  ])('keeps the bar without a chord in %j, its words on a chord', (text, last) => {
    const chart = readPastedChart(text)
    expect(chart.sections).toHaveLength(1)
    expect(slots(chart, 0, (chart.sections[0]?.lines.length ?? 0) - 1)).toEqual(last)
    expect(slotsToCheck(chart)).toEqual([])
  })

  it('is left out when it is tablature', () => {
    const chart = readPastedChart('e|--0--2--|\nB|-1h3--3b-|\nC  G\nla la')
    expect(chart.sections.flatMap((section) => section.lines)).toHaveLength(1)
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

describe('a chart laid out with tabs', () => {
  const text = 'C\tF\tH7\tAm\tG\nSee\tthe\tsun\tand\tme'
  const [line] = readPastedChart(text).sections[0]?.lines ?? []

  it('puts each chord over the word it stands above', () => {
    expect(line?.slots.map(({ written, words }) => [written, words])).toEqual([
      ['C', 'See'],
      ['F', 'the'],
      ['H7', 'sun'],
      ['Am', 'and'],
      ['G', 'me'],
    ])
  })

  it('corrects the chord that was tapped', () => {
    const slot = line?.slots[2]
    expect(slot && withSlotWritten(text, slot, 'E7')).toBe('C   F   E7  Am  G\nSee the sun and me')
  })
})

it.each([
  ['Key: B\n\n[Verse]\nB Es F H', 'Bb'],
  ['Key: B\n\n[Verse]\nB E F#', 'B'],
  ['Key: Hm\n\n[Verse]\nHm G A', 'Bm'],
  ['Key: H\n\n[Verse]\nE F#', 'B'],
])('reads the key of %j in the naming of its chords', (text, key) => {
  expect(keyOfPastedChart(readPastedChart(text))).toEqual(parseKey(key))
})
