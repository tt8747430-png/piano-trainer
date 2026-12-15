const TAPS_KEPT = 5

const TAP_PAUSE = 2000

const STRAY = 1.5

export function tapTempo(
  taps: readonly number[],
  time: number,
): { readonly taps: readonly number[]; readonly bpm: number | null } {
  const last = taps.at(-1)
  const before = last !== undefined && time - last < TAP_PAUSE ? taps : []
  const head = before[0]
  const mean =
    before.length > 1 && head !== undefined ? ((last ?? head) - head) / (before.length - 1) : 0
  const stray =
    last !== undefined && mean > 0 && Math.max((time - last) / mean, mean / (time - last)) > STRAY
  const kept = (stray ? [last, time] : [...before, time]).slice(-TAPS_KEPT)
  const first = kept[0]
  if (kept.length < 2 || first === undefined) return { taps: kept, bpm: null }
  const gap = (time - first) / (kept.length - 1)
  return { taps: kept, bpm: Math.round(60000 / gap) }
}
