import type { ChordPlace } from '@piano/music/arrangement'
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react'
import { useServices } from '@/shared/lib/services'
import { steadyTicker } from '@/shared/lib/ticker'
import { createChordEngine, type PlacedWindow, type PlayPlan, type TransportState } from './engine'

interface ChordTransport extends TransportState {
  ready(): Promise<void>
  play(from?: ChordPlace, at?: number): void
  stop(): void
  nextBar(): number
}

export function useChordTransport(
  plan: PlayPlan,
  onWindow: (window: PlacedWindow) => void,
): ChordTransport {
  const { audio } = useServices()
  const [{ engine, listeners, setPlan }] = useState(() => {
    let current = plan
    let heard = onWindow
    const listeners = new Set<() => void>()
    const engine = createChordEngine({
      audio,
      ticker: steadyTicker(50),
      plan: () => current,
      onChange: () => listeners.forEach((listener) => listener()),
      onWindow: (window) => heard(window),
    })
    return {
      engine,
      listeners,
      setPlan: (next: PlayPlan, listener: typeof onWindow) => {
        current = next
        heard = listener
      },
    }
  })
  useLayoutEffect(() => setPlan(plan, onWindow))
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
