import { useCallback, useMemo, useState } from 'react'
import type { Tick } from '@/shared/lib/music'
import { passTickAt } from '@/shared/lib/schedule'
import { usePlayhead, useServices } from '@/shared/lib/services'
import type { Heard } from './editor-context'

/** The playhead as the sheet draws it: where it stands, and the clock it follows while it plays. */
interface SheetPlayhead {
  readonly tick: Tick
  readonly clock: () => Tick | null
}

/** A playhead left still: no clock to follow. */
const still = (): null => null

/**
 * Where Play is while it plays (ADR 0096): the onset it reached (looked at again as each sounds) and
 * the clock the playhead follows between them, on the piece's ticks. Stopped before its end, the
 * line stays where it was left; run to its end, it is gone (the boards' editor PLAYHEAD).
 */
export function useHeardPlayhead(heard: Heard | null): SheetPlayhead | null {
  const { audio } = useServices()
  const seconds = useMemo(() => heard?.pass.cues.map((cue) => cue.at) ?? [], [heard])
  const reached = usePlayhead(heard?.handle ?? null, seconds)
  const clock = useCallback(
    () => (heard ? passTickAt(heard.pass, audio.now() - heard.handle.from) : null),
    [audio, heard],
  )
  const tick = heard ? (heard.pass.cues[reached ?? 0]?.tick ?? heard.pass.fromTick) : null
  // The last place heard, kept once Play stops short of the pass's last onset.
  const [left, setLeft] = useState<{ readonly heard: Heard; readonly tick: Tick } | null>(null)
  if (heard && tick !== null && (left?.heard !== heard || left.tick !== tick))
    setLeft({ heard, tick })
  const ended = left !== null && left.tick >= (left.heard.pass.cues.at(-1)?.tick ?? 0)
  return useMemo(() => {
    if (tick !== null) return { tick, clock }
    return left && !ended ? { tick: left.tick, clock: still } : null
  }, [tick, clock, left, ended])
}
