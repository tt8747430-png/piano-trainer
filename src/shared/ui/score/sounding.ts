import type { Tick } from '@/shared/lib/music'
import type { ScoreLayout } from './layout'

export function soundingHeads(layout: Pick<ScoreLayout, 'heads' | 'rests'>, at: Tick): string[] {
  const latest = new Map<string, Tick>()
  for (const onset of [...(layout.heads ?? []), ...(layout.rests ?? [])])
    if (onset.tick <= at && onset.tick > (latest.get(onset.staff) ?? -1))
      latest.set(onset.staff, onset.tick)
  return (layout.heads ?? [])
    .filter((head) => latest.get(head.staff) === head.tick)
    .map((head) => head.id)
}
