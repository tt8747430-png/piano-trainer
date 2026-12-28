import { useCallback, useMemo, useState } from 'react'
import type { Tick } from '@piano/music'
import { passTickAt } from '@/shared/lib/schedule'
import { usePlayhead, useServices } from '@/shared/lib/services'
import type { Heard } from '@/features/edit-score'

export interface SheetPlayhead {
  readonly tick: Tick
  readonly clock: () => Tick | null
  readonly after: ((line: TickSpan) => Tick | null) | null
}

interface TickSpan {
  readonly from: Tick
  readonly to: Tick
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
  const after = useCallback(
    ({ from, to }: TickSpan) => {
      for (const cue of heard?.pass.cues.slice(reached ?? 0) ?? []) {
        const at = written(cue.tick)
        if (at < from || at >= to) return at
      }
      return null
    },
    [heard, reached, written],
  )
  const tick = heard ? (heard.pass.cues[reached ?? 0]?.tick ?? heard.pass.fromTick) : null
  const [left, setLeft] = useState<{ readonly heard: Heard; readonly tick: Tick } | null>(null)
  if (heard && tick !== null && (left?.heard !== heard || left.tick !== tick))
    setLeft({ heard, tick })
  const ended = left !== null && left.tick >= (left.heard.pass.cues.at(-1)?.tick ?? 0)
  return useMemo(() => {
    if (tick !== null) return { tick: written(tick), clock, after }
    return left && !ended
      ? { tick: (left.heard.written ?? asWritten)(left.tick), clock: still, after: null }
      : null
  }, [tick, clock, after, left, ended, written])
}
