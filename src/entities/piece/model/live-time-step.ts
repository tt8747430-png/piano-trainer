import { isRecord } from '@/shared/lib'

const timed = (live: unknown): unknown =>
  isRecord(live) && Array.isArray(live.beats)
    ? {
        ...live,
        beats: live.beats.map((beat: unknown) => (isRecord(beat) ? { ...beat, time: 0 } : beat)),
      }
    : live

export function liveBeatsNameTheirTime(saved: unknown): unknown {
  if (!isRecord(saved) || !isRecord(saved.liveTempo)) return saved
  return {
    ...saved,
    liveTempo: Object.fromEntries(
      Object.entries(saved.liveTempo).map(([song, live]) => [song, timed(live)]),
    ),
  }
}
