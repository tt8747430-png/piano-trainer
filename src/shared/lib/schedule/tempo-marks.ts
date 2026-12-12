import {
  equationFactor,
  fermataOf,
  TICKS_PER_BEAT,
  type Expression,
  type Fermata,
  type NoteMarks,
  type TempoQualifier,
  type Tick,
} from '@/shared/lib/music'

import type { Easing } from './feel'

const SLOWER = 0.75
const MOVE_TO: Partial<Record<Expression, number>> = {
  'molto-rit': 0.5,
  rit: SLOWER,
  rall: SLOWER,
  'poco-rit': 0.9,
  'poco-accel': 1.1,
  accel: 1.33,
  stringendo: 1.33,
  'molto-accel': 1.5,
  allargando: 0.8,
  calando: SLOWER,
  morendo: SLOWER,
  smorzando: SLOWER,
  lentando: SLOWER,
  precipitando: 1.33,
}

export const movesTempo = (expression: Expression | undefined): boolean =>
  expression !== undefined && MOVE_TO[expression] !== undefined
const HELD: Partial<Record<Expression, number>> = {
  riten: SLOWER,
  lento: 0.85,
  mosso: 1.15,
  movimento: 1.15,
  stretto: 1.2,
}
const QUALIFIED: Readonly<Record<TempoQualifier, (held: number) => number>> = {
  piu: (held) => 1 + (held - 1) * 1.5,
  molto: (held) => 1 + (held - 1) * 1.5,
  poco: (held) => 1 + (held - 1) * 0.5,
  appena: (held) => 1 + (held - 1) * 0.5,
  'non-troppo': (held) => 1 + (held - 1) * 0.75,
  'non-tanto': (held) => 1 + (held - 1) * 0.75,
  meno: (held) => 1 / held,
  doppio: (held) => (held > 1 ? 2 : 0.5),
}
const CHANGE_TICKS = 2 * TICKS_PER_BEAT
const STEP = TICKS_PER_BEAT / 32

type Marked = readonly {
  readonly startTick: Tick
  readonly durationTicks?: Tick
  readonly marks?: NoteMarks
}[]

const FERMATA: Readonly<Record<Fermata, number>> = {
  'fermata-very-short': 1.125,
  'fermata-short': 1.25,
  'fermata-short-henze': 1.25,
  fermata: 1.5,
  curlew: 1.5,
  'fermata-long': 2,
  'fermata-long-henze': 2,
  'fermata-very-long': 3,
}

interface TempoChange {
  readonly tick: Tick
  readonly kind: 'mark' | 'equation' | 'move' | 'held' | 'back' | 'first' | 'pause' | 'live'
  readonly target: number
  readonly until?: Tick
}

function tempoChanges(
  notes: Marked,
  written: number | undefined,
  easings: readonly Easing[] = [],
  live: readonly Easing[] = [],
): TempoChange[] {
  const followed = live.map(({ tick, until, target }): TempoChange => ({
    tick,
    kind: 'live',
    target,
    until,
  }))
  const eased = easings.map(({ tick, until, target }): TempoChange => ({
    tick,
    kind: 'pause',
    target,
    until,
  }))
  const equated = new Set<Tick>()
  return notes
    .flatMap((n): TempoChange[] => {
      const changes: TempoChange[] = []
      const tempo = n.marks?.tempo
      if (tempo !== undefined && written !== undefined && written > 0)
        changes.push({ tick: n.startTick, kind: 'mark', target: tempo / written })
      const equation = n.marks?.tempoEquation
      if (equation && !equated.has(n.startTick)) {
        equated.add(n.startTick)
        changes.push({ tick: n.startTick, kind: 'equation', target: equationFactor(equation) })
      }
      const expression = n.marks?.expression
      const fixed = expression && MOVE_TO[expression]
      const speed = n.marks?.finalSpeed
      const moving = fixed && (speed ? speed / 100 : fixed)
      const plainHeld = expression && HELD[expression]
      const qualifier = n.marks?.tempoQualifier
      const held = plainHeld && qualifier ? QUALIFIED[qualifier](plainHeld) : plainHeld
      if (moving) changes.push({ tick: n.startTick, kind: 'move', target: moving })
      else if (held) changes.push({ tick: n.startTick, kind: 'held', target: held })
      else if (expression === 'a-tempo')
        changes.push({ tick: n.startTick, kind: 'back', target: 1 })
      else if (expression === 'tempo-primo' || expression === 'tempo-i')
        changes.push({ tick: n.startTick, kind: 'first', target: 1 })
      const fermata = fermataOf(n.marks?.articulations)
      if (fermata && n.durationTicks)
        changes.push({
          tick: n.startTick,
          kind: 'pause',
          target: 1 / (n.marks?.fermataHold ?? FERMATA[fermata]),
          until: n.startTick + n.durationTicks,
        })
      return changes
    })
    .filter(
      (change, i, all) =>
        all.findIndex((other) => other.tick === change.tick && other.kind === change.kind) === i,
    )
    .concat(eased, followed)
    .sort((a, b) => a.tick - b.tick)
}

function factorAt(changes: readonly TempoChange[], tick: Tick): number {
  let base = 1
  let factor = 1
  let paused = 1
  let live: number | null = null
  for (const change of changes) {
    if (change.tick > tick) break
    if (change.kind === 'live') {
      if (tick < (change.until ?? change.tick)) live = change.target
    } else if (change.kind === 'pause') {
      if (tick < (change.until ?? change.tick)) paused = Math.min(paused, change.target)
    } else if (change.kind === 'mark') {
      base = change.target
      factor = base
    } else if (change.kind === 'equation') {
      base *= change.target
      factor = base
    } else if (change.kind === 'back') factor = base
    else if (change.kind === 'first') {
      base = change.target
      factor = base
    } else if (change.kind === 'held') factor = base * change.target
    else {
      const along = Math.min(1, (tick - change.tick) / CHANGE_TICKS)
      factor = factor + (base * change.target - factor) * along
    }
  }
  return live ?? factor * paused
}

const stepFactor = (changes: readonly TempoChange[], step: number): number =>
  factorAt(changes, step * STEP + STEP / 2)

export function tempoWarp(
  notes: Marked,
  written?: number,
  easings: readonly Easing[] = [],
  live: readonly Easing[] = [],
): (tick: Tick) => number {
  const changes = tempoChanges(notes, written, easings, live)
  if (changes.length === 0) return (tick) => tick
  const sums = [0]
  return (tick) => {
    if (tick <= 0) return tick
    const steps = Math.floor(tick / STEP)
    for (let i = sums.length; i <= steps; i += 1)
      sums.push((sums[i - 1] ?? 0) + STEP / stepFactor(changes, i - 1))
    const base = sums[steps] ?? 0
    return base + (tick - steps * STEP) / stepFactor(changes, steps)
  }
}

interface TempoStep {
  readonly tick: Tick
  readonly factor: number
}

export function tempoSteps(notes: Marked, written?: number): TempoStep[] {
  const changes = tempoChanges(notes, written)
  const last = changes.at(-1)
  if (!last) return [{ tick: 0, factor: 1 }]
  const steps: TempoStep[] = []
  for (let step = 0; step * STEP <= last.tick + CHANGE_TICKS; step += 1) {
    const factor = stepFactor(changes, step)
    if (factor !== steps.at(-1)?.factor) steps.push({ tick: step * STEP, factor })
  }
  return steps
}
