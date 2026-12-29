import { useCallback, useEffect, useState } from 'react'
import type { LearnerGroup, SharedPlaylist } from '@/shared/api/groups'
import type { NetFailure } from '@/shared/api/network'
import { useAccount } from '@/shared/lib/account'
import { useGroups } from '@/shared/lib/groups'
import { createVisitMemory, useOnline } from '@/shared/lib'

export type GroupsData =
  | { readonly kind: 'guest' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'failed'; readonly reason: NetFailure }
  | {
      readonly kind: 'ready'
      readonly groups: readonly LearnerGroup[]
      readonly shared: readonly SharedPlaylist[]
    }

const VISITS = createVisitMemory<GroupsData>()

export function useGroupsData(): { data: GroupsData; reload: () => void } {
  const port = useGroups()
  const { account, ready } = useAccount()
  const online = useOnline()
  const [held, setData] = useState<GroupsData>(() => VISITS.read(port, '') ?? { kind: 'loading' })
  const [round, setRound] = useState(0)
  useEffect(() => {
    if (!account) return
    let current = true
    void Promise.all([port.groups(), port.shared()]).then(([groups, shared]) => {
      if (!current) return
      const failed = groups.ok ? (shared.ok ? null : shared.reason) : groups.reason
      if (failed)
        setData((now) =>
          failed === 'offline' && now.kind === 'ready' ? now : { kind: 'failed', reason: failed },
        )
      if (groups.ok && shared.ok) {
        const read: GroupsData = { kind: 'ready', groups: groups.value, shared: shared.value }
        VISITS.keep(port, '', read)
        setData(read)
      }
    })
    return () => {
      current = false
    }
  }, [port, account, round, online])
  const reload = useCallback(() => setRound((was) => was + 1), [])
  return { data: !ready ? { kind: 'loading' } : account ? held : { kind: 'guest' }, reload }
}
