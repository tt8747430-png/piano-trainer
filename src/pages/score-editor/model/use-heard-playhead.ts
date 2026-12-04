import { useCallback, useMemo, useState } from 'react'
import type { Tick } from '@/shared/lib/music'
import { passTickAt } from '@/shared/lib/schedule'
import { usePlayhead, useServices } from '@/shared/lib/services'
import type { Heard } from './editor-context'

interface SheetPlayhead {
  readonly tick: Tick
  readonly clock: () => Tick | null
}

const still = (): null => null

export function useHeardPlayhead(heard: Heard | null): SheetPlayhead | null {
  const { audio } = useServices()
  const seconds = useMemo(() => heard?.pass.cues.map((cue) => cue.at) ?? [], [heard])
  const reached = usePlayhead(heard?.handle ?? null, seconds)
  const clock = useCallback(
    () => (heard ? passTickAt(heard.pass, audio.now() - heard.handle.from) : null),
    [audio, heard],
  )
  const tick = heard ? (heard.pass.cues[reached ?? 0]?.tick ?? heard.pass.fromTick) : null
  const [left, setLeft] = useState<{ readonly heard: Heard; readonly tick: Tick } | null>(null)
  if (heard && tick !== null && (left?.heard !== heard || left.tick !== tick))
    setLeft({ heard, tick })
  const ended = left !== null && left.tick >= (left.heard.pass.cues.at(-1)?.tick ?? 0)
  return useMemo(() => {
    if (tick !== null) return { tick, clock }
    return left && !ended ? { tick: left.tick, clock: still } : null
  }, [tick, clock, left, ended])
}
