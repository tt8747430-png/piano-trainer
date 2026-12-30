import { useState, type FormEvent } from 'react'
import type { NetResult } from '@/shared/api/network'
import { authProblem, type AuthProblem } from '@/shared/lib/account'

export function useAuthSubmit<T>({
  check = () => true,
  send,
  done,
}: {
  check?: () => boolean
  send: () => Promise<NetResult<T>>
  done: (value: T) => void
}) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<AuthProblem | null>(null)
  const submit = async (event?: FormEvent) => {
    event?.preventDefault()
    if (busy) return
    setProblem(null)
    if (!check()) return
    setBusy(true)
    const result = await send()
    setBusy(false)
    if (result.ok) done(result.value)
    else setProblem(authProblem(result))
  }
  return { busy, problem, setProblem, submit }
}
