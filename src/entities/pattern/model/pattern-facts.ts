import type { EventFigure, FigureEvent, FigureToken, Pattern } from '@/shared/lib/arrangement'
import { TICKS_PER_BEAT } from '@/shared/lib/music'

export const PATTERN_TEXTURES = ['block', 'broken', 'mixed'] as const
export type PatternTexture = (typeof PATTERN_TEXTURES)[number]

export const PATTERN_FEELS = ['straight', 'swing', 'syncopated'] as const
export type PatternFeel = (typeof PATTERN_FEELS)[number]

export interface PatternFacts {
  readonly texture?: PatternTexture
  readonly feel: PatternFeel
}

const SOUNDS_TOGETHER: ReadonlySet<FigureToken['kind']> = new Set([
  'chord',
  'triad',
  'upper-voices',
  'key-triad',
  'shell',
])
const BLOCK_FROM = 0.75
const BROKEN_UNDER = 0.25
const TRIPLET = TICKS_PER_BEAT / 3

const together = (event: FigureEvent): boolean =>
  event.tones.length > 1 || event.tones.some((tone) => SOUNDS_TOGETHER.has(tone.token.kind))

function textureOf(events: readonly FigureEvent[]): PatternTexture | undefined {
  if (events.length === 0) return undefined
  const share = events.filter(together).length / events.length
  return share >= BLOCK_FROM ? 'block' : share <= BROKEN_UNDER ? 'broken' : 'mixed'
}

const swung = (event: FigureEvent): boolean => {
  const into = event.start % TICKS_PER_BEAT
  return into === TRIPLET || into === 2 * TRIPLET
}

const overTheBeat = (event: FigureEvent): boolean => {
  const into = event.start % TICKS_PER_BEAT
  return into !== 0 && event.start - into + TICKS_PER_BEAT < event.start + event.duration
}

export function patternFacts(pattern: Pattern): PatternFacts {
  const figures: readonly EventFigure[] =
    pattern.rh.kind === 'events' ? [pattern.rh, pattern.lh] : [pattern.lh]
  const events = figures.flatMap((figure) => figure.events)
  const feel: PatternFeel = events.some(swung)
    ? 'swing'
    : events.some(overTheBeat)
      ? 'syncopated'
      : 'straight'
  const texture = pattern.rh.kind === 'events' ? textureOf(pattern.rh.events) : undefined
  return { feel, ...(texture ? { texture } : {}) }
}
