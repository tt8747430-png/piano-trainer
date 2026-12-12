import type { Performance } from '@/shared/lib/arrangement'
import { audibleHands, barSounds, schedule } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'

export const WHOLE_SONG = -1

export function useChartPlayback(
  performance: Performance,
  tempo: number,
): { playing: number | null; toggleBar: (bar: number) => void; toggleAll: () => void } {
  const playback = usePlayback<number>()
  const hands = audibleHands('both')
  return {
    playing: playback.playing,
    toggleBar: (bar) => playback.toggle(bar, () => barSounds(performance, bar, { tempo, hands })),
    toggleAll: () =>
      playback.toggle(WHOLE_SONG, () => schedule(performance, { tempo, hands }).sounds),
  }
}
