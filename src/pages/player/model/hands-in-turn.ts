import { readLoop, type BarRange } from '@/features/playback'
import type { Hands } from '@piano/music'
import { isStruck, playedBy, type Performance } from '@piano/music/arrangement'
import type { PlayerSearch } from './player-search'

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

export function withTurn(
  change: Partial<PlayerSearch>,
  turn: Hands | undefined,
  performance: Pick<Performance, 'beatGroups' | 'notes' | 'bars'>,
): Partial<PlayerSearch> {
  if (turn === undefined) return change
  if ('hands' in change) return { ...change, turns: undefined }
  if (!('loop' in change)) return change
  const loop = readLoop(change.loop, performance.bars.length)
  return { ...change, turns: loop ? turnsIn(performance, loop)[0] : undefined }
}
