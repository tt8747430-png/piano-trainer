import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { LearnerProfile, ProfilePort } from '@/shared/api/profile'
import type { NetResult } from '@/shared/api/network'
import { ProfileContextOf, type ProfileContext, type ProfileState } from './profile-context'
import { useOnline } from '../use-online'
import { useAccountContext } from './context'
import { keepGuest, keepIdentity, lastIdentity } from './last-identity'

export function ProfileProvider({ port, children }: { port: ProfilePort; children: ReactNode }) {
  const { account, ready } = useAccountContext()
  const online = useOnline()
  const id = account?.id ?? null
  const [held, setHeld] = useState<{ id: string; state: ProfileState } | null>(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!id || !online) return
    let current = true
    void port.read().then((result) => {
      if (!current) return
      setHeld((before) =>
        result.ok
          ? { id, state: { kind: 'ready', profile: result.value } }
          : before?.id === id && before.state.kind === 'ready'
            ? before
            : { id, state: { kind: 'failed' } },
      )
    })
    return () => {
      current = false
    }
  }, [port, id, online, attempt])
  const state = useMemo<ProfileState>(
    () => (!id ? { kind: 'guest' } : held?.id === id ? held.state : { kind: 'loading' }),
    [id, held],
  )
  const last = useMemo(() => (id ? lastIdentity(id) : null), [id])
  useEffect(() => {
    if (account && state.kind === 'ready')
      keepIdentity(account.id, {
        name: state.profile.name || account.name || account.email,
        avatar: state.profile.avatar,
      })
    else if (ready && !account) keepGuest()
  }, [account, ready, state])
  const kept = useCallback(
    async (asked: Promise<NetResult<LearnerProfile>>) => {
      const result = await asked
      if (result.ok && id) setHeld({ id, state: { kind: 'ready', profile: result.value } })
      return result
    },
    [id],
  )
  const value = useMemo<ProfileContext>(
    () => ({
      state,
      last,
      port,
      retry: () => {
        setHeld(null)
        setAttempt((count) => count + 1)
      },
      save: (patch) => kept(port.save(patch)),
      uploadAvatar: (picture) => kept(port.uploadAvatar(picture)),
      removeAvatar: () => kept(port.removeAvatar()),
    }),
    [state, last, port, kept],
  )
  return <ProfileContextOf value={value}>{children}</ProfileContextOf>
}
