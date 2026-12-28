import type { Tick } from '@piano/music'
import type { Head, Rest, ScoreLayout } from './layout'

type Sounding = Partial<Pick<ScoreLayout, 'heads' | 'rests' | 'measures'>>

const voiceOf = ({ staff, layer = 0 }: Pick<Head | Rest, 'staff' | 'layer'>) => `${staff} ${layer}`

export function soundingHeads({ heads = [], rests = [], measures = [] }: Sounding, at: Tick) {
  const barStart = measures.findLast((measure) => measure.startTick <= at)?.startTick ?? 0
  const latest = new Map<string, Tick>()
  for (const onset of [...heads, ...rests])
    if (onset.tick >= barStart && onset.tick <= at)
      latest.set(voiceOf(onset), Math.max(onset.tick, latest.get(voiceOf(onset)) ?? 0))
  return heads.filter((head) => latest.get(voiceOf(head)) === head.tick).map((head) => head.id)
}
