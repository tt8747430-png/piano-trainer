import { useCallback, useEffect, useState } from 'react'
import type { NetFailure, NetResult } from '@/shared/api/network'

export type Loaded<T> =
  | { readonly kind: 'loading' }
  | { readonly kind: 'ready'; readonly value: T }
  | { readonly kind: 'failed'; readonly reason: NetFailure; readonly code?: string }

export function useLoaded<T>(load: () => Promise<NetResult<T>>): {
  loaded: Loaded<T>
  reload: () => void
} {
  const [loaded, setLoaded] = useState<Loaded<T>>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let current = true
    void load().then((result) => {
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
  }, [load, attempt])
  const reload = useCallback(() => {
    setLoaded((was) => (was.kind === 'failed' ? { kind: 'loading' } : was))
    setAttempt((n) => n + 1)
  }, [])
  return { loaded, reload }
}
