const ON_BEAT = 0.1
const ON_BEAT_MS = { least: 40, most: 120 } as const

export const onBeatMs = (tempo: number): number =>
  Math.min(ON_BEAT_MS.most, Math.max(ON_BEAT_MS.least, (ON_BEAT * 60_000) / tempo))
