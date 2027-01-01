import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { LearnerProfile, ProfilePort } from '@/shared/api/profile'
import type { NetResult } from '@/shared/api/network'
import { ProfileContextOf, type ProfileContext, type ProfileState } from './profile-context'
import { useOnline } from '../use-online'
import { useAccountContext } from './context'
import { keepGuest, keepIdentity, lastIdentity } from './last-identity'

export function ProfileProvider({ port, children }: { port: ProfilePort; children: ReactNode }) {
  const { account, ready, unreadable } = useAccountContext()
  const online = useOnline()
  const id = account?.id ?? null
  const [held, setHeld] = useState<{ id: string; state: ProfileState } | null>(null)
  const [attempt, setAttempt] = useState(0)
  const saves = useRef(0)
  useEffect(() => {
    if (!id || !online) return
    let current = true
    const before = saves.current
    void port.read().then((result) => {
      if (!current || saves.current !== before) return
      setHeld((was) =>
        result.ok
          ? { id, state: { kind: 'ready', profile: result.value } }
          : was?.id === id && was.state.kind === 'ready'
            ? was
            : { id, state: { kind: 'failed' } },
      )
    })
    return () => {
      current = false
    }
  }, [port, id, online, attempt])
  const state = useMemo<ProfileState>(() => {
    if (!id) return { kind: 'guest' }
    if (held?.id === id) return held.state
    return { kind: online ? 'loading' : 'failed' }
  }, [id, held, online])
  const last = useMemo(() => (id ? lastIdentity(id) : null), [id])
  useEffect(() => {
    if (account && state.kind === 'ready')
      keepIdentity(account.id, {
        name: state.profile.name || account.name || account.email,
        avatar: state.profile.avatar,
      })
    else if (ready && !unreadable && !account) keepGuest()
  }, [account, ready, unreadable, state])
  const kept = useCallback(
    async (asked: Promise<NetResult<LearnerProfile>>) => {
      const result = await asked
      if (result.ok && id) {
        saves.current += 1
        setHeld({ id, state: { kind: 'ready', profile: result.value } })
      }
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
