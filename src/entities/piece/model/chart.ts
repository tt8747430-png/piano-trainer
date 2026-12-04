import { isMethodCode, METHODS, type PatternFit, type PatternId } from '@/entities/pattern'
import type { Chart, ChartChord, StaffMusic } from '@/shared/lib/arrangement'
import { beatsToTicks, isCompound, type ChordSize, type Tick } from '@/shared/lib/music'
import { ContentError } from './content-error'
import { parseLyrics, tuneLength, withHandLyrics, withStaffLyrics } from './lyrics'
import { parseChart } from './parse-chart'
import { CLEF_TOKEN } from './parse-hands'
import { parseProgression } from './parse-progression'
import { parseStaff } from './parse-staff'
import { readPedalLine } from './pedal-line'
import { isDegreePiece, lyricsStaff, type ChartPiece, type Piece } from './types'

export function chartOf(piece: Piece, chordSize?: ChordSize): Chart {
  if (isDegreePiece(piece)) {
    const { choosable, default: fixed } = piece.chordSize
    return parseProgression(piece, choosable ? (chordSize ?? fixed) : fixed)
  }
  const pedal = readPedalLine(piece.pedal, piece.id)
  const chart = { ...parseChart(piece), ...(pedal.length > 0 ? { pedal } : {}) }
  if (piece.lyrics === undefined || lyricsStaff(piece) !== 'rh') return chart
  return withHandLyrics(chart, parseLyrics(piece, tuneLength(chart, undefined)) ?? [])
}

export function stavesOf(piece: Piece): StaffMusic[] {
  if (isDegreePiece(piece)) return []
  const written = piece.staves ?? []
  const on = lyricsStaff(piece)
  if (piece.lyrics !== undefined && typeof on === 'number' && written[on] === undefined)
    throw new ContentError(piece.id, {}, `the lyrics are on staff ${on + 1}, which it has not`)
  return written.map((staff, place) => {
    const notes = parseStaff(piece, place)
    const sung = piece.lyrics !== undefined && on === place
    return {
      clef: staff.clef ?? 'treble',
      notes: sung ? withStaffLyrics(notes, parseLyrics(piece, notes.length) ?? []) : notes,
    }
  })
}

export function sectionCount(piece: Piece): number {
  if (!isDegreePiece(piece)) return piece.sections.length
  return typeof piece.progression === 'string' ? 1 : piece.progression.length
}

export const chordsOf = (chart: Chart): ChartChord[] =>
  chart.sections.flatMap((section) =>
    section.lines.flatMap((line) => line.flatMap((bar) => bar.chords)),
  )

export const barTicksOf = (piece: ChartPiece): Tick[] =>
  parseChart(piece).sections.flatMap((section) =>
    section.lines.flatMap((line) => line.map((bar) => beatsToTicks(bar.beats))),
  )

export const hasChartPlan = (piece: Piece): boolean =>
  !isDegreePiece(piece) &&
  (piece.sections.some((section) => section.pattern !== undefined) ||
    chordsOf(parseChart(piece)).some((chord) => chord.method))

export const pieceFit = (piece: Piece): PatternFit => ({
  methodCodes: hasChartPlan(piece),
  ...(hasChartPlan(piece) ? { chart: [...patternsOfPiece(piece)] } : {}),
  tune: stavesOf(piece).length > 0,
  key: true,
  simpleTime: !isCompound(piece.meter),
})

export function patternsOfPiece(piece: Piece): ReadonlySet<PatternId> {
  if (isDegreePiece(piece)) return new Set([piece.pattern])
  const played = parseChart(piece).sections.flatMap((section, index) =>
    section.lines
      .flat()
      .flatMap((bar) => bar.chords)
      .map(({ method }) =>
        isMethodCode(method)
          ? METHODS[method].pattern
          : (piece.sections[index]?.pattern ?? piece.pattern),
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
