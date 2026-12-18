import type { Chart, ChartBar, ChartChord } from '@/shared/lib/arrangement'
import {
  beatsPerBar,
  CHORD_SIZES,
  numeralChord,
  parseKey,
  parseNumeral,
  TICKS_PER_BEAT,
  type Chord,
  type ChordSize,
  type Key,
  type Meter,
  type Tick,
} from '@/shared/lib/music'
import { readBeats, ticksIn } from './beats'
import { fourToALine } from './chart-layout'
import { ContentError, type ContentPosition } from './content-error'
import { markedSections, unmarkedLine, type MarkedSection } from './section-mark'
import { pieceKey, type DegreePiece } from './types'

type ChartSection = Chart['sections'][number]

const TIMED = /^([^:\s]+):(.+)$/

interface TimedChord {
  readonly chord: Chord
  readonly ticks: Tick
}

function readChord(
  token: string,
  key: Key,
  size: ChordSize,
  fail: (problem: string) => never,
): TimedChord {
  const [, written = '', beatsText = ''] =
    TIMED.exec(token) ?? fail(`cannot read the chord "${token}"`)
  const numeral = parseNumeral(written) ?? fail(`cannot read the chord "${token}"`)
  const beats = readBeats(beatsText)
  const ticks = beats === null ? null : ticksIn(beats)
  if (ticks === null) fail(`"${token}" needs beats above 0 on whole ticks`)
  return { chord: numeralChord(numeral, key, size), ticks }
}

function packIntoBars(chords: readonly TimedChord[], meterTicks: Tick): ChartBar[] {
  const bars: ChartBar[] = []
  let current: ChartChord[] = []
  let room = meterTicks
  const close = () => {
    bars.push({ chords: current, beats: (meterTicks - room) / TICKS_PER_BEAT })
    current = []
    room = meterTicks
  }
  for (const { chord, ticks } of chords) {
    let left = ticks
    while (left > 0) {
      const taken = Math.min(left, room)
      current.push({ ...chord, beats: taken / TICKS_PER_BEAT })
      left -= taken
      room -= taken
      if (room === 0) close()
    }
  }
  if (current.length > 0) close()
  return bars
}

function sectionKey(piece: DegreePiece, text: string, s: number): Key {
  const key = parseKey(text)
  if (!key) throw new ContentError(piece.id, { section: s + 1 }, `"${text}" names no key`)
  return key
}

export function parseProgression(piece: DegreePiece, size: ChordSize): Chart {
  if (!CHORD_SIZES.includes(size)) throw new RangeError(`Unknown chord size "${size}"`)
  const barsOf = (written: string, key: Key, meter: Meter, at: ContentPosition): ChartBar[] =>
    packIntoBars(
      written
        .split(/\s+/)
        .filter(Boolean)
        .map((token, i) =>
          readChord(token, key, size, (problem) => {
            throw new ContentError(piece.id, { ...at, chord: i + 1 }, problem)
          }),
        ),
      beatsPerBar(meter) * TICKS_PER_BEAT,
    )
  const sectionOf = ({ mark, lines }: MarkedSection, s: number): ChartSection => {
    const key = mark.key === undefined ? null : sectionKey(piece, mark.key, s)
    const meter = mark.meter ?? piece.meter
    return {
      lines: lines.map((line, l) =>
        barsOf(unmarkedLine(line), key ?? pieceKey(piece), meter, {
          section: s + 1,
          line: l + 1,
        }),
      ),
      ...(key ? { key } : {}),
      ...(mark.meter ? { meter: mark.meter } : {}),
    }
  }
  const sections =
    typeof piece.progression === 'string'
      ? [{ lines: fourToALine(barsOf(piece.progression, pieceKey(piece), piece.meter, {})) }]
      : markedSections(piece.progression).map(sectionOf)
  return { key: pieceKey(piece), meter: piece.meter, sections }
}
