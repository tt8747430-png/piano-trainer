import { describe, expect, it } from 'vitest'
import { barPrints, barsOfLine, musicPrintsOf } from './bar-prints'
import { changesRenumbered } from './changes-renumbered'
import { changesApplied, changesBetween, flowsOf } from './music-changes'

interface Written {
  readonly chords: string
  readonly tune?: string
  readonly more?: Readonly<Record<string, unknown>>
}

const song = ({ chords, tune, more = {} }: Written, id = 'f1') => ({
  flows: [
    {
      id,
      music: {
        key: 'C',
        meter: '4/4',
        tempo: 80,
        pattern: 'r1',
        lines: chords.split(' / '),
        ...(tune === undefined ? {} : { staves: [{ name: 'Voice', notes: bars(tune) }] }),
        ...more,
      },
    },
  ],
})

const LATER = { sign: { x: 8, y: 0 } }

const bars = (notes: string): string =>
  notes
    .split(' ')
    .map((note) => `${note}/4`)
    .join(' | ')

function followed(original: object, version: object, edited: object) {
  const changes = changesRenumbered(changesBetween(original, version), barPrints(original), edited)
  const flow = flowsOf(changesApplied(edited, changes))[0]?.music
  return { changes, flow }
}

const tuneOf = (flow: Readonly<Record<string, unknown>> | undefined): unknown => flow?.staves

