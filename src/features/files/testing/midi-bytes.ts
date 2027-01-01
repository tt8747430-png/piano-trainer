type TimedBytes = readonly [tick: number, ...bytes: readonly number[]]

const bigEndian = (value: number, size: number) =>
  Array.from({ length: size }, (_, i) => (value >> (8 * (size - 1 - i))) & 0xff)

const letters = (text: string) => [...text].map((char) => char.charCodeAt(0))

const META = { name: 0x03, lyric: 0x05, marker: 0x06 } as const

export const said = (kind: keyof typeof META, tick: number, text: string): TimedBytes => [
  tick,
  0xff,
  META[kind],
  text.length,
  ...letters(text),
]

export const tempoAt = (tick: number, quarters: number): TimedBytes => [
  tick,
  0xff,
  0x51,
  3,
  ...bigEndian(Math.round(60_000_000 / quarters), 3),
]

export const played = (key: number, on: number, off: number, channel = 0): TimedBytes[] => [
  [on, 0x90 | channel, key, 80],
  [off, 0x80 | channel, key, 64],
]

function trackBytes(events: readonly TimedBytes[]): number[] {
  let last = 0
  const bytes = events
    .toSorted(([a], [b]) => a - b)
    .flatMap(([tick, ...event]) => {
      const since = tick - last
      last = tick
      return [0x80 | (since >> 14), 0x80 | ((since >> 7) & 0x7f), since & 0x7f, ...event]
    })
  return [...bytes, 0, 0xff, 0x2f, 0]
}

export function midiBytes(
  division: number,
  ...tracks: readonly (readonly TimedBytes[])[]
): Uint8Array<ArrayBuffer> {
  return new Uint8Array([
    ...letters('MThd'),
    ...bigEndian(6, 4),
    ...bigEndian(tracks.length === 1 ? 0 : 1, 2),
    ...bigEndian(tracks.length, 2),
    ...bigEndian(division, 2),
    ...tracks
      .map(trackBytes)
      .flatMap((bytes) => [...letters('MTrk'), ...bigEndian(bytes.length, 4), ...bytes]),
  ])
}
