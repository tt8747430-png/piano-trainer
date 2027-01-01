import { useCallback, useMemo, useSyncExternalStore } from 'react'
import type { RecorderProgressSource } from '@/features/edit-score'
import { writtenBarOf, writtenTicks } from '@/features/playback'
import type { PracticePlayer } from '@/widgets/player'
import { TICKS_PER_BEAT } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'

const SECONDS_PER_MINUTE = 60

export interface RecordingRun {
  readonly progress: RecorderProgressSource
  readonly elapsed: () => number
  readonly from: number
  readonly tempo: number
  readonly stop: () => void
}

const nothing = () => undefined

const NO_KEYS: Pick<PracticePlayer, 'marks' | 'wrong' | 'pedalKeys'> = {
  marks: new Map(),
  wrong: undefined,
  pedalKeys: new Set(),
}

export function useRecordedPlayer(
  player: PracticePlayer,
  run: RecordingRun,
  recording: boolean,
  printed: Performance,
  played: Performance,
): PracticePlayer {
  const { progress, elapsed, from, tempo, stop } = run
  const into = useSyncExternalStore(progress.subscribe, () => {
    const now = progress.current()
    return now?.stage === 'recording' ? now.bar : 0
  })
  const bar = Math.min(from + into, played.bars.length - 1)
  const onPaper = useMemo(
    () =>
      writtenTicks(
        played,
        printed.bars.map((each) => each.startTick),
      ),
    [played, printed],
  )
  const start = played.bars[from]?.startTick ?? 0
  const clock = useCallback(
    () => onPaper(start + (Math.max(0, elapsed()) * tempo * TICKS_PER_BEAT) / SECONDS_PER_MINUTE),
    [onPaper, start, elapsed, tempo],
  )
  const ahead = useCallback(
    () => played.bars.slice(bar).map((_, index) => writtenBarOf(played, bar + index)),
    [played, bar],
  )
  if (!recording) return player
  const at = onPaper(played.bars[bar]?.startTick ?? 0)
  const beatGroup = Math.max(
    0,
    printed.beatGroups.findLastIndex((group) => group.tick <= at),
  )
  return {
    ...player,
    ...NO_KEYS,
    practice: {
      ...player.practice,
      state: { ...player.practice.state, playing: true, beatGroup },
      clock,
      ahead,
      play: stop,
      stop,
      prev: nothing,
      playFromStart: nothing,
      next: nothing,
      back: stop,
      jumpToBeatGroup: nothing,
      turnBar: nothing,
    },
    toggleLoop: nothing,
    setLoop: nothing,
    reachLoop: nothing,
  }
}
