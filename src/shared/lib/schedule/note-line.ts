import {
  beatsPerBar,
  isCompound,
  parseNoteInOctave,
  TICKS_PER_BEAT,
  type Hand,
  type Key,
} from '@/shared/lib/music'
import type { TimedMusic, TimedNote } from '@/shared/lib/notation'

export const NOTE_LINE_METERS = ['2/4', '3/4', '4/4', '6/8', '12/8'] as const
export type NoteLineMeter = (typeof NOTE_LINE_METERS)[number]

const QUARTERS = new Map([
  ['1', 4],
  ['2', 2],
  ['4', 1],
  ['8', 0.5],
  ['16', 0.25],
])
const TOKEN = /^([^/~]+)(?:\/(\d+)(\.?))?(~?)$/

export function noteLine(
  text: string,
  options: { readonly hand: Hand; readonly meter: NoteLineMeter; readonly key: Key },
): TimedMusic {
  const tokens = text.split(/\s+/).filter(Boolean)
  if (tokens.length === 0) throw new RangeError('A line of notes needs a note')
  const ticksPerQuarter = isCompound(options.meter) ? (TICKS_PER_BEAT * 2) / 3 : TICKS_PER_BEAT
  const notes: TimedNote[] = []
  let tick = 0
  let tied: TimedNote | undefined
  for (const token of tokens) {
    const [, name = '', value = '4', dot = '', tie = ''] = TOKEN.exec(token) ?? []
    const quarters = QUARTERS.get(value)
    const rest = name === 'r'
    const read = rest ? undefined : parseNoteInOctave(name)
    if ((!rest && !read) || quarters === undefined || (rest && tie)) {
      throw new RangeError(`Cannot read "${token}" as a note`)
    }
    const length = quarters * ticksPerQuarter * (dot ? 1.5 : 1)
    if (!Number.isInteger(length)) throw new RangeError(`"${token}" falls between ticks`)
    if (tied && (!read || read.midi !== tied.midi)) {
      throw new RangeError(`"${token}" is not the note tied to it`)
    }
    if (tied) {
      const longer = { ...tied, durationTicks: tied.durationTicks + length }
      notes[notes.length - 1] = longer
      tied = tie ? longer : undefined
    } else if (read) {
      const played: TimedNote = {
        midi: read.midi,
        spelled: read.note,
        hand: options.hand,
        startTick: tick,
        durationTicks: length,
      }
      notes.push(played)
      tied = tie ? played : undefined
    }
    tick += length
  }
  if (tied) throw new RangeError('A tie needs a note after it')
  if (notes.length === 0) throw new RangeError('A line of notes needs a note')
  const beats = beatsPerBar(options.meter)
  const barTicks = beats * TICKS_PER_BEAT
  return {
    key: options.key,
    meter: options.meter,
    bars: Array.from({ length: Math.ceil(tick / barTicks) }, (_, bar) => ({
      startTick: bar * barTicks,
      beats,
    })),
    notes,
    chords: [],
  }
}

export function twoHands(right: TimedMusic, left: TimedMusic): TimedMusic {
  const longer = left.bars.length > right.bars.length ? left : right
  return {
    ...right,
    bars: longer.bars,
    notes: [...right.notes, ...left.notes].sort((a, b) => a.startTick - b.startTick),
  }
}
