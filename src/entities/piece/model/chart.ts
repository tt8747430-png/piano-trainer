import { patternMethods, type PatternFit, type PatternId } from '@/entities/pattern/@x/piece'
import { reharmonize, type Chart, type ChartChord, type StaffMusic } from '@piano/music/arrangement'
import { beatsToTicks, beatIsDotted, type ChordSize, type Tick } from '@piano/music'
import { withChangesOf } from './change-marks'
import { ContentError } from './content-error'
import { handLength, lineNotes, parseVerses, withHandLyrics, withStaffLyrics } from './lyrics'
import { parseChart } from './parse-chart'
import { CLEF_TOKEN } from './parse-hands'
import { parseProgression } from './parse-progression'
import { parseStaff, parseStaffRests, parseStaffSpans } from './parse-staff'
import { barsFrom } from './spans'
import { readPedalLine } from './pedal-line'
import { lineMark, markedLine, sectionMarks } from './section-mark'
import {
  hasOwnStaves,
  isDegreePiece,
  lyricsStaff,
  type ChartPiece,
  type Harmony,
  type Piece,
  type PublishedVersion,
} from './types'

export function chartOf(piece: Piece, chordSize?: ChordSize): Chart {
  if (isDegreePiece(piece)) {
    const { choosable, default: fixed } = piece.chordSize
    return parseProgression(piece, choosable ? (chordSize ?? fixed) : fixed)
  }
  const pedal = readPedalLine(piece.pedal, piece.id)
  const chart = { ...parseChart(piece), ...(pedal.length > 0 ? { pedal } : {}) }
  const lines = [
    ...(piece.lyrics !== undefined && lyricsStaff(piece) === 'rh'
      ? [{ on: 'rh' as const, verses: piece.lyrics }]
      : []),
    ...(piece.words ?? []),
  ]
  return lines.reduce(
    (sung, { on, voice, verses }) =>
      on === 'rh' || on === 'lh'
        ? withHandLyrics(sung, parseVerses(piece, verses, handLength(sung, on, voice)), on, voice)
        : sung,
    chart,
  )
}

export const publishedVersionsOf = (piece: Piece): readonly PublishedVersion[] =>
  isDegreePiece(piece) ? [] : (piece.versions ?? [])

export const harmoniesOf = (piece: Piece): readonly Harmony[] =>
  isDegreePiece(piece) ? [] : (piece.harmonies ?? [])

const barsOf = (chart: Chart): number[] =>
  chart.sections.flatMap((section) => section.systems.map((system) => system.length))

export function harmonyChart(piece: Piece, written: Chart, id: string | null): Chart {
  const harmony = id === null ? undefined : harmoniesOf(piece).find((each) => each.id === id)
  if (isDegreePiece(piece) || !harmony) return written
  const changed = parseChart({
    ...piece,
    lines: piece.lines.map((line, at) => {
      const bars = harmony.lines[at]
      return bars === undefined ? line : markedLine(lineMark(line), withChangesOf(line, bars))
    }),
  })
  const [before, after] = [barsOf(written), barsOf(changed)]
  before.forEach((bars, line) => {
    if (bars !== after[line])
      throw new ContentError(
        piece.id,
        { line: line + 1 },
        `the chords "${harmony.id}" change the bars of the line`,
      )
  })
  return reharmonize(written, changed)
}

export function stavesOf(piece: Piece): StaffMusic[] {
  if (isDegreePiece(piece)) return []
  const written = piece.staves ?? []
  const on = lyricsStaff(piece)
  if (piece.lyrics !== undefined && typeof on === 'number' && written[on] === undefined)
    throw new ContentError(piece.id, {}, `the lyrics are on staff ${on + 1}, which it has not`)
  const bars = written.some((staff) => staff.spans?.length) ? barsFrom(barTicksOf(piece)) : []
  return written.map((staff, place) => {
    const spans = parseStaffSpans(piece, place, bars)
    const rests = parseStaffRests(piece, place)
    const lines = [
      ...(piece.lyrics !== undefined && on === place ? [{ on, verses: piece.lyrics }] : []),
      ...(piece.words ?? []).filter((line) => line.on === place),
    ]
    return {
      clef: staff.clef ?? 'treble',
      ...(staff.transposition ? { transposition: staff.transposition } : {}),
      ...(staff.extra ? { extra: staff.extra } : {}),
      notes: lines.reduce(
        (sung, { voice, verses }) =>
          withStaffLyrics(sung, parseVerses(piece, verses, lineNotes(sung, voice).length), voice),
        parseStaff(piece, place),
      ),
      ...(spans.length > 0 ? { spans } : {}),
      ...(rests.length > 0 ? { rests } : {}),
    }
  })
}

export function sectionCount(piece: Piece): number {
  if (!isDegreePiece(piece)) return sectionMarks(piece.lines).length
  return typeof piece.progression === 'string' ? 1 : sectionMarks(piece.progression).length
}

export const chordsOf = (chart: Chart): ChartChord[] =>
  chart.sections.flatMap((section) =>
    section.systems.flatMap((system) => system.flatMap((bar) => bar.chords)),
  )

export const barTicksIn = (chart: Chart): Tick[] =>
  chart.sections.flatMap((section) =>
    section.systems.flatMap((system) => system.map((bar) => beatsToTicks(bar.beats))),
  )

export const barTicksOf = (piece: ChartPiece): Tick[] => barTicksIn(parseChart(piece))

export const hasChartPlan = (piece: Piece): boolean =>
  !isDegreePiece(piece) &&
  (sectionMarks(piece.lines).some((mark) => mark.pattern !== undefined) ||
    chordsOf(parseChart(piece)).some((chord) => chord.method))

export const pieceFit = (piece: Piece): PatternFit => ({
  methodCodes: hasChartPlan(piece),
  ...(hasChartPlan(piece) ? { chart: [...patternsOfPiece(piece)] } : {}),
  tune: !isDegreePiece(piece) && hasOwnStaves(piece),
  key: true,
  simpleTime: !beatIsDotted(piece.meter),
})

export function patternsOfPiece(piece: Piece): ReadonlySet<PatternId> {
  if (isDegreePiece(piece)) return new Set([piece.pattern])
  const marks = sectionMarks(piece.lines)
  const played = parseChart(piece).sections.flatMap((section, index) =>
    section.systems
      .flat()
      .flatMap((bar) => bar.chords)
      .map(
        ({ method }) =>
          (method === undefined ? undefined : patternMethods().get(method)?.pattern) ??
          marks[index]?.pattern ??
          piece.pattern,
      ),
  )
  return new Set(played)
}

export function hasWrittenStaves(piece: Piece): boolean {
  if (isDegreePiece(piece)) return false
  const { rh, lh } = piece.hands ?? {}
  return rh !== undefined && lh !== undefined && writtenThrough(rh) && writtenThrough(lh)
}

const writtenThrough = (hand: string): boolean =>
  hand.split('|').every((bar) => {
    const tokens = bar
      .trim()
      .split(/\s+/)
      .filter((token) => !token.startsWith(CLEF_TOKEN))
    return !(tokens.length === 1 && tokens[0] === '-')
  })
