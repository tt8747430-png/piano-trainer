import { useEffect, useEffectEvent, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { PieceId } from '@/entities/piece'
import { useProgress, useProgressStoreApi, withLoop } from '@/entities/progress'
import type { BarRange } from '@/features/playback'
import type { PracticePlayer } from '@/widgets/player'
import { opensOnPickup, printedBarNumber } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'

export interface NamedLoop extends BarRange {
  readonly name: string
}

export function usePlayedLoops(
  key: PieceId,
  { bars, meter }: Pick<Performance, 'bars' | 'meter'>,
  { loop, practice }: Pick<PracticePlayer, 'loop' | 'practice'>,
  grows: boolean,
): readonly NamedLoop[] {
  const { t } = useTranslation('player')
  const progress = useProgressStoreApi()
  const played = useProgress((state) => state.loops[key])
  const { playing } = practice.state
  const remember = useEffectEvent((looped: BarRange) => {
    if (looped.last - looped.first + 1 === bars.length) return
    progress.setState(({ loops }) => ({ loops: withLoop(loops, key, looped, grows) }))
  })
  useEffect(() => {
    if (playing && loop) remember(loop)
  }, [playing, loop])
  return useMemo(() => {
    const pickup = opensOnPickup(bars, meter)
    const numbered = (bar: number) => printedBarNumber(bars, bar, pickup)
    const kept = (played ?? []).filter(({ last }) => last < bars.length)
    const listed = kept.some(({ first, last }) => first === loop?.first && last === loop.last)
    return [...kept, ...(loop && !listed ? [loop] : [])]
      .toSorted((a, b) => a.first - b.first || a.last - b.last)
      .map(({ first, last }) => ({
        first,
        last,
        name:
          first === last
            ? t('line.one', { n: numbered(first) })
            : t('line.many', { first: numbered(first), last: numbered(last) }),
      }))
  }, [played, loop, bars, meter, t])
}
