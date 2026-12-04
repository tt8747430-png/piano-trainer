import { useCallback, useState } from 'react'
import type { NetFailure } from '@/shared/api/network'

export function useChangeProblem(reload: () => void) {
  const [problem, setProblem] = useState<NetFailure | null>(null)
  const after = useCallback(
    (result: { ok: true } | { ok: false; reason: NetFailure }) => {
      setProblem(result.ok ? null : result.reason)
      reload()
    },
    [reload],
  )
  return { problem, after }
}
