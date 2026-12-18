import type { EventFigure, Figure, FigureEvent } from '@/shared/lib/arrangement'
import { figureBook } from './figure-book'
import type { AccompanimentChoice } from './accompaniment'
import type { Patterns } from './patterns'

const VOICED = new Set(['chord', 'voice'])

const voices = (events: readonly FigureEvent[] | undefined) =>
  events?.some((event) => event.tones.some((tone) => VOICED.has(tone.token.kind))) ?? false

const voicesChord = (figure: EventFigure) =>
  voices(figure.events) || voices(figure.inThree) || voices(figure.onMajor)

function playsChord(figure: Figure): boolean {
  if (figure.kind === 'events') return voicesChord(figure)
  return figure.use === 'ends' && voicesChord(figure.between)
}

export function followsInversion(
  patterns: Patterns,
  { pattern, rh }: Pick<AccompanimentChoice, 'pattern' | 'rh'>,
  chart: readonly string[] = [],
): boolean {
  if (rh) return playsChord(figureBook().rh.get(rh).figure)
  const plays = (id: string) => {
    const entry = patterns.item(id)
    return entry !== undefined && playsChord(entry.pattern.rh)
  }
  return pattern === 'chart' ? chart.some(plays) : plays(pattern)
}
