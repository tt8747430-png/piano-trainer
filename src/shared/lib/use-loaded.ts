import { useCallback, useEffect, useState } from 'react'
import { useBackOnline } from './use-back-online'
import type { VisitMemory } from './visit-memory'
import type { NetFailure, NetResult } from '@/shared/api/network'

export type Loaded<T> =
  | { readonly kind: 'loading' }
  | { readonly kind: 'ready'; readonly value: T }
  | { readonly kind: 'failed'; readonly reason: NetFailure; readonly code?: string }

export interface KeptVisit<T> {
  readonly memory: VisitMemory<T>
  readonly source: object
  readonly name?: string
}

export function useLoaded<T>(
  load: () => Promise<NetResult<T>>,
  { memory, source, name = '' }: KeptVisit<T>,
): {
  loaded: Loaded<T>
  answered: boolean
  reload: () => void
} {
  const [held, setHeld] = useState<{ readonly name: string; readonly loaded: Loaded<T> }>(() => {
    const value = memory.read(source, name)
    return { name, loaded: value === undefined ? { kind: 'loading' } : { kind: 'ready', value } }
  })
  const [missed, setMissed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let current = true
    void load().then((result) => {
      if (!current) return
      setMissed(!result.ok && result.reason === 'offline')
      if (result.ok) {
        memory.keep(source, name, result.value)
        setHeld({ name, loaded: { kind: 'ready', value: result.value } })
      } else
        setHeld((was) =>
          was.name === name && was.loaded.kind === 'ready'
            ? was
            : {
                name,
                loaded: {
                  kind: 'failed',
                  reason: result.reason,
                  ...(result.code ? { code: result.code } : {}),
                },
              },
        )
    })
    return () => {
      current = false
    }
  }, [load, attempt, memory, source, name])
  const reload = useCallback(() => {
    setHeld((was) =>
      was.loaded.kind === 'failed' ? { name: was.name, loaded: { kind: 'loading' } } : was,
    )
    setAttempt((n) => n + 1)
  }, [])
  useBackOnline(missed, reload)
  return { loaded: held.loaded, answered: held.name === name, reload }
}
