import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react'
import { useServices } from '@/shared/lib/services'
import { steadyTicker } from '@/shared/lib/ticker'
import { createChordEngine, type BoxPlace, type PlayPlan, type TransportState } from './engine'

interface ChordTransport extends TransportState {
  ready(): Promise<void>
  play(from?: BoxPlace, at?: number): number
  stop(): void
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
  useEffect(() => () => engine.dispose(), [engine])
  const state = useSyncExternalStore((onChange) => {
    listeners.add(onChange)
    return () => listeners.delete(onChange)
  }, engine.state)
  return {
    ...state,
    ready: engine.ready,
    play: (from, at) =>
      engine.play({ ...(from ? { from } : {}), ...(at === undefined ? {} : { at }) }),
    stop: engine.stop,
    nextBar: engine.nextBar,
  }
}
