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
  reload: () => void
} {
  const [loaded, setLoaded] = useState<Loaded<T>>(() => {
    const value = memory.read(source, name)
    return value === undefined ? { kind: 'loading' } : { kind: 'ready', value }
  })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let current = true
    void load().then((result) => {
      if (current && result.ok) memory.keep(source, name, result.value)
      if (current)
        setLoaded(
          result.ok
            ? { kind: 'ready', value: result.value }
            : {
                kind: 'failed',
                reason: result.reason,
                ...(result.code ? { code: result.code } : {}),
              },
        )
    })
    return () => {
      current = false
    }
  }, [load, attempt, memory, source, name])
  const reload = useCallback(() => {
    setLoaded((was) => (was.kind === 'failed' ? { kind: 'loading' } : was))
    setAttempt((n) => n + 1)
  }, [])
  useBackOnline(loaded.kind === 'failed' && loaded.reason === 'offline', reload)
  return { loaded, reload }
}
