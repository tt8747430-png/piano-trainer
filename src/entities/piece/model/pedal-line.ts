import { isOneOf } from '@/shared/lib'
import {
  PEDAL_LEVELS,
  PEDALS,
  pedalLine,
  TICKS_PER_BEAT,
  type Pedal,
  type PedalEvent,
  type PedalLevel,
} from '@/shared/lib/music'
import { ticksIn } from './beats'
import { ContentError } from './content-error'
import type { PieceId } from './types'

const EVENT = /^([a-z]+)(?:~(0?\.\d+))?@(\d*\.?\d+|\d+:\d+)(?:\/(-?\d+),(-?\d+))?$/

const isPedal = isOneOf<Pedal>(PEDALS)
const isLevel = isOneOf<PedalLevel>(PEDAL_LEVELS)

function beatTicks(text: string): number | null {
  const [whole = '', over] = text.split(':')
  const beats = over === undefined ? Number(whole) : Number(whole) / Number(over)
  return Number.isFinite(beats) && beats >= 0 ? ticksIn(beats) : null
}

export function readPedalLine(text: string | undefined, pieceId: PieceId): PedalEvent[] {
  const words = (text ?? '').split(/\s+/).filter((word) => word !== '')
  return pedalLine(
    words.map((word, i) => {
      const [, kind = '', depth, beats = '', x, y] = EVENT.exec(word) ?? []
      const tick = beatTicks(beats)
      const level = depth === undefined ? undefined : Number(depth)
      if (!isPedal(kind) || tick === null || (level !== undefined && !isLevel(level)))
        throw new ContentError(pieceId, { pedal: i + 1 }, `cannot read the pedal "${word}"`)
      return {
        tick,
        kind,
        ...(level === undefined ? {} : { level }),
        ...(x === undefined || y === undefined ? {} : { place: { x: Number(x), y: Number(y) } }),
      }
    }),
  )
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))

function beatText(tick: number): string {
  if ((tick * 1000) % TICKS_PER_BEAT === 0) return String(tick / TICKS_PER_BEAT)
  const common = gcd(tick, TICKS_PER_BEAT)
  return `${tick / common}:${TICKS_PER_BEAT / common}`
}

export const writePedalLine = (events: readonly PedalEvent[]): string =>
  pedalLine(events)
    .map(
      ({ kind, tick, place, level }) =>
        `${kind}${level === undefined ? '' : `~${level}`}@${beatText(tick)}${place ? `/${place.x},${place.y}` : ''}`,
    )
    .join(' ')
