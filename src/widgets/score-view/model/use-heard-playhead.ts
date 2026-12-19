import { useCallback, useMemo, useState } from 'react'
import type { Tick } from '@/shared/lib/music'
import { passTickAt } from '@/shared/lib/schedule'
import { usePlayhead, useServices } from '@/shared/lib/services'
import type { Heard } from '@/features/edit-score'

interface SheetPlayhead {
  readonly tick: Tick
  readonly clock: () => Tick | null
}

const still = (): null => null

const asWritten = (tick: Tick): Tick => tick

export function useHeardPlayhead(heard: Heard | null): SheetPlayhead | null {
  const { audio } = useServices()
  const seconds = useMemo(() => heard?.pass.cues.map((cue) => cue.at) ?? [], [heard])
  const reached = usePlayhead(heard?.handle ?? null, seconds)
  const written = heard?.written ?? asWritten
  const clock = useCallback(() => {
    if (!heard) return null
    const at = passTickAt(heard.pass, audio.now() - heard.handle.from)
    return at === null ? null : written(at)
  }, [audio, heard, written])
  const tick = heard ? (heard.pass.cues[reached ?? 0]?.tick ?? heard.pass.fromTick) : null
  const [left, setLeft] = useState<{ readonly heard: Heard; readonly tick: Tick } | null>(null)
  if (heard && tick !== null && (left?.heard !== heard || left.tick !== tick))
    setLeft({ heard, tick })
  const ended = left !== null && left.tick >= (left.heard.pass.cues.at(-1)?.tick ?? 0)
  return useMemo(() => {
    if (tick !== null) return { tick: written(tick), clock }
    return left && !ended
      ? { tick: (left.heard.written ?? asWritten)(left.tick), clock: still }
      : null
  }, [tick, clock, left, ended, written])
}
