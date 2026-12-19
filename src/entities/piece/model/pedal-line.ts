import { isOneOf } from '@/shared/lib'
import {
  PEDAL_LEVELS,
  PEDALS,
  pedalLine,
  type Pedal,
  type PedalEvent,
  type PedalLevel,
} from '@/shared/lib/music'
import { beatsText, ticksIn } from './beats'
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
        ...(x === undefined || y === undefined ? {} : { offset: { x: Number(x), y: Number(y) } }),
      }
    }),
  )
}

export const writePedalLine = (events: readonly PedalEvent[]): string =>
  pedalLine(events)
    .map(
      ({ kind, tick, offset, level }) =>
        `${kind}${level === undefined ? '' : `~${level}`}@${beatsText(tick)}${offset ? `/${offset.x},${offset.y}` : ''}`,
    )
    .join(' ')
