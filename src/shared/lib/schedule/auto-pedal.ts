import type { Performance } from '@/shared/lib/arrangement'
import { pedalLine, type PedalEvent, type Tick } from '@/shared/lib/music'

export function autoPedal(
  performance: Pick<Performance, 'chords' | 'bars' | 'notes' | 'totalTicks'>,
): PedalEvent[] {
  const presses: { from: Tick; to: Tick }[] = []
  if (performance.chords.length > 0) {
    let symbol: string | undefined
    for (const chord of performance.chords) {
      const last = presses.at(-1)
      const to = chord.startTick + chord.durationTicks
      if (last && chord.symbol === symbol && last.to === chord.startTick) last.to = to
      else presses.push({ from: chord.startTick, to })
      symbol = chord.symbol
    }
  } else
    performance.bars.forEach((bar, i) => {
      const from = bar.startTick
      const to = performance.bars[i + 1]?.startTick ?? performance.totalTicks
      const sounds = performance.notes.some(
        (note) => !note.silent && note.startTick >= from && note.startTick < to,
      )
      if (sounds) presses.push({ from, to })
    })
  return pedalLine(
    presses.flatMap(({ from, to }): PedalEvent[] => [
      { tick: from, kind: 'down' },
      { tick: Math.min(to, performance.totalTicks), kind: 'up' },
    ]),
  )
}

export function withPedal(performance: Performance): Performance {
  return performance.pedal.length > 0
    ? performance
    : { ...performance, pedal: autoPedal(performance) }
}
