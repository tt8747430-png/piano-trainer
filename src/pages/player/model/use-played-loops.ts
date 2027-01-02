import { useEffect, useEffectEvent, useMemo, useRef } from 'react'
import { useLoopName, type PieceId } from '@/entities/piece'
import { useProgress, useProgressStoreApi, withLoop } from '@/entities/progress'
import type { BarRange } from '@/features/playback'
import type { PracticePlayer } from '@/widgets/player'
import type { Performance } from '@piano/music/arrangement'
import { grownLoop, type LoopGrowth } from './growing-loop'

export interface NamedLoop extends BarRange {
  readonly name: string
}

export function usePlayedLoops(
  key: PieceId,
  { bars, meter }: Pick<Performance, 'bars' | 'meter'>,
  { loop, practice }: Pick<PracticePlayer, 'loop' | 'practice'>,
  growth: LoopGrowth | undefined,
): readonly NamedLoop[] {
  const loopName = useLoopName({ bars, meter })
  const progress = useProgressStoreApi()
  const played = useProgress((state) => state.loops[key])
  const { playing } = practice.state
  const last = useRef<{ readonly key: PieceId; readonly loop: BarRange } | null>(null)
  const grownFrom = (looped: BarRange): BarRange | undefined => {
    const before = last.current?.key === key ? last.current.loop : null
    if (!growth || !before) return undefined
    const grown = grownLoop(before, growth, bars.length)
    return grown.first === looped.first && grown.last === looped.last ? before : undefined
  }
  const remember = useEffectEvent((looped: BarRange) => {
    const from = grownFrom(looped)
    last.current = { key, loop: looped }
    if (looped.last - looped.first + 1 === bars.length) return
    progress.setState(({ loops }) => ({ loops: withLoop(loops, key, looped, from) }))
  })
  useEffect(() => {
    if (playing && loop) remember(loop)
  }, [playing, loop])
  return useMemo(() => {
    const kept = (played ?? []).filter(({ last }) => last < bars.length)
    const listed = kept.some(({ first, last }) => first === loop?.first && last === loop.last)
    return [...kept, ...(loop && !listed ? [loop] : [])]
      .toSorted((a, b) => a.first - b.first || a.last - b.last)
      .map(({ first, last }) => ({ first, last, name: loopName({ first, last }) }))
  }, [played, loop, bars, loopName])
}
