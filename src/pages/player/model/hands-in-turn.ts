import type { BarRange } from '@/features/playback'
import type { Hands } from '@piano/music'
import { isStruck, playedBy, type Performance } from '@piano/music/arrangement'

const EACH_THEN_BOTH = ['rh', 'lh', 'both'] as const satisfies readonly Hands[]

export type Turns = readonly [Hands, ...Hands[]]

export function turnsIn(
  { beatGroups, notes }: Pick<Performance, 'beatGroups' | 'notes'>,
  { first, last }: BarRange,
): Turns {
  const playing = new Set(
    beatGroups
      .filter(({ bar }) => bar >= first && bar <= last)
      .flatMap((group) => group.notes.flatMap((index) => notes[index] ?? []))
      .filter(isStruck)
      .map(playedBy),
  )
  return playing.size === 2 ? EACH_THEN_BOTH : ['both']
}

export const nextTurn = (turns: Turns, hands: Hands): Hands =>
  turns[turns.indexOf(hands) + 1] ?? turns[0]
