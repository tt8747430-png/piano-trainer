import type { VerdictMark } from '@piano/ui/music'

export function verdictHeads(
  ids: ReadonlyMap<string, readonly string[]>,
  verdicts: ReadonlyMap<string, VerdictMark>,
): ReadonlyMap<string, VerdictMark> {
  const heads = new Map<string, VerdictMark>()
  for (const [place, verdict] of verdicts)
    for (const id of ids.get(place) ?? []) heads.set(id, verdict)
  return heads
}
