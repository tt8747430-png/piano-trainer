import { endStaffOf, type Tick } from '@piano/music'
import { presentStaves } from './extra-staves'
import { endOf, phraseSide, startOf, type VoicesOf } from './span-plan'
import type { Score, ScoreSpan } from './types'

const brokenSlursOneSided = (
  score: Score,
  written: readonly ScoreSpan[],
  { from, to }: { readonly from: Tick; readonly to: Tick },
  voicesOf: VoicesOf,
): readonly ScoreSpan[] =>
  written.map((span) =>
    span.kind === 'slur' &&
    span.side === undefined &&
    endStaffOf(span) === undefined &&
    span.from < to &&
    span.to >= from &&
    (span.from < from || span.to >= to)
      ? { ...span, side: phraseSide(score, span, voicesOf) }
      : span,
  )

export function systemScore(score: Score, from: number, to: number): Score {
  const measures = score.measures.slice(from, to)
  const system = { ...score, measures, staves: presentStaves(score.staves, measures) }
  const line = { from: startOf(system), to: endOf(system) }
  const { spans, ossiaSpans } = score
  return {
    ...system,
    ...(spans && {
      spans: brokenSlursOneSided(score, spans, line, (measure, staff) => measure.staves[staff]),
    }),
    ...(ossiaSpans && {
      ossiaSpans: brokenSlursOneSided(
        score,
        ossiaSpans,
        line,
        (measure, staff) => measure.ossia?.[staff],
      ),
    }),
  }
}
