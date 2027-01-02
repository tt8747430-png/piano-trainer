import { waitsForNotes } from '@/features/playback'
import { useAtTheKeys, usePracticeClock } from '@/features/progress'
import { usePracticePlayer, type PracticePlayer } from '@/widgets/player'

export function useTimedPlayer(...played: Parameters<typeof usePracticePlayer>): {
  readonly player: PracticePlayer
  readonly atTheKeys: boolean
} {
  const player = usePracticePlayer(...played)
  const { state } = player.practice
  const waiting = state.playing && waitsForNotes(state.mode)
  const atTheKeys = useAtTheKeys(
    state.playing && !waiting,
    waiting,
    `${state.beatGroup}:${state.received.length}:${state.ahead.length}:${state.wrongHere.length}`,
  )
  usePracticeClock(atTheKeys)
  return { player, atTheKeys }
}
