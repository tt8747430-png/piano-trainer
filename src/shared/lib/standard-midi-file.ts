export const MIDI_DIVISION = 480

const CLOCKS_PER_QUARTER = 24
const THIRTY_SECONDS_PER_QUARTER = 8
const RELEASE_VELOCITY = 64
const LONGEST_QUARTER = 0xffffff
const PRESSED = 64

type MidiEvent =
  | { readonly kind: 'name'; readonly text: string }
  | { readonly kind: 'time'; readonly count: number; readonly unit: number; readonly click: number }
  | { readonly kind: 'tempo'; readonly quarters: number }
  | { readonly kind: 'key'; readonly fifths: number; readonly minor: boolean }
  | { readonly kind: 'program'; readonly channel: number; readonly program: number }
  | { readonly kind: 'off'; readonly channel: number; readonly key: number }
  | {
      readonly kind: 'control'
      readonly channel: number
      readonly controller: number
      readonly value: number
    }
  | {
      readonly kind: 'on'
      readonly channel: number
      readonly key: number
      readonly velocity: number
    }

export type TimedMidiEvent = MidiEvent & { readonly tick: number }

export interface MidiTrack {
  readonly events: readonly TimedMidiEvent[]
  readonly end: number
}

export interface MidiNote {
  readonly key: number
  readonly on: number
  readonly off: number
  readonly velocity: number
}

const ORDER = {
  name: 0,
  time: 1,
  key: 2,
  tempo: 3,
  program: 4,
  off: 5,
  lifted: 6,
  pressed: 7,
  on: 8,
} as const
const orderOf = (event: MidiEvent): number =>
  event.kind !== 'control'
    ? ORDER[event.kind]
    : event.value >= PRESSED
      ? ORDER.pressed
      : ORDER.lifted

function variableLength(value: number): number[] {
  const bytes = [value & 0x7f]
  for (let rest = value >> 7; rest > 0; rest >>= 7) bytes.unshift((rest & 0x7f) | 0x80)
  return bytes
}

const bigEndian = (value: number, size: number): number[] =>
  Array.from({ length: size }, (_, i) => (value >> (8 * (size - 1 - i))) & 0xff)

const ascii = (text: string): number[] => [...text].map((char) => char.charCodeAt(0))

function eventBytes(event: MidiEvent): number[] {
  switch (event.kind) {
    case 'name': {
      const text = [...new TextEncoder().encode(event.text)]
      return [0xff, 0x03, ...variableLength(text.length), ...text]
    }
    case 'time':
      return [
        ...[0xff, 0x58, 0x04, event.count, Math.log2(event.unit)],
        ...[Math.round(CLOCKS_PER_QUARTER * event.click), THIRTY_SECONDS_PER_QUARTER],
      ]
    case 'tempo':
      return [
        0xff,
        0x51,
        0x03,
        ...bigEndian(Math.min(Math.round(60_000_000 / event.quarters), LONGEST_QUARTER), 3),
      ]
    case 'key':
      return [0xff, 0x59, 0x02, event.fifths & 0xff, event.minor ? 1 : 0]
    case 'program':
      return [0xc0 | event.channel, event.program]
    case 'off':
      return [0x80 | event.channel, event.key, RELEASE_VELOCITY]
    case 'control':
      return [0xb0 | event.channel, event.controller, event.value]
    case 'on':
      return [0x90 | event.channel, event.key, event.velocity]
  }
}

function trackChunk({ events, end }: MidiTrack): number[] {
  const bytes: number[] = []
  let last = 0
  for (const event of events.toSorted((a, b) => a.tick - b.tick || orderOf(a) - orderOf(b))) {
    bytes.push(...variableLength(event.tick - last), ...eventBytes(event))
    last = event.tick
  }
  bytes.push(...variableLength(Math.max(0, end - last)), 0xff, 0x2f, 0x00)
  return [...ascii('MTrk'), ...bigEndian(bytes.length, 4), ...bytes]
}

export function standardMidiFile(tracks: readonly MidiTrack[]): Uint8Array<ArrayBuffer> {
  const format = tracks.length === 1 ? 0 : 1
  const chunks = [
    [
      ...ascii('MThd'),
      ...bigEndian(6, 4),
      ...bigEndian(format, 2),
      ...bigEndian(tracks.length, 2),
      ...bigEndian(MIDI_DIVISION, 2),
    ],
    ...tracks.map(trackChunk),
  ]
  const file = new Uint8Array(chunks.reduce((length, chunk) => length + chunk.length, 0))
  let at = 0
  for (const chunk of chunks) {
    file.set(chunk, at)
    at += chunk.length
  }
  return file
}

export function noteEvents(notes: readonly MidiNote[], channel: number): TimedMidiEvent[] {
  const struck = new Map<MidiNote, number>()
  const next = new Map<MidiNote, number>()
  const ends = new Map<MidiNote, number>()
  const byKey = notes.toSorted((a, b) => a.key - b.key || a.on - b.on)
  byKey.forEach((note, i) => {
    const before = byKey[i - 1]
    const again = before?.key === note.key
    struck.set(note, Math.max(note.on, again ? (struck.get(before) ?? 0) + 1 : 0))
    if (again) next.set(before, struck.get(note) ?? 0)
    ends.set(note, Math.max(note.off, again ? (ends.get(before) ?? 0) : 0))
  })
  return notes.flatMap((note): TimedMidiEvent[] => {
    const on = struck.get(note) ?? note.on
    const off = Math.min(Math.max(ends.get(note) ?? note.off, on + 1), next.get(note) ?? Infinity)
    return [
      { tick: on, kind: 'on', channel, key: note.key, velocity: note.velocity },
      { tick: off, kind: 'off', channel, key: note.key },
    ]
  })
}
