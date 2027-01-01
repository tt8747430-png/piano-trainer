import { describe, expect, it } from 'vitest'
import { MidiFileError, MidiFileTooLongError, readMidiFile } from './read-midi-file'
import { noteEvents, standardMidiFile, type TimedMidiEvent } from './standard-midi-file'

const notes = (channel: number) => noteEvents([{ key: 60, on: 0, off: 960, velocity: 80 }], channel)
const pedal = (channel: number, ...turns: readonly (readonly [number, number])[]) =>
  turns.map(([tick, value]): TimedMidiEvent => ({
    kind: 'control',
    channel,
    controller: 64,
    value,
    tick,
  }))
const track = (events: readonly TimedMidiEvent[]) => ({ events, end: 960 })

describe('the sustain pedal', () => {
  it.each([
    [
      'on a track of its own',
      [track(notes(0)), track(pedal(0, [0, 127], [480, 0]))],
      [[{ down: 0, up: 480 }]],
    ],
    [
      'for every part of its channel, and no other',
      [track([...notes(0), ...pedal(0, [0, 127], [480, 0])]), track(notes(0)), track(notes(1))],
      [[{ down: 0, up: 480 }], [{ down: 0, up: 480 }], []],
    ],
    [
      'once when two tracks repeat it, with its change on one tick',
      [
        track([...notes(0), ...pedal(0, [0, 127], [480, 0], [480, 127], [960, 0])]),
        track(pedal(0, [0, 127], [480, 0], [480, 127], [960, 0])),
      ],
      [
        [
          { down: 0, up: 480 },
          { down: 480, up: 960 },
        ],
      ],
    ],
    [
      'to the end of the file when nothing lifts it',
      [track(notes(0)), { events: pedal(0, [480, 127]), end: 480 }],
      [[{ down: 480, up: 960 }]],
    ],
  ])('is read %s', (_, tracks, expected) => {
    expect(readMidiFile(standardMidiFile(tracks)).parts.map(({ pedals }) => pedals)).toEqual(
      expected,
    )
  })
})

it.each([
  ['UTF-8', [0xd0, 0x9f, 0xd0, 0xb5, 0xd1, 0x81, 0xd0, 0xbd, 0xd1, 0x8f], 'Песня'],
  ['Windows-1251', [0xcf, 0xe5, 0xf1, 0xed, 0xff, 0x31], 'Песня1'],
  ['Windows-1252 with two accents in a row', [0x47, 0x72, 0xf6, 0xdf, 0x65], 'Größe'],
  ['Windows-1252', [0x46, 0xfc, 0x72, 0x20, 0x45, 0x6c, 0x69, 0x73, 0x65], 'Für Elise'],
])('reads a name written in %s', (_, name, expected) => {
  const plain = standardMidiFile([
    track([{ kind: 'name', text: 'x'.repeat(name.length), tick: 0 }, ...notes(0)]),
  ])
  const from = plain.indexOf('x'.charCodeAt(0))
  plain.set(name, from)

  expect(readMidiFile(plain).title).toBe(expected)
})

it('stops at the most notes asked for', () => {
  const many = standardMidiFile([
    track(
      noteEvents(
        Array.from({ length: 6 }, (_, i) => ({ key: 60 + i, on: 0, off: 960, velocity: 80 })),
        0,
      ),
    ),
  ])
  expect(readMidiFile(many, 6).parts[0]?.notes).toHaveLength(6)
  expect(() => readMidiFile(many, 5)).toThrow(MidiFileTooLongError)
})

describe('a file from another program', () => {
  const file = standardMidiFile([track(notes(0))])

  it('reads on past a chunk it does not know', () => {
    const unknown = [...new TextEncoder().encode('XFIH'), 0, 0, 0, 2, 7, 7]
    const bytes = Uint8Array.from([...file.subarray(0, 14), ...unknown, ...file.subarray(14)])
    expect(readMidiFile(bytes).parts).toEqual(readMidiFile(file).parts)
  })

  it('is refused when it counts no ticks in a quarter', () => {
    const bytes = file.slice()
    bytes.set([0, 0], 12)
    expect(() => readMidiFile(bytes)).toThrow(MidiFileError)
  })
})

it('keeps the slowest tempo a file can hold', () => {
  const slow = standardMidiFile([track([{ tick: 0, kind: 'tempo', quarters: 2.5 }, ...notes(0)])])
  expect(readMidiFile(slow).tempos[0]?.quarters).toBeCloseTo(3.58, 2)
})

it.each([
  ['both ended', [480, 960], 960],
  ['one end for the two', [480], 480],
])('gives a unison of two voices the length of its longer note: %s', (_, ends, off) => {
  const key = { channel: 0, key: 60 }
  const unison: TimedMidiEvent[] = [
    { ...key, kind: 'on', tick: 0, velocity: 60 },
    { ...key, kind: 'on', tick: 0, velocity: 80 },
    ...ends.map((tick): TimedMidiEvent => ({ ...key, kind: 'off', tick })),
  ]
  const [part] = readMidiFile(standardMidiFile([track(unison)])).parts
  expect(part?.notes).toEqual([{ key: 60, on: 0, off, velocity: 80 }])
})
