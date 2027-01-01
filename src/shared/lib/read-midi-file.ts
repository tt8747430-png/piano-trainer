import { plainText } from './plain-text'
import type { MidiNote } from './standard-midi-file'

export class MidiFileError extends Error {
  override readonly name = 'MidiFileError'
}

const DRUMS = 9
const SUSTAIN = 64
const PRESSED = 64

export interface MidiPart {
  readonly name?: string
  readonly channel: number
  readonly notes: readonly MidiNote[]
  readonly pedals: readonly { readonly down: number; readonly up: number }[]
}

export interface MidiFile {
  readonly division: number
  readonly title?: string
  readonly parts: readonly MidiPart[]
  readonly tempos: readonly { readonly tick: number; readonly quarters: number }[]
  readonly times: readonly {
    readonly tick: number
    readonly count: number
    readonly unit: number
  }[]
  readonly keys: readonly {
    readonly tick: number
    readonly fifths: number
    readonly minor: boolean
  }[]
  readonly drums: number
}

export const isMidiFile = (bytes: Uint8Array): boolean =>
  bytes.length >= 4 && String.fromCharCode(...bytes.subarray(0, 4)) === 'MThd'

const UTF_8 = new TextDecoder('utf-8', { fatal: true })
const HIGH_LETTER = /[À-ÿ¨¸]/g
const PLAIN_LETTER = /[a-z]/gi
const HIGH_RUN = /[À-ÿ¨¸]{3}/

const looksCyrillic = (western: string): boolean =>
  HIGH_RUN.test(western) ||
  (western.match(HIGH_LETTER)?.length ?? 0) > (western.match(PLAIN_LETTER)?.length ?? 0)

function textOfBytes(bytes: Uint8Array): string {
  try {
    return UTF_8.decode(bytes)
  } catch {
    const western = new TextDecoder('windows-1252').decode(bytes)
    return looksCyrillic(western) ? new TextDecoder('windows-1251').decode(bytes) : western
  }
}

interface PedalTurn {
  readonly tick: number
  readonly down: boolean
}

function pressesOf(turns: readonly PedalTurn[], end: number): { down: number; up: number }[] {
  const presses: { down: number; up: number }[] = []
  let down: number | undefined
  for (const tick of new Set(turns.map((turn) => turn.tick))) {
    const turned = turns.filter((turn) => turn.tick === tick)
    if (down !== undefined && turned.some((turn) => !turn.down)) {
      presses.push({ down, up: tick })
      down = undefined
    }
    if (turned.at(-1)?.down) down ??= tick
  }
  return down !== undefined && end > down ? [...presses, { down, up: end }] : presses
}

