import { describe, expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { chordSymbol, keySymbol, midi, TICKS_PER_BEAT } from '@piano/music'
import {
  MIDI_DIVISION,
  noteEvents,
  standardMidiFile,
  type TimedMidiEvent,
} from '@/shared/lib/standard-midi-file'
import { readSong } from '../testing/read-song'
import { readMidiFile } from '@/shared/lib/read-midi-file'
import { songOfMidi } from './song-of-midi'

const MIDI_QUARTER = MIDI_DIVISION
const QUARTER = 10_080

type Played = readonly [key: number, on: number, off: number]

function track(
  name: string,
  notes: readonly Played[],
  { channel = 0, events = [] }: { channel?: number; events?: readonly TimedMidiEvent[] } = {},
) {
  const played = noteEvents(
    notes.map(([key, on, off]) => ({ key, on, off, velocity: 80 })),
    channel,
  )
  return {
    events: [{ kind: 'name' as const, text: name, tick: 0 }, ...events, ...played],
    end: Math.max(0, ...notes.map(([, , off]) => off), ...events.map((event) => event.tick)),
  }
}

function imported(tracks: ReturnType<typeof track>[], split = 60, chords = false) {
  const read = readSong(
    songOfMidi(readMidiFile(standardMidiFile(tracks)), 'song.mid', {
      split: midi(split),
      quantize: 'auto',
      chords,
    }),
  )
  const draft = readDraft(read.song.music)
  const hand = (notes: typeof draft.hands.rh) => notes.map((n) => n.midi).sort()
  const notes = [
    ...draft.staves.flatMap((staff) => staff.notes),
    ...draft.hands.rh,
    ...draft.hands.lh,
  ]
  return {
    leftOut: read.leftOut,
    draft,
    rh: hand(draft.hands.rh),
    lh: hand(draft.hands.lh),
    played: notes
      .map((n) => [n.midi, n.startTick, n.durationTicks])
      .sort((a, b) => (a[1] ?? 0) - (b[1] ?? 0) || (a[0] ?? 0) - (b[0] ?? 0)),
  }
}

const at = (quarters: number) => Math.round(quarters * MIDI_QUARTER)

describe('a MIDI import', () => {
  it.each([
    ['thirty-seconds', [0, 1 / 8, 1 / 4, 3 / 8, 1 / 2, 1]],
    ['triplets beside sixteenths', [0, 1 / 3, 2 / 3, 1, 5 / 4, 3 / 2, 7 / 4, 2]],
    ['a quintuplet', [0, 1 / 5, 2 / 5, 3 / 5, 4 / 5, 1, 3 / 2, 2]],
  ])('keeps %s that stand exactly where they are written', (_, onsets) => {
    const notes = onsets
      .slice(0, -1)
      .map((on, i): Played => [72 + i, at(on), at(onsets[i + 1] ?? 0)])
    const { played } = imported([track('Piano', notes)])
    expect(played).toEqual(
      onsets
        .slice(0, -1)
        .map((on, i) => [
          72 + i,
          Math.round(on * QUARTER),
          Math.round(((onsets[i + 1] ?? 0) - on) * QUARTER),
        ]),
    )
  })

  it('keeps a chord, overlapping notes and every onset and length', () => {
    const { leftOut, played } = imported([
      track('Soprano and Alto', [
        [72, 0, at(1)],
        [67, 0, at(1)],
        [74, at(1), at(2)],
        [65, at(1), at(3)],
        [77, at(3), at(4)],
      ]),
    ])

    expect(leftOut).toEqual({})
    expect(played).toEqual([
      [67, 0, QUARTER],
      [72, 0, QUARTER],
      [65, QUARTER, 2 * QUARTER],
      [74, QUARTER, QUARTER],
      [77, 3 * QUARTER, QUARTER],
    ])
  })

  it('keeps a short note before a rest at its written length', () => {
    const { played } = imported([
      track('Melody', [
        [72, 0, at(0.25)],
        [74, at(1), at(2)],
      ]),
    ])

    expect(played).toEqual([
      [72, 0, QUARTER / 4],
      [74, QUARTER, QUARTER],
    ])
  })

  it('keeps a note far shorter and softer than the rest', () => {
    const read = readSong(
      songOfMidi(
        readMidiFile(
          standardMidiFile([
            {
              events: [
                { kind: 'name', text: 'Melody', tick: 0 },
                ...noteEvents([{ key: 72, on: 0, off: at(1), velocity: 90 }], 0),
                ...noteEvents([{ key: 76, on: at(1), off: at(1) + 8, velocity: 4 }], 0),
              ],
              end: at(2),
            },
          ]),
        ),
        'song.mid',
      ),
    )
    const draft = readDraft(read.song.music)

    expect(draft.hands.rh.map((n) => [n.midi, n.startTick])).toContainEqual([76, QUARTER])
  })

  it('snaps a slightly uneven performance onto the beat', () => {
    const { played } = imported([
      track('Melody', [
        [72, 7, at(1) - 12],
        [74, at(1) - 9, at(2) + 5],
        [76, at(2) + 11, at(3) - 3],
      ]),
    ])

    expect(played).toEqual([
      [72, 0, QUARTER],
      [74, QUARTER, QUARTER],
      [76, 2 * QUARTER, QUARTER],
    ])
  })

  it('writes full eighths where a file lets each one go early', () => {
    const early = (on: number, key: number): Played => [key, at(on), at(on + 3 / 8)]
    const { played } = imported([track('Piano', [early(0, 72), early(1 / 2, 74), early(1, 76)])])
    expect(played.map(([, on, length]) => [on, length])).toEqual([
      [0, QUARTER / 2],
      [QUARTER / 2, QUARTER / 2],
      [QUARTER, QUARTER / 2],
    ])
  })

  it('snaps notes played in threes to triplets', () => {
    const third = MIDI_QUARTER / 3
    const early = [0, 3, -2, 2, -3, 1]
    const { played } = imported([
      track(
        'Melody',
        [72, 74, 76, 77, 76, 74].map((key, i): Played => [
          key,
          i * third + (early[i] ?? 0),
          (i + 1) * third - 4,
        ]),
      ),
    ])

    expect(played.map(([, start, length]) => [start, length])).toEqual(
      [0, 1, 2, 3, 4, 5].map((i) => [(i * QUARTER) / 3, QUARTER / 3]),
    )
  })

  it('splits one piano track between the hands at the chosen key', () => {
    const piano = () => [
      track('Piano', [
        [48, 0, at(1)],
        [57, 0, at(1)],
        [72, 0, at(1)],
      ]),
    ]

    expect(imported(piano())).toMatchObject({ rh: [72], lh: [48, 57] })
    expect(imported(piano(), 55)).toMatchObject({ rh: [57, 72], lh: [48] })
  })

  it('gives two piano tracks to the hands by register, whatever their notes cross', () => {
    const { rh, lh } = imported([
      track('Piano left hand', [
        [43, 0, at(1)],
        [64, at(1), at(2)],
      ]),
      track('Piano right hand', [
        [72, 0, at(1)],
        [76, at(1), at(2)],
      ]),
    ])

    expect({ rh, lh }).toEqual({ rh: [72, 76], lh: [43, 64] })
  })

  it('gives each of several tracks with no piano name its own staff, as a lead sheet', () => {
    const { draft } = imported([
      track('Soprano', [[72, 0, at(1)]]),
      track('Alto', [[67, 0, at(1)]]),
      track('Bass', [[48, 0, at(1)]]),
    ])

    expect(
      draft.staves.map((staff) => [staff.name, staff.clef, staff.notes.map((n) => n.midi)]),
    ).toEqual([
      ['Soprano', 'treble', [72]],
      ['Alto', 'treble', [67]],
      ['Bass', 'bass', [48]],
    ])
    expect(draft.leadSheet).toBe(true)
  })

  it.each([
    [['Violin I', 'Violoncello'], 2],
    [['Soprano', 'Bass'], 2],
    [['Флейта'], 1],
    [['Alto Sax 1', ''], 2],
    [['Melody', 'Bass'], 0],
    [['', ''], 0],
    [['Organ'], 0],
    [['Trumpet Voluntary'], 0],
  ])('gives the tracks %j %d staves of their own beside the piano', (names, staves) => {
    const { draft } = imported(names.map((name, i) => track(name, [[72 - i * 12, 0, at(1)]])))
    expect(draft.staves).toHaveLength(staves)
  })

  it.each([
    ['ten', 10],
    ['nine', 9],
    ['eleven', 11],
  ])('keeps the thirty-seconds beside %s notes in a quarter', (_, count) => {
    const even = (from: number, many: number) =>
      Array.from({ length: many }, (_, i): Played => [
        72 + i,
        at(from + i / many),
        at(from + (i + 1) / many),
      ])
    const { played } = imported([track('Piano', [...even(0, 8), ...even(1, 8), ...even(2, count)])])
    expect(played.slice(0, 16)).toEqual(
      [...even(0, 8), ...even(1, 8)].map(([key, on]) => [
        key,
        (on / MIDI_QUARTER) * QUARTER,
        QUARTER / 8,
      ]),
    )
    expect(new Set(played.slice(16).map(([, start]) => start)).size).toBe(count)
  })

  it.each([
    ['in the quarter it starts in', 0.125, 2 / 9, 0.25],
    ['in a later quarter nothing starts in', 0.25, 1 + 2 / 9, 1.25],
  ])('writes no end among nine for a note let go %s', (_, on, off, end) => {
    const nine = Array.from({ length: 9 }, (_, i): Played => [
      72 + i,
      at(4 + i / 9),
      at(4 + (i + 1) / 9),
    ])
    const { played } = imported([track('Piano', [[60, at(on), at(off)], ...nine])])
    expect(played[0]).toEqual([60, on * QUARTER, (end - on) * QUARTER])
    expect(played).toHaveLength(10)
  })

  it('writes a single note struck a ninth early at the nearest plain place', () => {
    const quarters = [0, 1, 2, 3].map((quarter): Played => [72, at(quarter), at(quarter + 1)])
    const { played } = imported([track('Piano', [...quarters, [60, at(4 - 1 / 9), at(5)]])])
    expect(played.at(-1)).toEqual([60, 3.875 * QUARTER, 1.125 * QUARTER])
  })

  it('keeps the longer of two notes struck together on one key', () => {
    const { played } = imported([
      track('Piano right', [[72, 0, at(1)]]),
      track('Piano left', [[72, 0, at(2)]], { channel: 1 }),
      track('Piano more', [
        [72, 0, at(1)],
        [72, 0, at(4)],
      ]),
    ])
    expect(played.map(([, , length]) => length).toSorted((a = 0, b = 0) => a - b)).toEqual([
      QUARTER,
      2 * QUARTER,
      4 * QUARTER,
    ])
  })

  it('keeps the time signature, and a change of it on a bar line as a new section', () => {
    const { draft } = imported([
      track('Melody', [[72, 0, at(10)]], {
        events: [
          { kind: 'time', count: 3, unit: 4, click: 24, tick: 0 },
          { kind: 'time', count: 4, unit: 4, click: 24, tick: at(6) },
        ],
      }),
    ])

    expect(draft.meter).toBe('3/4')
    expect(draft.sections.map((section) => section.systems[0]?.[0]?.meterChange?.meter)).toEqual([
      undefined,
      '4/4',
    ])
    expect(draft.sections.map((section) => section.systems.flat().length)).toEqual([2, 1])
  })

  it('places a key change where the notes move to a new key, when the file names no key', () => {
    const chords = (roots: number[][], from: number) =>
      roots.flatMap((keys, bar) =>
        keys.map((key): [number, number, number] => [
          key,
          at(from + bar * 4),
          at(from + bar * 4 + 4),
        ]),
      )
    const inC = [
      [48, 64, 67, 72],
      [53, 65, 69, 72],
      [55, 62, 67, 71],
      [48, 64, 67, 72],
    ]
    const inAb = [
      [44, 63, 68, 72],
      [49, 65, 68, 73],
      [51, 63, 67, 70],
      [44, 63, 68, 72],
    ]
    const { draft } = imported([
      track('Piano', [...chords([...inC, ...inC], 0), ...chords([...inAb, ...inAb], 32)]),
    ])
    const bars = draft.sections.flatMap((section) => section.systems.flat())
    expect(keySymbol(draft.key)).toBe('C')
    expect(
      bars.flatMap((bar, i) => (bar.keyChange ? [[i, keySymbol(bar.keyChange)]] : [])),
    ).toEqual([[8, 'A♭']])
  })

  it('places the file’s own key signatures at their bars', () => {
    const { draft } = imported([
      track(
        'Piano',
        [
          [60, 0, at(4)],
          [62, at(4), at(8)],
        ],
        {
          events: [
            { kind: 'key', fifths: 0, minor: false, tick: 0 },
            { kind: 'key', fifths: 2, minor: false, tick: at(4) },
          ],
        },
      ),
    ])
    const bars = draft.sections.flatMap((section) => section.systems.flat())
    expect(bars[1]?.keyChange && keySymbol(bars[1].keyChange)).toBe('D')
  })

  it('writes chord symbols from the notes when asked, one per change', () => {
    const { draft } = imported(
      [
        track('Piano', [
          [48, 0, at(4)],
          [52, 0, at(4)],
          [55, 0, at(4)],
          [53, at(4), at(8)],
          [57, at(4), at(8)],
          [60, at(4), at(8)],
        ]),
      ],
      60,
      true,
    )
    const bars = draft.sections.flatMap((section) => section.systems.flat())
    expect(
      bars.slice(0, 2).map((bar) => bar.chords.map((each) => chordSymbol(each.chord))),
    ).toEqual([['C'], ['F']])
  })

  it('writes no chord symbols unless asked', () => {
    const { draft } = imported([
      track('Piano', [
        [48, 0, at(4)],
        [52, 0, at(4)],
        [55, 0, at(4)],
      ]),
    ])
    expect(
      draft.sections.flatMap((section) => section.systems.flat()).flatMap((bar) => bar.chords),
    ).toEqual([])
  })

  it('ends the bar where a time change falls inside it, as an irregular bar, as Dorico does', () => {
    const { leftOut, draft } = imported([
      track('Melody', [[72, 0, at(8)]], {
        events: [
          { kind: 'time', count: 4, unit: 4, click: 24, tick: 0 },
          { kind: 'time', count: 3, unit: 4, click: 24, tick: at(5) },
        ],
      }),
    ])

    expect(leftOut).toEqual({})
    const bars = draft.sections.flatMap((section) => section.systems.flat())
    expect(bars.slice(0, 3).map((bar) => bar.ticks / TICKS_PER_BEAT)).toEqual([4, 1, 3])
    expect(bars[2]?.meterChange?.meter).toBe('3/4')
  })

  it('writes a time signature the app has no meter for (27/16) as irregular bars, then returns', () => {
    const { leftOut, draft } = imported([
      track('Melody', [[72, 0, at(20)]], {
        events: [
          { kind: 'time', count: 12, unit: 8, click: 24, tick: 0 },
          { kind: 'time', count: 27, unit: 16, click: 24, tick: at(6) },
          { kind: 'time', count: 12, unit: 8, click: 24, tick: at(6 + 6.75) },
        ],
      }),
    ])

    expect(leftOut).toEqual({})
    const bars = draft.sections.flatMap((section) => section.systems.flat())
    const quarters = (ticks: number) => (ticks / TICKS_PER_BEAT) * 1.5
    expect(bars.slice(0, 3).map((bar) => quarters(bar.ticks))).toEqual([6, 6.75, 6])
  })

  it('keeps a change from simple to compound time, every eighth as long as before', () => {
    const { leftOut, draft, played } = imported([
      track(
        'Melody',
        [
          [72, 0, at(1)],
          [74, at(5), at(6)],
          [76, at(6), at(6.5)],
          [77, at(7.5), at(9)],
        ],
        {
          events: [
            { kind: 'time', count: 3, unit: 4, click: 24, tick: 0 },
            { kind: 'time', count: 6, unit: 8, click: 36, tick: at(6) },
          ],
        },
      ),
    ])

    expect(leftOut).toEqual({})
    expect(draft.meter).toBe('3/4')
    expect(draft.sections.map((section) => section.systems[0]?.[0]?.meterChange?.meter)).toEqual([
      undefined,
      '[3+3]/8',
    ])
    expect(draft.sections.map((section) => section.systems.flat().length)).toEqual([2, 1])
    expect(played).toEqual([
      [72, 0, QUARTER],
      [74, 5 * QUARTER, QUARTER],
      [76, 6 * QUARTER, QUARTER / 2],
      [77, 7.5 * QUARTER, 1.5 * QUARTER],
    ])
  })

  it('reads one short bar before the lasting time signature as an upbeat', () => {
    const { draft, played } = imported([
      track(
        'Melody',
        [
          [67, 0, at(1)],
          [72, at(1), at(4)],
          [74, at(4), at(7)],
        ],
        {
          events: [
            { kind: 'time', count: 1, unit: 4, click: 24, tick: 0 },
            { kind: 'time', count: 3, unit: 4, click: 24, tick: at(1) },
          ],
        },
      ),
    ])

    expect(draft.meter).toBe('3/4')
    expect(draft.sections).toHaveLength(1)
    const bars = draft.sections.flatMap((section) => section.systems.flat())
    expect(bars.map((bar) => bar.ticks / TICKS_PER_BEAT)).toEqual([1, 3, 3])
    expect(bars.map((bar) => bar.meterChange)).toEqual([undefined, undefined, undefined])
    expect(played).toEqual([
      [67, 0, QUARTER],
      [72, QUARTER, 3 * QUARTER],
      [74, 4 * QUARTER, 3 * QUARTER],
    ])
  })

  it('reads the short last bar that completes an upbeat as part of the same section', () => {
    const { draft } = imported([
      track(
        'Melody',
        [
          [67, 0, at(1)],
          [72, at(1), at(4)],
          [74, at(4), at(6)],
        ],
        {
          events: [
            { kind: 'time', count: 1, unit: 4, click: 24, tick: 0 },
            { kind: 'time', count: 3, unit: 4, click: 24, tick: at(1) },
            { kind: 'time', count: 2, unit: 4, click: 24, tick: at(4) },
          ],
        },
      ),
    ])
    expect(draft.sections).toHaveLength(1)
    const bars = draft.sections.flatMap((section) => section.systems.flat())
    expect(bars.map((bar) => bar.ticks / TICKS_PER_BEAT)).toEqual([1, 3, 2])
  })

  it.each([
    ['an eighth before 6/8', 1, 8, 6, 8],
    ['three eighths before 4/4', 3, 8, 4, 4],
  ])('reads %s as an upbeat', (_, count, unit, fullCount, fullUnit) => {
    const short = (count * 4) / unit
    const { draft } = imported([
      track('Melody', [[72, 0, at(short + 6)]], {
        events: [
          { kind: 'time', count, unit, click: 24, tick: 0 },
          { kind: 'time', count: fullCount, unit: fullUnit, click: 24, tick: at(short) },
        ],
      }),
    ])
    expect(draft.meter).toBe(`${fullCount}/${fullUnit}`)
    expect(draft.sections).toHaveLength(1)
  })

  it('joins the two parts of a bar that a repeat with an upbeat divides', () => {
    const times = [
      [1, 4, 0],
      [3, 4, 1],
      [2, 4, 7],
      [1, 4, 9],
      [3, 4, 10],
      [2, 4, 16],
    ] as const
    const { draft } = imported([
      track('Melody', [[72, 0, at(18)]], {
        events: times.map(([count, unit, tick]) => ({
          kind: 'time',
          count,
          unit,
          click: 24,
          tick: at(tick),
        })),
      }),
    ])
    const bars = draft.sections.flatMap((section) => section.systems.flat())
    expect(draft.meter).toBe('3/4')
    expect(bars.map((bar) => bar.ticks / TICKS_PER_BEAT)).toEqual([1, 3, 3, 3, 3, 3, 2])
  })

  it('keeps two time signatures that alternate from the first bar', () => {
    const { draft } = imported([
      track('Melody', [[72, 0, at(10)]], {
        events: [
          { kind: 'time', count: 2, unit: 4, click: 24, tick: 0 },
          { kind: 'time', count: 3, unit: 4, click: 24, tick: at(2) },
          { kind: 'time', count: 2, unit: 4, click: 24, tick: at(5) },
          { kind: 'time', count: 3, unit: 4, click: 24, tick: at(7) },
        ],
      }),
    ])
    expect(draft.meter).toBe('2/4')
    expect(draft.sections).toHaveLength(4)
  })

  it('keeps two compound bars before simple time', () => {
    const { leftOut, draft, played } = imported([
      track(
        'Melody',
        [
          [67, 0, at(3)],
          [72, at(3), at(4)],
          [74, at(4), at(6)],
        ],
        {
          events: [
            { kind: 'time', count: 3, unit: 8, click: 36, tick: 0 },
            { kind: 'time', count: 3, unit: 4, click: 24, tick: at(3) },
          ],
        },
      ),
    ])

    expect(leftOut).toEqual({})
    expect(draft.meter).toBe('[3]/8')
    expect(draft.sections.map((section) => section.systems[0]?.[0]?.meterChange?.meter)).toEqual([
      undefined,
      '3/4',
    ])
    expect(played).toEqual([
      [67, 0, 3 * QUARTER],
      [72, 3 * QUARTER, QUARTER],
      [74, 4 * QUARTER, 2 * QUARTER],
    ])
  })

  it('takes the opening tempo and marks a later change on the bar it starts', () => {
    const { draft } = imported([
      track(
        'Melody',
        [
          [72, 0, at(4)],
          [74, at(4), at(8)],
        ],
        {
          events: [
            { kind: 'tempo', quarters: 90, tick: 0 },
            { kind: 'tempo', quarters: 120, tick: at(4) },
          ],
        },
      ),
    ])

    expect(draft.tempo).toBe(90)
    expect(
      draft.sections.flatMap((section) => section.systems.flat()).map((bar) => bar.tempoChanges),
    ).toEqual([undefined, [{ tempo: 120 }]])
  })

  it('marks each change inside a bar at its beat', () => {
    const { draft } = imported([
      track(
        'Melody',
        [
          [72, 0, at(2)],
          [74, at(2), at(4)],
        ],
        {
          events: [
            { kind: 'tempo', quarters: 90, tick: 0 },
            { kind: 'tempo', quarters: 120, tick: at(2) },
            { kind: 'tempo', quarters: 100, tick: at(3) },
          ],
        },
      ),
    ])

    expect(draft.sections[0]?.systems[0]?.[0]?.tempoChanges).toEqual([
      { tempo: 120, at: 2 * TICKS_PER_BEAT },
      { tempo: 100, at: 3 * TICKS_PER_BEAT },
    ])
  })

  it('keeps the sustain pedal', () => {
    const { draft } = imported([
      track('Piano', [[60, 0, at(4)]], {
        events: [
          { kind: 'control', channel: 0, controller: 64, value: 127, tick: 0 },
          { kind: 'control', channel: 0, controller: 64, value: 0, tick: at(2) },
        ],
      }),
    ])

    expect(draft.pedal).toEqual([
      { tick: 0, kind: 'down' },
      { tick: 2 * QUARTER, kind: 'up' },
    ])
  })

  it('reports drum notes as left out and keeps the rest', () => {
    const { leftOut, played } = imported([
      track('Melody', [[72, 0, at(1)]]),
      track(
        'Drums',
        [
          [36, 0, at(1)],
          [38, at(1), at(2)],
        ],
        { channel: 9 },
      ),
    ])

    expect(leftOut).toEqual({ notes: 2 })
    expect(played).toEqual([[72, 0, QUARTER]])
  })

  it('refuses a file with no notes as not a score', () => {
    const empty = standardMidiFile([track('Nothing', [])])

    expect(songOfMidi(readMidiFile(empty), 'empty.mid')).toEqual({
      ok: false,
      problem: 'not-a-score',
    })
  })
})
