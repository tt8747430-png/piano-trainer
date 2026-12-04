import type { Performance } from '@/shared/lib/arrangement'
import type { Tick } from '@/shared/lib/music'

interface ChordEvent {
  readonly chord: number | null
  readonly at: Tick
}

export function chordEvents(performance: Performance): readonly ChordEvent[] {
  const events: ChordEvent[] = []
  let end = 0
  let held: string | null = null
  performance.chords.forEach((chord, index) => {
    if (chord.startTick > end && (events.length === 0 || held !== null)) {
      events.push({ chord: null, at: end })
      held = null
    }
    if (chord.symbol !== held) {
      events.push({ chord: index, at: chord.startTick })
      held = chord.symbol
    }
    end = Math.max(end, chord.startTick + chord.durationTicks)
  })
  return events
}

export const eventAt = (events: readonly ChordEvent[], tick: Tick): number =>
  Math.max(
    0,
    events.findLastIndex((event) => event.at <= tick),
  )
