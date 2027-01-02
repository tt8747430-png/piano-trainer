import { alteredBefore } from './accidentals'
import { instrumentsInForce } from './instrument-in-force'
import { presentStaves } from './extra-staves'
import { brokenSlursOneSided, endOf, startOf } from './span-plan'
import type { Score } from './types'

export function systemScore(score: Score, from: number, to: number): Score {
  const measures = score.measures.slice(from, to)
  const system = { ...score, measures, staves: presentStaves(score.staves, measures) }
  const line = { from: startOf(system), to: endOf(system) }
  const { spans, ossiaSpans } = score
  const altered = alteredBefore(score, from)
  const instruments = Object.fromEntries(from > 0 ? instrumentsInForce(score, from - 1) : [])
  return {
    ...system,
    ...(altered && { altered }),
    ...(Object.keys(instruments).length > 0 && { instruments }),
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
