import playback from './data/playback.json'
import {
  equationFactor,
  fermataOf,
  tempoHeldAt,
  tempoMovedTo,
  TICKS_PER_BEAT,
  type Expression,
  type Fermata,
  type NoteMarks,
  type TempoQualifier,
  type Tick,
} from '@piano/music'

import type { Easing } from './feel'

export const movesTempo = (expression: Expression | undefined): boolean =>
  tempoMovedTo(expression) !== undefined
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
  readonly tempo?: number
}[]

type Bars = readonly { readonly startTick: Tick; readonly tempo?: number | undefined }[]

const lastHead = (start: Tick, end: Tick, bars: Bars): Tick =>
  Math.max(start, bars.findLast((bar) => bar.startTick < end)?.startTick ?? start)

const FERMATA: Readonly<Record<Fermata, number>> = playback.fermatas

interface TempoChange {
  readonly tick: Tick
  readonly kind: 'mark' | 'equation' | 'move' | 'held' | 'back' | 'first' | 'pause' | 'live'
  readonly target: number
  readonly until?: Tick
}

function heldTogether(changes: readonly TempoChange[]): TempoChange[] {
  const pauses = changes.filter(({ kind }) => kind === 'pause')
  return changes.filter(
    (change) =>
      change.kind !== 'pause' ||
      !pauses.some(({ tick }) => change.tick < tick && tick < (change.until ?? change.tick)),
  )
}

function tempoChanges(
  notes: Marked,
  bars: Bars,
  easings: readonly Easing[] = [],
  live: readonly Easing[] = [],
): TempoChange[] {
  const written = bars[0]?.tempo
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
  const marked = notes
    .flatMap((n): TempoChange[] => {
      const changes: TempoChange[] = []
      const { tempo } = n
      if (tempo !== undefined && written !== undefined && written > 0)
        changes.push({ tick: n.startTick, kind: 'mark', target: tempo / written })
      const equation = n.marks?.tempoEquation
      if (equation && !equated.has(n.startTick)) {
        equated.add(n.startTick)
        changes.push({ tick: n.startTick, kind: 'equation', target: equationFactor(equation) })
      }
      const expression = n.marks?.expression
      const fixed = tempoMovedTo(expression)
      const speed = n.marks?.finalSpeed
      const moving = fixed && (speed ? speed / 100 : fixed)
      const plainHeld = tempoHeldAt(expression)
      const qualifier = n.marks?.tempoQualifier
      const held = plainHeld && qualifier ? QUALIFIED[qualifier](plainHeld) : plainHeld
      if (moving) changes.push({ tick: n.startTick, kind: 'move', target: moving })
      else if (held) changes.push({ tick: n.startTick, kind: 'held', target: held })
      else if (expression === 'a-tempo')
        changes.push({ tick: n.startTick, kind: 'back', target: 1 })
      else if (expression === 'tempo-primo' || expression === 'tempo-i')
        changes.push({ tick: n.startTick, kind: 'first', target: 1 })
      const fermata = fermataOf(n.marks?.articulations)
      if (fermata && n.durationTicks) {
        const until = n.startTick + n.durationTicks
        changes.push({
          tick: lastHead(n.startTick, until, bars),
          kind: 'pause',
          target: 1 / (n.marks?.fermataHold ?? FERMATA[fermata]),
          until,
        })
      }
      return changes
    })
    .filter(
      (change, i, all) =>
        all.findIndex((other) => other.tick === change.tick && other.kind === change.kind) === i,
    )
  return heldTogether(marked)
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
  bars: Bars = [],
  easings: readonly Easing[] = [],
  live: readonly Easing[] = [],
): (tick: Tick) => number {
  const changes = tempoChanges(notes, bars, easings, live)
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

export function tempoSteps(notes: Marked, bars: Bars): TempoStep[] {
  const changes = tempoChanges(notes, bars)
  if (changes.length === 0) return [{ tick: 0, factor: 1 }]
  const settled = Math.max(...changes.map(({ tick, until }) => until ?? tick + CHANGE_TICKS))
  const steps: TempoStep[] = []
  for (let step = 0; step * STEP <= settled; step += 1) {
    const factor = stepFactor(changes, step)
    if (factor !== steps.at(-1)?.factor) steps.push({ tick: step * STEP, factor })
  }
  return steps
}
