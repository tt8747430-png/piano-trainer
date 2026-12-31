import {
  accompanimentOptions,
  methodPatterns,
  type Patterns,
  type PatternChoice,
} from '@/entities/pattern/@x/piece'
import {
  arrange,
  easyChart,
  simplifyChart,
  type ArrangeOptions,
  type Chart,
  type Performance,
} from '@piano/music/arrangement'
import { withClef } from '@piano/music/notation'
import { chartOf, harmonyChart, hasChartPlan, patternsOfPiece, stavesOf } from './chart'
import { hasOwnStaves, isDegreePiece, isLeadSheet, pieceKey, type Piece } from './types'
import type { PracticeChoice } from './practice-choice'
import { sectionMarks } from './section-mark'
import { withStaffSounds } from './staff-sounds'

const defaultPattern = (piece: Piece): PatternChoice =>
  hasChartPlan(piece) ? 'chart' : piece.pattern

export const ownChoice = (piece: Piece): PracticeChoice => ({
  tonic: pieceKey(piece).tonic,
  pattern: defaultPattern(piece),
  rh: null,
  lh: null,
  inversion: null,
  nearest: true,
  chordSize: null,
  tune: false,
  version: 'original',
  harmony: null,
  signature: true,
  chordSymbols: true,
  clef: null,
})

function chartOpening(chart: Chart, bars: number): Chart {
  let left = bars
  return {
    ...chart,
    sections: chart.sections.map((section) => ({
      ...section,
      systems: section.systems.map((system) => {
        const kept = system.slice(0, left)
        left -= kept.length
        return kept
      }),
    })),
  }
}

const onTheRightHand = <On extends number | 'rh' | 'lh'>(on: On) => (on === 0 ? 'rh' : on)

export function writtenIn(piece: Piece, version: PracticeChoice['version']): Piece {
  if (version !== 'easy' || isDegreePiece(piece) || writtenPartOf(piece) !== 'melody') return piece
  const { staves = [], hands, handSpans, lyrics, words, ...rest } = piece
  const [tune, ...others] = staves.filter(({ extra }) => !extra)
  if (!tune || others.length > 0 || hands?.rh !== undefined || tune.transposition) return piece
  return {
    ...rest,
    hands: { ...hands, rh: tune.notes },
    ...(tune.spans ? { handSpans: { ...handSpans, rh: tune.spans } } : {}),
    ...(lyrics ? { lyrics, lyricsOn: 'rh' } : {}),
    ...(words ? { words: words.map((line) => ({ ...line, on: onTheRightHand(line.on) })) } : {}),
  }
}

export function arrangePiece(
  written: Piece,
  choice: PracticeChoice,
  patterns: Patterns,
  {
    unfold = false,
    again = false,
    firstBars,
  }: { unfold?: boolean; again?: boolean; firstBars?: number } = {},
): Performance {
  const piece = writtenIn(written, choice.version)
  const chart = harmonyChart(piece, chartOf(piece, choice.chordSize ?? undefined), choice.harmony)
  const played =
    choice.version === 'simple'
      ? simplifyChart(chart)
      : choice.version === 'easy'
        ? easyChart(chart)
        : chart
  const performance = arrange(firstBars === undefined ? played : chartOpening(played, firstBars), {
    ...arrangeOptions(piece, choice, patterns),
    ...(unfold ? { unfold } : {}),
    ...(unfold && again ? { again } : {}),
  })
  const playback = isDegreePiece(piece) ? undefined : piece.playback
  const sounding = isDegreePiece(piece) ? performance : withStaffSounds(performance, piece)
  const pianoAt = isDegreePiece(piece) ? undefined : piece.pianoAt
  const heard = {
    ...sounding,
    ...(playback ? { playback } : {}),
    ...(pianoAt === undefined ? {} : { pianoAt }),
  }
  return choice.clef && isSingleStaff(piece) ? withClef(heard, 0, choice.clef) : heard
}

export const isSingleStaff = (piece: Piece): boolean =>
  isLeadSheet(piece) &&
  !isDegreePiece(piece) &&
  piece.staves?.filter(({ extra }) => !extra).length === 1

export type WrittenPart = 'all' | 'lead' | 'melody' | 'chords'

export function writtenPartOf(piece: Piece): WrittenPart {
  if (isDegreePiece(piece)) return 'chords'
  if (isSingleStaff(piece)) return 'lead'
  const { rh, lh } = piece.hands ?? {}
  if (isLeadSheet(piece) || (rh !== undefined && lh !== undefined)) return 'all'
  return hasOwnStaves(piece) ? 'melody' : 'chords'
}

function arrangeOptions(piece: Piece, choice: PracticeChoice, patterns: Patterns): ArrangeOptions {
  const staves = stavesOf(piece)
  const fromChart = choice.pattern === 'chart'
  return {
    tonic: choice.tonic,
    ...(choice.signature ? {} : { keepSignature: true }),
    ...(choice.chordSymbols ? {} : { keepChordSymbols: true }),
    tempo: piece.tempo,
    ...accompanimentOptions(
      patterns,
      {
        pattern: fromChart ? piece.pattern : choice.pattern,
        rh: choice.rh,
        lh: choice.lh,
        inversion: choice.inversion,
        nearest: choice.nearest,
      },
      fromChart ? [...patternsOfPiece(piece)] : undefined,
    ),
    ...(fromChart
      ? {
          methods: methodPatterns(),
          sections: isDegreePiece(piece)
            ? []
            : sectionMarks(piece.lines).map((mark) =>
                mark.pattern ? patterns.item(mark.pattern)?.pattern : undefined,
              ),
        }
      : {}),
    ...(staves.length > 0 ? { staves, hearTune: choice.tune } : {}),
  }
}