describe('a version whose original gained or lost bars', () => {
  const ORIGINAL = song({ chords: '{verse} C C C C', tune: 'C4 D4 E4 F4' })

  it.each([
    {
      name: 'keeps its one chord when a bar is added at the end',
      version: { chords: '{verse} C Am C C', tune: 'C4 D4 E4 F4' },
      edited: { chords: '{verse} C C C C G', tune: 'C4 D4 E4 F4 G4' },
      reads: { chords: '{verse} C Am C C G', tune: 'C4 D4 E4 F4 G4' },
    },
    {
      name: 'keeps its own first bar when the original loses its third',
      version: { chords: '{verse} G C C C C', tune: 'B3 C4 D4 E4 F4' },
      edited: { chords: '{verse} C C C', tune: 'C4 D4 F4' },
      reads: { chords: '{verse} G C C C', tune: 'B3 C4 D4 F4' },
    },
    {
      name: 'keeps its change of bar 1 on that bar when a bar comes before it',
      version: { chords: '{verse} C C C C', tune: 'C5 D4 E4 F4' },
      edited: { chords: '{verse} Am C C C C', tune: 'A3 C4 D4 E4 F4' },
      reads: { chords: '{verse} Am C C C C', tune: 'A3 C5 D4 E4 F4' },
    },
    {
      name: 'leaves out a bar it had taken out itself',
      version: { chords: '{verse} C C C', tune: 'C4 E4 F4' },
      edited: { chords: '{verse} Am C C C C', tune: 'A3 C4 D4 E4 F4' },
      reads: { chords: '{verse} Am C C C', tune: 'A3 C4 E4 F4' },
    },
    {
      name: 'takes the original’s new line breaks with its own chord',
      version: { chords: '{verse} C C C Am', tune: 'C4 D4 E4 F4' },
      edited: { chords: '{verse} C C / C C', tune: 'C4 D4 E4 F4' },
      reads: { chords: '{verse} C C / C Am', tune: 'C4 D4 E4 F4' },
    },
  ])('$name', ({ version, edited, reads }) => {
    expect(followed(ORIGINAL, song(version), song(edited)).flow).toEqual(
      flowsOf(song(reads))[0]?.music,
    )
  })

  it('moves a changed staff with its staff when a staff comes above it', () => {
    const withFlute = song({
      chords: '{verse} C C C C',
      more: {
        staves: [
          { name: 'Flute', notes: bars('E5 E5 E5 E5') },
          { name: 'Voice', notes: bars('C4 D4 E4 F4') },
        ],
      },
    })
    const version = song({ chords: '{verse} C C C C', tune: 'C4 D4 G4 F4' })
    expect(tuneOf(followed(ORIGINAL, version, withFlute).flow)).toEqual([
      { name: 'Flute', notes: bars('E5 E5 E5 E5') },
      { name: 'Voice', notes: bars('C4 D4 G4 F4') },
    ])
  })

  it('reads a staff whose last note is held over the last barline', () => {
    const held = (first: string) => ({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C C C'],
      staves: [{ name: 'Voice', notes: `${first} | D4/8` }],
    })
    const whole = (music: object) => ({ flows: [{ id: 'f1', music }] })
    const { flow } = followed(
      whole(held('C4/4')),
      whole(held('C4/4(stacc)')),
      whole(held('C4/2 E4/2')),
    )
    expect(flow?.staves).toEqual([{ name: 'Voice', notes: 'C4/4(stacc) | D4/8' }])
  })

  it('rests a staff the original gained in the bars only the version has', () => {
    const { flow } = followed(
      ORIGINAL,
      song({ chords: '{verse} C C C C G', tune: 'C4 D4 E4 F4 G4' }),
      song({
        chords: '{verse} C C C C',
        more: {
          staves: [
            { name: 'Flute', notes: bars('C5 D5 E5 F5') },
            { name: 'Voice', notes: bars('C4 D4 E4 F4') },
          ],
        },
      }),
    )
    expect(flow?.staves).toEqual([
      { name: 'Flute', notes: 'C5/4 | D5/4 | E5/4 | F5/4 | r/4' },
      { name: 'Voice', notes: bars('C4 D4 E4 F4 G4') },
    ])
  })

  it('moves slurs and hairpins with their bars, and drops one on a bar now gone', () => {
    const span = (kind: string, from: number, to: number) => ({
      kind,
      from: { bar: from, beat: '0' },
      to: { bar: to, beat: '0' },
    })
    const spans = (...list: object[]) => ({
      staves: [{ notes: bars('C4 D4 E4 F4'), spans: list }],
      handSpans: { rh: list },
    })
    const original = song({
      chords: '{verse} C C C C',
      more: { staves: [{ notes: bars('C4 D4 E4 F4') }] },
    })
    const version = song({
      chords: '{verse} C C C C',
      more: spans(span('slur', 3, 4), span('hairpin', 2, 2)),
    })
    const edited = (notes: string, chords: string) =>
      song({ chords, more: { staves: [{ notes: bars(notes) }] } })
    const later = followed(original, version, edited('A3 C4 D4 E4 F4', '{verse} C C C C C')).flow
    const moved = [span('slur', 4, 5), span('hairpin', 3, 3)]
    expect(later).toMatchObject({ staves: [{ spans: moved }], handSpans: { rh: moved } })
    const cut = followed(original, version, edited('C4 D4 F4', '{verse} C C C')).flow
    expect(cut).toMatchObject({ staves: [{ spans: [span('hairpin', 2, 2)] }] })
  })

  it('moves an extra staff of its own with the bar it stands over', () => {
    const extra = (bar: number) => ({
      hand: 'rh',
      side: 'above',
      bars: [{ first: bar, last: bar }],
    })
    const version = (chords: string, notes: string, over: string, bar: number) =>
      song({
        chords,
        more: {
          staves: [
            { name: 'Voice', notes: bars(notes) },
            { extra: extra(bar), notes: over },
          ],
        },
      })
    const edited = song({ chords: '{verse} C C C C C', tune: 'A3 C4 D4 E4 F4' })
    const mine = version('{verse} C C C C', 'C4 D4 E4 F4', 'r/4 | r/4 | G5/4 | r/4', 2)
    expect(followed(ORIGINAL, mine, edited).flow).toEqual(
      flowsOf(version('{verse} C C C C C', 'A3 C4 D4 E4 F4', 'r/4 | r/4 | r/4 | G5/4 | r/4', 3))[0]
        ?.music,
    )
  })

  it('moves the labels of its own layout with the bars they stand in', () => {
    const laid = (written: Written, bar: number) => ({
      ...song(written),
      layouts: { score: { moves: { [`bar@${bar}`]: LATER } } },
    })
    const edited = song({ chords: '{verse} C C C C C', tune: 'A3 C4 D4 E4 F4' })
    const mine = laid({ chords: '{verse} C C C C', tune: 'C4 D4 E4 F4' }, 2)
    const { changes } = followed(ORIGINAL, mine, edited)
    expect(changesApplied(edited, changes)).toMatchObject({
      layouts: { score: { moves: { 'bar@3': LATER } } },
    })
  })

  it('moves its own pedal line with the bars, and the original’s with bars of its own', () => {
    const pedalled = (chords: string, tune: string, pedal?: string) =>
      song({ chords, tune, more: pedal === undefined ? {} : { pedal } })
    const own = pedalled('{verse} C C C C', 'C4 D4 E4 F4', 'down@4 up@8 down@12 up@16')
    const longer = pedalled('{verse} C C C C C C', 'A3 C4 D4 B3 E4 F4')
    expect(followed(ORIGINAL, own, longer).flow?.pedal).toBe('down@8 up@12 down@20 up@24')
    const shorter = pedalled('{verse} C C C', 'C4 E4 F4')
    expect(followed(ORIGINAL, own, shorter).flow?.pedal).toBe('down@8 up@12')
    const added = pedalled('{verse} C C C C C', 'A3 C4 D4 E4 F4')
    const edited = pedalled('{verse} C C C C', 'C4 D4 E4 F4', 'down@4 up@8')
    expect(followed(ORIGINAL, added, edited).flow?.pedal).toBe('down@8 up@12')
  })

  it('takes a bar or a staff added the same way in both only once', () => {
    const added = song({
      chords: '{verse} C F C C C',
      more: {
        staves: [
          { name: 'Flute', notes: bars('E5 F5 E5 E5 E5') },
          { name: 'Voice', notes: bars('C4 A4 D4 E4 F4') },
        ],
      },
    })
    expect(followed(ORIGINAL, added, added).flow).toEqual(flowsOf(added)[0]?.music)
    const further = song({ chords: '{verse} C G F C C C', tune: 'C4 G4 A4 D4 E4 F4' })
    const mine = song({ chords: '{verse} C F C C C', tune: 'C4 A4 D4 E4 F4' })
    expect(followed(ORIGINAL, mine, further).flow).toEqual(flowsOf(further)[0]?.music)
  })

  it('keeps its own pedal line when the line cannot be read', () => {
    const own = song({ chords: '{verse} C C C C', tune: 'C4 D4 E4 F4', more: { pedal: 'stamp@4' } })
    const longer = song({ chords: '{verse} C C C C C', tune: 'A3 C4 D4 E4 F4' })
    expect(followed(ORIGINAL, own, longer).flow?.pedal).toBe('stamp@4')
  })

  it('keeps its words, its lyrics and its piano at their staff when a staff comes above it', () => {
    const scored = (...names: string[]) =>
      song({
        chords: '{verse} C C C C',
        more: {
          staves: names.map((name) => ({
            name,
            notes: bars(name === 'Voice' ? 'C4 D4 E4 F4' : 'E5 E5 E5 E5'),
          })),
        },
      })
    const sung = (written: ReturnType<typeof scored>, on: number) => ({
      lyricsOn: on,
      pianoAt: on,
      flows: written.flows.map(({ id, music }) => ({
        id,
        music: { ...music, words: [{ on, verses: ['la la la la'] }] },
      })),
    })
    const edited = scored('Flute', 'Voice')
    const { changes } = followed(scored('Voice'), sung(scored('Voice'), 0), edited)
    expect(changesApplied(edited, changes)).toMatchObject(sung(edited, 1))
  })

  it('moves the signs of its own layout with their beat and their section', () => {
    const laid = (written: Written, moves: object) => ({
      ...song(written),
      layouts: { score: { moves } },
    })
    const original = song({ chords: '{verse} C C / {chorus} C C', tune: 'C4 D4 E4 F4' })
    const mine = laid(
      { chords: '{verse} C C / {chorus} C C', tune: 'C4 D4 E4 F4' },
      { 'tempo@60480': LATER, 'section@1': LATER },
    )
    const edited = song({
      chords: '{intro} C / {verse} C C / {chorus} C C',
      tune: 'A3 C4 D4 E4 F4',
    })
    const { changes } = followed(original, mine, edited)
    expect(changesApplied(edited, changes)).toMatchObject({
      layouts: { score: { moves: { 'tempo@100800': LATER, 'section@2': LATER } } },
    })
  })

  it('moves the labels of each movement with the bars of that movement alone', () => {
    const suite = (first: string, second: string, at?: number) => ({
      flows: [
        ...song({ chords: '{verse} C C C', tune: first }).flows,
        ...song({ chords: '{verse} C C C', tune: second }, 'f2').flows,
      ],
      ...(at === undefined
        ? {}
        : {
            layouts: {
              score: {
                moves: { 'bar@1': LATER },
                movements: { f2: { moves: { [`bar@${at}`]: LATER } } },
              },
            },
          }),
    })
    const original = suite('C4 D4 E4', 'F4 G4 A4')
    const edited = suite('C4 D4 E4', 'B3 F4 G4 A4')
    const { changes } = followed(original, suite('C4 D4 E4', 'F4 G4 A4', 1), edited)
    expect(changesApplied(edited, changes)).toMatchObject({
      layouts: suite('', '', 2).layouts,
    })
  })

  it('stays readable when a movement it renamed is gone, and gains a new one', () => {
    const movements = (...casts: { id: string; title?: string }[]) => ({
      flows: casts.map((cast) => ({ ...cast, music: flowsOf(ORIGINAL)[0]?.music ?? {} })),
    })
    const original = movements({ id: 'f1' }, { id: 'f2' })
    const version = movements({ id: 'f1', title: 'Kyrie' }, { id: 'f2' })
    const edited = movements({ id: 'f1' }, { id: 'f3' })
    const { changes } = followed(original, version, edited)
    expect(changesApplied(edited, changes)).toEqual(
      movements({ id: 'f1', title: 'Kyrie' }, { id: 'f3' }),
    )
  })

  it('follows prints that know a line only as a whole while that line is unchanged', () => {
    const version = song({ chords: '{verse} C Am C C', tune: 'C4 D4 E4 F4' })
    const prints = barPrints(ORIGINAL)
    const [line = []] = barPrints({
      flows: [{ id: 'f1', music: { staves: [{ notes: '{verse} C C C C' }] } }],
    }).f1?.staves ?? [[]]
    const whole = { f1: { ...prints.f1, lines: [line] } }
    const before = musicPrintsOf(whole)
    if (!before) throw new Error('Unreadable prints')
    const changes = changesBetween(ORIGINAL, version)
    const edited = song({ chords: '{verse} C C C C', tune: 'C4 D4 E4 G4' })
    expect(changesApplied(edited, changesRenumbered(changes, before, edited))).toEqual(
      song({ chords: '{verse} C Am C C', tune: 'C4 D4 E4 G4' }),
    )
  })
})

describe('the bars of a text as short prints', () => {
  it('read a line’s section apart from its bars, with each bar’s own marks', () => {
    expect(barsOfLine('{verse n=2} |: C "sun- " {meter=3/4} Am@3 :| G')).toEqual({
      head: '{verse n=2}',
      bars: ['|: C "sun- "', '{meter=3/4} Am@3 :|', 'G'],
    })
  })

  it('are one for each bar, and read back', () => {
    const prints = barPrints(song({ chords: '{verse} C C / C', tune: 'C4 D4 E4' }))
    expect(prints.f1?.lines.map((line) => line.length)).toEqual([3, 2])
    expect(prints.f1?.staves[0]).toHaveLength(3)
    expect(musicPrintsOf(JSON.parse(JSON.stringify(prints)))).toEqual(prints)
    expect(musicPrintsOf({ f1: { ...prints.f1, lines: ['flat'] } })).toBeNull()
    expect(musicPrintsOf({ f1: { ...prints.f1, lines: [['NOT A PRINT']] } })).toBeNull()
  })
})
