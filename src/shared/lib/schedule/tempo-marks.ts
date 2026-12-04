import { TICKS_PER_BEAT, type NoteMarks, type Tick } from '@/shared/lib/music'

const SLOWER = 0.75
const FASTER = 1.25
const CHANGE_TICKS = 2 * TICKS_PER_BEAT
const STEP = TICKS_PER_BEAT / 8

type Marked = readonly { readonly startTick: Tick; readonly marks?: NoteMarks }[]

interface TempoChange {
  readonly tick: Tick
  readonly kind: 'mark' | 'move' | 'held' | 'back'
  readonly target: number
}

function tempoChanges(notes: Marked, written: number | undefined): TempoChange[] {
  return notes
    .flatMap((n): TempoChange[] => {
      const changes: TempoChange[] = []
      const tempo = n.marks?.tempo
      if (tempo !== undefined && written !== undefined && written > 0)
        changes.push({ tick: n.startTick, kind: 'mark', target: tempo / written })
      const expression = n.marks?.expression
      if (expression === 'rit' || expression === 'rall')
        changes.push({ tick: n.startTick, kind: 'move', target: SLOWER })
      else if (expression === 'accel' || expression === 'stringendo')
        changes.push({ tick: n.startTick, kind: 'move', target: FASTER })
      else if (expression === 'riten')
        changes.push({ tick: n.startTick, kind: 'held', target: SLOWER })
      else if (expression === 'a-tempo')
        changes.push({ tick: n.startTick, kind: 'back', target: 1 })
      return changes
    })
    .sort((a, b) => a.tick - b.tick)
}

function factorAt(changes: readonly TempoChange[], tick: Tick): number {
  let base = 1
  let factor = 1
  for (const change of changes) {
    if (change.tick > tick) break
    if (change.kind === 'mark') {
      base = change.target
      factor = base
    } else if (change.kind === 'back') factor = base
    else if (change.kind === 'held') factor = base * change.target
    else {
      const along = Math.min(1, (tick - change.tick) / CHANGE_TICKS)
      factor = factor + (base * change.target - factor) * along
    }
  }
  return factor
}

const stepFactor = (changes: readonly TempoChange[], step: number): number =>
  factorAt(changes, step * STEP + STEP / 2)

export function tempoWarp(notes: Marked, written?: number): (tick: Tick) => number {
  const changes = tempoChanges(notes, written)
  if (changes.length === 0) return (tick) => tick
  const sums = [0]
  return (tick) => {
    if (tick <= 0) return tick
    const steps = Math.floor(tick / STEP)
    for (let i = sums.length; i <= steps; i += 1)
      sums.push((sums[i - 1] ?? 0) + STEP / stepFactor(changes, i - 1))
    const base = sums[steps] ?? 0
    return base + (tick - steps * STEP) / factorAt(changes, tick)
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
