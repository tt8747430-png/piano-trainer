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
  const id = account?.id
  const [held, setHeld] = useState<{ readonly of: string; readonly data: GroupsData } | null>(null)
  const [missed, setMissed] = useState(false)
  const asked = useSyncExternalStore(follow, () => round)
  useEffect(() => {
    if (id === undefined) return
    let current = true
    void Promise.all([port.groups(), port.shared()]).then(([groups, shared]) => {
      if (!current) return
      if (groups.ok && shared.ok) {
        const read: GroupsData = { kind: 'ready', groups: groups.value, shared: shared.value }
        VISITS.keep(port, id, read)
        setMissed(false)
        return setHeld({ of: id, data: read })
      }
      const reason = groups.ok ? (shared.ok ? 'failed' : shared.reason) : groups.reason
      setMissed(reason === 'offline')
      setHeld((was) => {
        const known = was?.of === id ? was.data : VISITS.read(port, id)
        return { of: id, data: known?.kind === 'ready' ? known : { kind: 'failed', reason } }
      })
    })
    return () => {
      current = false
    }
  }, [port, id, asked])
  useBackOnline(missed, reload)
  const known = id === undefined ? undefined : held?.of === id ? held.data : VISITS.read(port, id)
  const data: GroupsData =
    ready && id === undefined ? { kind: 'guest' } : (known ?? { kind: 'loading' })
  return { data, reload }
}
