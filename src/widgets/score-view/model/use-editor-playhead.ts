import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { barsOf } from '@/entities/piece'
import { useEditorState, useScoreEditorContext } from '@/features/edit-score'
import { TICKS_PER_BEAT } from '@piano/music'
import { useHeardPlayhead, type HeardPlayhead } from './use-heard-playhead'

const SECONDS_PER_MINUTE = 60

export interface EditorPlayhead extends HeardPlayhead {
  readonly recording: boolean
}

export function useEditorPlayhead(): EditorPlayhead | null {
  const { heard, takes } = useScoreEditorContext()
  const played = useHeardPlayhead(heard)
  const { progress, elapsed, fromBar } = takes
  const now = useSyncExternalStore(progress.subscribe, progress.current)
  const draft = useEditorState((state) => state.draft)
  const { tempo } = draft
  const bars = useMemo(() => barsOf(draft), [draft])
  const from = bars[fromBar - 1]?.start ?? 0
  const bar = now?.stage === 'recording' ? now.bar : 0
  const clock = useCallback(
    () => from + (elapsed() * tempo * TICKS_PER_BEAT) / SECONDS_PER_MINUTE,
    [from, elapsed, tempo],
  )
  const recording = now !== null
  return useMemo(() => {
    if (recording)
      return {
        tick: bars[fromBar - 1 + bar]?.start ?? bars.at(-1)?.start ?? from,
        clock,
        after: ({ to }) => (bars.some(({ start }) => start === to) ? to : null),
        recording,
      }
    return played ? { ...played, recording } : null
  }, [recording, bars, fromBar, bar, from, clock, played])
}