export function readMidiFile(bytes: Uint8Array): MidiFile {
  if (!isMidiFile(bytes)) throw new MidiFileError('The file does not start with an MThd header')
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const headerLength = view.getUint32(4)
  if (bytes.length < 8 + headerLength || headerLength < 6)
    throw new MidiFileError(`The MThd header is ${headerLength} bytes in a file of ${bytes.length}`)
  const count = view.getUint16(10)
  const division = view.getUint16(12)
  if (division & 0x8000)
    throw new MidiFileError(`The file counts time in SMPTE frames (${division})`)
  const parts: Omit<MidiPart, 'pedals'>[] = []
  const pedalTurns = new Map<number, PedalTurn[]>()
  let fileEnd = 0
  const tempos: { tick: number; quarters: number }[] = []
  const times: { tick: number; count: number; unit: number }[] = []
  const keys: { tick: number; fifths: number; minor: boolean }[] = []
  let drums = 0
  let title: string | undefined
  let at = 8 + headerLength
  for (let track = 0; track < count && at + 8 <= bytes.length; track += 1) {
    if (String.fromCharCode(...bytes.subarray(at, at + 4)) !== 'MTrk')
      throw new MidiFileError(`Track ${track + 1} does not start with an MTrk header at byte ${at}`)
    const length = view.getUint32(at + 4)
    const end = Math.min(bytes.length, at + 8 + length)
    let p = at + 8
    let tick = 0
    let status = 0
    let name: string | undefined
    const held = new Map<string, { on: number; velocity: number }>()
    const notes = new Map<number, MidiNote[]>()
    const variable = () => {
      let value = 0
      for (let i = 0; i < 4 && p < end; i += 1) {
        const byte = bytes[p++] ?? 0
        value = (value << 7) | (byte & 0x7f)
        if (!(byte & 0x80)) break
      }
      return value
    }
    const release = (channel: number, key: number) => {
      const id = `${channel} ${key}`
      const struck = held.get(id)
      if (!struck) return
      held.delete(id)
      notes.set(channel, [
        ...(notes.get(channel) ?? []),
        { key, on: struck.on, off: Math.max(tick, struck.on + 1), velocity: struck.velocity },
      ])
    }
    while (p < end) {
      tick += variable()
      let byte = bytes[p] ?? 0
      if (byte & 0x80) {
        p += 1
        if (byte < 0xf0) status = byte
      } else byte = status
      if (byte === 0xff) {
        const type = bytes[p++] ?? 0
        const size = variable()
        const data = bytes.subarray(p, p + size)
        p += size
        if (type === 0x2f) break
        if (type === 0x03) name = plainText(textOfBytes(data)) || undefined
        if (type === 0x51 && size === 3) {
          const micros = ((data[0] ?? 0) << 16) | ((data[1] ?? 0) << 8) | (data[2] ?? 0)
          if (micros > 0) tempos.push({ tick, quarters: 60_000_000 / micros })
        }
        if (type === 0x58 && size >= 2)
          times.push({ tick, count: data[0] ?? 4, unit: 2 ** (data[1] ?? 2) })
        if (type === 0x59 && size >= 2) {
          const fifths = ((data[0] ?? 0) << 24) >> 24
          keys.push({ tick, fifths, minor: data[1] === 1 })
        }
        continue
      }
      if (byte === 0xf0 || byte === 0xf7) {
        p += variable()
        continue
      }
      const kind = byte & 0xf0
      const channel = byte & 0x0f
      const first = bytes[p++] ?? 0
      const second = kind === 0xc0 || kind === 0xd0 ? 0 : (bytes[p++] ?? 0)
      if (kind === 0x90 && second > 0) {
        if (channel === DRUMS) {
          drums += 1
          continue
        }
        release(channel, first)
        held.set(`${channel} ${first}`, { on: tick, velocity: second })
      } else if (kind === 0x80 || kind === 0x90) release(channel, first)
      else if (kind === 0xb0 && first === SUSTAIN)
        pedalTurns.set(channel, [
          ...(pedalTurns.get(channel) ?? []),
          { tick, down: second >= PRESSED },
        ])
    }
    for (const id of [...held.keys()]) {
      const [channel = 0, key = 0] = id.split(' ').map(Number)
      release(channel, key)
    }
    fileEnd = Math.max(fileEnd, tick)
    if (track === 0 && name) title = name
    for (const [channel, played] of notes)
      parts.push({
        ...(name ? { name } : {}),
        channel,
        notes: played.sort((a, b) => a.on - b.on || a.key - b.key),
      })
    at = end
  }
  const pedals = new Map(
    [...pedalTurns].map(([channel, turns]) => [
      channel,
      pressesOf(
        turns.toSorted((a, b) => a.tick - b.tick),
        fileEnd,
      ),
    ]),
  )
  return {
    division,
    ...(title ? { title } : {}),
    parts: parts.map((part) => ({ ...part, pedals: pedals.get(part.channel) ?? [] })),
    tempos: tempos.sort((a, b) => a.tick - b.tick),
    times: times.sort((a, b) => a.tick - b.tick),
    keys: keys.sort((a, b) => a.tick - b.tick),
    drums,
  }
}
