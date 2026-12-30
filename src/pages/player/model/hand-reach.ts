import { chordsOutOfReach } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import { printedBars, writtenBarOf } from '@/features/playback'
import type { HandReachSaid } from '@/widgets/player-setup'

export function handReach(performance: Performance): HandReachSaid | null {
  const { bars, notes } = performance
  const hands = (['rh', 'lh'] as const).map((hand) =>
    notes.filter((note) => note.hand === hand && note.staff === undefined && !note.silent),
  )
  if (hands.every((own) => own.length === 0)) return null
  const places = new Map<string, number>()
  hands.forEach((own, hand) => {
    for (const { at } of chordsOutOfReach(own)) {
      const played = bars.findLastIndex((bar) => bar.startTick <= at)
      const into = at - (bars[played]?.startTick ?? 0)
      const written = `${hand} ${writtenBarOf(performance, played)} ${into}`
      places.set(written, Math.min(places.get(written) ?? played, played))
    }
  })
  const first = Math.min(...places.values())
  return { count: places.size, bar: printedBars(performance)[first] ?? 1 }
}
