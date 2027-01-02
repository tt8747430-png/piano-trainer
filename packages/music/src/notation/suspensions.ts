import { offsetOfPart, printedFigures, resolutionAfter, voiceOf, type Tick } from '@piano/music'
import type { PlacedSuspension, TimedMusic } from './types'

const placeOf = ({ hand, staff = 0, voice, from }: PlacedSuspension): string =>
  `${hand} ${staff} ${voiceOf({ voice })} ${from}`

export function suspensionsOf({
  notes,
  rests = [],
  meter,
}: Pick<TimedMusic, 'notes' | 'rests' | 'meter'>): PlacedSuspension[] {
  const found = new Map<string, PlacedSuspension>()
  for (const { hand, staff, voice, startTick: from, durationTicks, marks } of [
    ...notes,
    ...rests,
  ]) {
    const figures = marks?.figures
    const after = figures === undefined ? null : resolutionAfter(figures, durationTicks, meter)
    if (figures === undefined || after === null) continue
    const offset = offsetOfPart(marks?.offset, 'figures')
    const suspension: PlacedSuspension = {
      hand,
      ...(staff === undefined ? {} : { staff }),
      ...(voice ? { voice } : {}),
      from,
      to: from + after,
      figures,
      ...(offset.x || offset.y ? { offset: { figures: offset } } : {}),
      ...(marks?.hidden?.includes('figures') ? { hidden: true } : {}),
      ...(marks?.answers?.includes('figures') ? { answer: true } : {}),
    }
    const place = placeOf(suspension)
    if (!found.has(place)) found.set(place, suspension)
  }
  return [...found.values()]
}

type Resolving = Pick<PlacedSuspension, 'from' | 'to' | 'figures'>

export function figureRowsAt(
  suspensions: readonly Resolving[],
  tick: Tick,
  count: number,
): readonly number[] {
  const taken = new Set(
    suspensions
      .filter(({ from, to }) => to === tick && from < tick)
      .flatMap(({ from, figures }) => {
        const printed = printedFigures(figures)
        const rows = figureRowsAt(suspensions, from, printed.length)
        return rows.filter((_, at) => printed[at]?.resolution !== undefined)
      }),
  )
  return Array.from({ length: count + taken.size }, (_, row) => row)
    .filter((row) => !taken.has(row))
    .slice(0, count)
}

export function inRows<Figure>(
  figures: readonly Figure[],
  rows: readonly number[],
  blank: Figure,
): Figure[] {
  const last = Math.max(-1, ...rows)
  return Array.from({ length: last + 1 }, (_, row) => figures[rows.indexOf(row)] ?? blank)
}
