import { useCallback, useState, useSyncExternalStore } from 'react'
import type { MidiStatus } from '@/shared/api/midi'
import { useServices } from '@/shared/lib/services'

type HeardStatus = Exclude<MidiStatus, { readonly state: 'unsupported' }>

export type MidiConnection =
  | { readonly kind: 'unsupported' }
  | { readonly kind: 'idle' }
  | { readonly kind: 'connecting' }
  | { readonly kind: 'ready'; readonly status: HeardStatus }

export const isMidiConnected = (connection: MidiConnection): boolean =>
  connection.kind === 'ready' && connection.status.state === 'connected'

const NO_UNSUBSCRIBE = () => {}

export function useMidiConnection(): { connection: MidiConnection; connect: () => void } {
  const { midi } = useServices()
  const [connecting, setConnecting] = useState(false)
  const subscribe = useCallback(
    (onChange: () => void) => (midi ? midi.onStatus(onChange) : NO_UNSUBSCRIBE),
    [midi],
  )
  const status = useSyncExternalStore(subscribe, () => midi?.current() ?? null)
  const connect = useCallback(() => {
    if (!midi) return
    setConnecting(true)
    void midi.connect().finally(() => setConnecting(false))
  }, [midi])
  const connection: MidiConnection =
    !midi || status?.state === 'unsupported'
      ? { kind: 'unsupported' }
      : connecting
        ? { kind: 'connecting' }
        : status
          ? { kind: 'ready', status }
          : { kind: 'idle' }
  return { connection, connect }
}
