import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react'
import { useServices } from '@/shared/lib/services'
import { steadyTicker } from '@/shared/lib/ticker'
import { createChordEngine, type BoxPlace, type PlayPlan, type TransportState } from './engine'

interface ChordTransport extends TransportState {
  ready(): Promise<void>
  play(loop?: number | null, from?: BoxPlace, at?: number): number
  stop(): void
  readonly looped: number | null
  setLoop(section: number | null): void
  nextBar(): number
}

export function useChordTransport(
  plan: PlayPlan,
  onBar: (bar: number, at: number) => void = () => {},
): ChordTransport {
  const { audio } = useServices()
  const [{ engine, listeners, setPlan }] = useState(() => {
    let current = plan
    let heard = onBar
    const listeners = new Set<() => void>()
    const engine = createChordEngine({
      audio,
      ticker: steadyTicker(50),
      plan: () => current,
      onChange: () => listeners.forEach((listener) => listener()),
      onBar: (bar, at) => heard(bar, at),
    })
    return {
      engine,
      listeners,
      setPlan: (next: PlayPlan, listener: typeof onBar) => {
        current = next
        heard = listener
      },
    }
  })
  useLayoutEffect(() => setPlan(plan, onBar))
  const [looped, setLooped] = useState<number | null>(null)
  useEffect(() => () => engine.dispose(), [engine])
  const state = useSyncExternalStore((onChange) => {
    listeners.add(onChange)
    return () => listeners.delete(onChange)
  }, engine.state)
  return {
    ...state,
    ready: engine.ready,
    play: (loop = looped, from, at) =>
      engine.play({ loop, ...(from ? { from } : {}), ...(at === undefined ? {} : { at }) }),
    stop: engine.stop,
    nextBar: engine.nextBar,
    looped,
    setLoop: (section) => {
      setLooped(section)
      engine.loop(section)
    },
  }
}
