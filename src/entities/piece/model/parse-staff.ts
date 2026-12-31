import type { StaffNote } from '@piano/music/arrangement'
import { CLEFS, type Clef, type RestMarks, type Span, type Tick } from '@piano/music'
import { readBeats, ticksIn } from './beats'
import { ContentError } from './content-error'
import { readMarks } from './note-marks'
import { CLEF_TOKEN, NOTE_TOKEN, readPitches, splitVoice, type HandBar } from './parse-hands'
import { readSpans, type SpanBar } from './spans'
import type { ChartPiece } from './types'

interface StaffClef {
  readonly tick: Tick
  readonly clef: Clef
}

export const parseStaff = (piece: ChartPiece, place: number): StaffNote[] =>
  readStaff(piece, place).notes

export const parseStaffRests = (piece: ChartPiece, place: number): RestMarks[] =>
  readStaff(piece, place).rests

export const parseStaffSpans = (
  piece: ChartPiece,
  place: number,
  bars: readonly SpanBar[],
): Span[] => readSpans(piece.id, { staff: place + 1 }, piece.staves?.[place]?.spans, bars)

function readStaff(
  piece: ChartPiece,
  place: number,
): {
  readonly notes: StaffNote[]
  readonly clefs: StaffClef[]
  readonly rests: RestMarks[]
} {
  const text = piece.staves?.[place]?.notes
  if (text === undefined) return { notes: [], clefs: [], rests: [] }
  const notes: StaffNote[] = []
  const clefs: StaffClef[] = []
  const rests: RestMarks[] = []
  let running = 0
  const tokens = text.split(/\s+/).filter((token) => token !== '' && token !== '|')
  tokens.forEach((written, i) => {
    const unreadable = (): never => {
      throw new ContentError(
        piece.id,
        { staff: place + 1, note: i + 1 },
        `cannot read the note "${written}"`,
      )
    }
    if (written.startsWith(CLEF_TOKEN)) {
      const [name = '', atText] = written.slice(CLEF_TOKEN.length).split('@')
      const clef = CLEFS.find((each) => each === name) ?? unreadable()
      const at = atText === undefined ? null : readBeats(atText, Infinity)
      const atTicks = at === null || at < 1 ? null : ticksIn(at - 1)
      clefs.push({ tick: atTicks ?? unreadable(), clef })
      return
    }
    const { voice, token } = splitVoice(written)
    const [, pitches = '', beatsText = '', atText, marksText] =
      NOTE_TOKEN.exec(token) ?? unreadable()
    const marks = marksText === undefined ? undefined : (readMarks(marksText) ?? unreadable())
    if (voice !== undefined && (atText === undefined || (pitches === 'r' && !marks))) unreadable()
    const beats = readBeats(beatsText, Infinity)
    const durationTicks = (beats === null ? null : ticksIn(beats)) ?? unreadable()
    const at = atText === undefined ? null : readBeats(atText, Infinity)
    const atTicks = at === null || at < 1 ? null : ticksIn(at - 1)
    if (atText !== undefined && atTicks === null) unreadable()
    const startTick = atTicks ?? running
    if (pitches === 'r' && marks)
      rests.push({ startTick, durationTicks, marks, ...(voice === undefined ? {} : { voice }) })
    if (pitches !== 'r') {
      const played = readPitches(pitches, 'below', true) ?? unreadable()
      notes.push(
        ...played.map((pitch) => ({
          ...pitch,
          startTick,
          durationTicks,
          ...(marks ? { marks } : {}),
          ...(voice === undefined ? {} : { voice }),
        })),
      )
    }
    const held = pitches === 'r' && marks !== undefined && atText !== undefined
    if (voice === undefined && !held) running = startTick + durationTicks
  })
  return {
    notes: notes.sort((a, b) => a.startTick - b.startTick || a.midi - b.midi),
    clefs,
    rests,
  }
}

export function parseStaffClefs(
  piece: ChartPiece,
  bars: readonly HandBar[],
): (Readonly<Record<number, Clef>> | undefined)[] {
  let start: Tick = 0
  const starts = bars.map((bar) => {
    const at = start
    start += bar.ticks
    return at
  })
  const barAt = (tick: Tick) => starts.findLastIndex((start) => start <= tick)
  const changes: Record<number, Clef>[] = bars.map(() => ({}))
  ;(piece.staves ?? []).forEach((_, place) => {
    for (const { tick, clef } of readStaff(piece, place).clefs) {
      const bar = changes[barAt(tick)]
      if (bar) bar[place] = clef
    }
  })
  return changes.map((bar) => (Object.keys(bar).length > 0 ? bar : undefined))
}
