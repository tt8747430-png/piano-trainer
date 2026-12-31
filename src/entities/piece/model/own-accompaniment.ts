import { sameValue } from '@/shared/lib'
import { hasFlows } from './flows'
import type { PieceMusic } from './music'
import { writtenOriginal } from './selectors'
import type { ChartPiece } from './types'

const PLAYED = [
  'key',
  'meter',
  'grouping',
  'pattern',
  'lines',
  'staves',
  'leadSheet',
  'pianoAt',
  'hands',
  'ossia',
  'handSpans',
  'ossiaSpans',
  'pedal',
] as const satisfies readonly (keyof PieceMusic)[]

export function withOwnAccompaniment(original: ChartPiece, music: PieceMusic): PieceMusic {
  if (hasFlows(original) || hasFlows(music)) return music
  const written = writtenOriginal(original)
  if (!PLAYED.every((field) => sameValue(written[field], music[field]))) return music
  const { staves, leadSheet, pianoAt, hands, ossia, handSpans, ossiaSpans, pedal } = original
  return {
    ...music,
    pattern: original.pattern,
    lines: original.lines,
    staves,
    leadSheet,
    pianoAt,
    hands,
    ossia,
    handSpans,
    ossiaSpans,
    pedal,
  }
}
