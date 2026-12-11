import { useMemo } from 'react'
import type { PlayHandle } from '@/shared/api/audio'
import type { Tick } from '@/shared/lib/music'
import type { TimedMusic } from '@/shared/lib/notation'
import { usePlayhead } from '@/shared/lib/services'
import { onsetsOf } from './staff-taps'

export function useStaffPlayhead(
  play: PlayHandle | null,
  music: TimedMusic,
  tempo: number,
  from: Tick = 0,
): Tick | null {
  const onsets = useMemo(() => onsetsOf(music, tempo), [music, tempo])
  const at = usePlayhead(play, onsets.seconds)
  const tick = at === null ? undefined : onsets.ticks[at]
  return tick === undefined ? null : from + tick
}
