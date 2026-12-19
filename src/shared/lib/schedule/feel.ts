import type { Performance } from '@/shared/lib/arrangement'
import { TICKS_PER_BEAT, type Tick } from '@/shared/lib/music'

export const ESPRESSIVO_LEVELS = ['meccanico', 'senza', 'poco', 'espressivo', 'molto'] as const
export type Espressivo = (typeof ESPRESSIVO_LEVELS)[number]

export const RUBATO_LEVELS = ['meccanico', 'senza', 'poco', 'rubato', 'piu', 'molto'] as const
export type Rubato = (typeof RUBATO_LEVELS)[number]

const SHAPE: Readonly<Record<Espressivo, number>> = {
  meccanico: 0,
  senza: 0,
  poco: 0.5,
  espressivo: 1,
  molto: 1.6,
}

const LEAN: Readonly<Record<Rubato, number>> = {
  meccanico: 0,
  senza: 0.03,
  poco: 0.08,
  rubato: 0.15,
  piu: 0.25,
  molto: 0.4,
}

const ARCH = 0.08
const CONTOUR = 0.03
const CONTOUR_SPAN = 7
const EASED = 2 * TICKS_PER_BEAT
const EASE_STEPS = 4

interface Phrase {
  readonly from: Tick
  readonly to: Tick
}

export interface Easing {
  readonly tick: Tick
  readonly until: Tick
  readonly target: number
}

type Phrased = Pick<Performance, 'bars' | 'notes' | 'totalTicks'>

function phrasesOf({ bars, totalTicks }: Phrased): Phrase[] {
  const starts = bars.filter((bar, i) => i === 0 || bar.system !== bars[i - 1]?.system)
  return starts.map((bar, i) => ({
    from: bar.startTick,
    to: starts[i + 1]?.startTick ?? totalTicks,
  }))
}

const phraseAt = (phrases: readonly Phrase[], tick: Tick): number =>
  Math.max(
    0,
    phrases.findLastIndex((phrase) => phrase.from <= tick),
  )

export const emphasised = (espressivo: Espressivo): boolean => espressivo !== 'meccanico'

export function espressivoLevels(performance: Phrased, espressivo: Espressivo): number[] {
  const depth = SHAPE[espressivo]
  if (depth === 0) return performance.notes.map(() => 1)
  const phrases = phrasesOf(performance)
  const lineOf = performance.notes.map((n) => `${phraseAt(phrases, n.startTick)} ${n.hand}`)
  const keys = new Map<string, number[]>()
  performance.notes.forEach((n, i) => {
    const line = lineOf[i] ?? ''
    keys.set(line, [...(keys.get(line) ?? []), n.midi])
  })
  const means = new Map(
    [...keys].map(([line, midis]) => [line, midis.reduce((sum, m) => sum + m, 0) / midis.length]),
  )
  return performance.notes.map((n, i) => {
    const phrase = phrases[phraseAt(phrases, n.startTick)]
    const span = phrase ? Math.max(1, phrase.to - phrase.from) : 1
    const along = phrase ? (n.startTick - phrase.from) / span : 0
    const arch = Math.sin(Math.PI * along) - 0.5
    const height = Math.max(
      -1,
      Math.min(1, (n.midi - (means.get(lineOf[i] ?? '') ?? n.midi)) / CONTOUR_SPAN),
    )
    return 1 + depth * (ARCH * arch + CONTOUR * height)
  })
}

export function rubatoEasings(performance: Phrased, rubato: Rubato): Easing[] {
  const depth = LEAN[rubato]
  if (depth === 0) return []
  return phrasesOf(performance).flatMap(({ from, to }) => {
    const span = Math.min(EASED, to - from)
    const part = span / EASE_STEPS
    return Array.from({ length: EASE_STEPS }, (_, k) => ({
      tick: to - span + k * part,
      until: to - span + (k + 1) * part,
      target: 1 / (1 + (depth * (k + 1)) / EASE_STEPS),
    }))
  })
}

const SINGING = 1.12
const INNER_ABOVE = 0.82
const BASS = 0.92
const INNER_BELOW = 0.78

export function voiceBalance(notes: Pick<Performance, 'notes'>['notes']): number[] {
  const groups = new Map<string, number[]>()
  notes.forEach((n, i) => {
    if (n.hand !== 'rh' && n.hand !== 'lh') return
    const key = `${n.hand} ${n.startTick}`
    groups.set(key, [...(groups.get(key) ?? []), i])
  })
  const levels = notes.map(() => 1)
  for (const members of groups.values()) {
    const sorted = [...members].sort((a, b) => (notes[a]?.midi ?? 0) - (notes[b]?.midi ?? 0))
    const upper = notes[sorted[0] ?? 0]?.hand === 'rh'
    const lead = upper ? sorted.at(-1) : sorted[0]
    for (const i of sorted) {
      levels[i] = i === lead ? (upper ? SINGING : BASS) : upper ? INNER_ABOVE : INNER_BELOW
    }
  }
  return levels
}
