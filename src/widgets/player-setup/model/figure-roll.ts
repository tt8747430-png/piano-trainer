import { figurePattern } from '@/entities/pattern'
import { wholeBar } from '@/entities/piece'
import { arrange, type Chart, type Figure } from '@/shared/lib/arrangement'
import { C_MAJOR, note } from '@/shared/lib/music'

export interface RollNote {
  readonly start: number
  readonly length: number
  readonly height: number
}

const C_BAR: Chart = {
  key: C_MAJOR,
  meter: '4/4',
  sections: [{ systems: [[wholeBar({ root: note('C'), quality: 'maj' })]] }],
}

const BASE = figurePattern('roll', 'b1', 'o')

export function figureRoll(hand: 'rh' | 'lh', figure: Figure): RollNote[] {
  const performance = arrange(C_BAR, {
    tonic: note('C'),
    pattern: BASE,
    ...(hand === 'rh'
      ? { rh: figure }
      : { lh: figure.kind === 'events' ? figure : figure.withoutTune }),
  })
  const bar = performance.totalTicks
  const notes = performance.notes.filter((n) => n.hand === hand && !n.silent)
  const pitches = notes.map((n) => n.midi)
  const low = Math.min(...pitches)
  const span = Math.max(...pitches) - low
  return notes.map((n) => ({
    start: n.startTick / bar,
    length: Math.min(n.durationTicks, bar - n.startTick) / bar,
    height: span === 0 ? 0.5 : (n.midi - low) / span,
  }))
}
