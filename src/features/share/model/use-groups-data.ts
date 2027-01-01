import { useEffect, useState, useSyncExternalStore } from 'react'
import type { LearnerGroup, SharedPlaylist } from '@/shared/api/groups'
import type { NetFailure } from '@/shared/api/network'
import { useAccount } from '@/shared/lib/account'
import { useGroups } from '@/shared/lib/groups'
import { createVisitMemory, useBackOnline } from '@/shared/lib'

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

let round = 0
const readers = new Set<() => void>()
const follow = (reader: () => void) => {
  readers.add(reader)
  return () => void readers.delete(reader)
}
const reload = () => {
  round += 1
  for (const reader of readers) reader()
}

export function useGroupsData(): { data: GroupsData; reload: () => void } {
  const port = useGroups()
  const { account, ready } = useAccount()
  const [held, setData] = useState<GroupsData>(() => VISITS.read(port, '') ?? { kind: 'loading' })
  const asked = useSyncExternalStore(follow, () => round)
  useEffect(() => {
    if (!account) return
    let current = true
    void Promise.all([port.groups(), port.shared()]).then(([groups, shared]) => {
      if (!current) return
      if (!groups.ok) setData({ kind: 'failed', reason: groups.reason })
      else if (!shared.ok) setData({ kind: 'failed', reason: shared.reason })
      else {
        const read: GroupsData = { kind: 'ready', groups: groups.value, shared: shared.value }
        VISITS.keep(port, '', read)
        setData(read)
      }
    })
    return () => {
      current = false
    }
  }, [port, account, asked])
  useBackOnline(held.kind === 'failed' && held.reason === 'offline', reload)
  return { data: !ready ? { kind: 'loading' } : account ? held : { kind: 'guest' }, reload }
}
