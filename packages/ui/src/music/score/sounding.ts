import type { Tick } from '@piano/music'
import type { Head, HiddenRest, ScoreLayout } from './layout'

type Sounding = Partial<Pick<ScoreLayout, 'heads' | 'rests' | 'hiddenRests' | 'measures'>>

const lineOf = ({ staff, voice }: Pick<Head | HiddenRest, 'staff' | 'voice'>) => `${staff} ${voice}`

export function soundingHeads(
  { heads = [], rests = [], hiddenRests = [], measures = [] }: Sounding,
  at: Tick,
) {
  const barStart = measures.findLast((measure) => measure.startTick <= at)?.startTick ?? 0
  const latest = new Map<string, Tick>()
  for (const onset of [...heads, ...rests, ...hiddenRests])
    if (onset.tick >= barStart && onset.tick <= at)
      latest.set(lineOf(onset), Math.max(onset.tick, latest.get(lineOf(onset)) ?? 0))
  return heads.filter((head) => latest.get(lineOf(head)) === head.tick).map((head) => head.id)
}
