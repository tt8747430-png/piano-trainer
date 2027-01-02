import { useEffect, useState, useSyncExternalStore } from 'react'
import type { LearnerGroup, SharedPlaylist } from '@/shared/api/groups'
import type { NetFailure } from '@/shared/api/network'
import { useAccount } from '@/shared/lib/account'
import { useGroups } from '@/shared/lib/groups'
import { createVisitMemory, useBackOnline } from '@/shared/lib'

interface GroupsRead {
  readonly kind: 'ready'
  readonly groups: readonly LearnerGroup[]
  readonly shared: readonly SharedPlaylist[]
}

export type GroupsData =
  | { readonly kind: 'guest' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'failed'; readonly reason: NetFailure }
  | GroupsRead

interface Answer {
  readonly of: string
  readonly read?: GroupsRead
  readonly failed?: NetFailure
}

const VISITS = createVisitMemory<GroupsRead>()

const anything = () => true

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

export function useGroupsData(holds: (read: GroupsRead) => boolean = anything): {
  data: GroupsData
  reload: () => void
  forget: () => void
} {
  const port = useGroups()
  const { account, ready } = useAccount()
  const id = account?.id
  const [answer, setAnswer] = useState<Answer | null>(null)
  const asked = useSyncExternalStore(follow, () => round)
  useEffect(() => {
    if (id === undefined) return
    let current = true
    void Promise.all([port.groups(), port.shared()]).then(([groups, shared]) => {
      if (!current) return
      if (groups.ok && shared.ok) {
        const read: GroupsRead = { kind: 'ready', groups: groups.value, shared: shared.value }
        VISITS.keep(port, id, read)
        return setAnswer({ of: id, read })
      }
      const failed = groups.ok ? (shared.ok ? 'failed' : shared.reason) : groups.reason
      setAnswer((was) => ({ ...(was?.of === id ? was : { of: id }), failed }))
    })
    return () => {
      current = false
    }
  }, [port, id, asked])
  useBackOnline(answer?.failed === 'offline', reload)
  const dataOf = (): GroupsData => {
    if (id === undefined) return { kind: ready ? 'guest' : 'loading' }
    const { read, failed } = answer?.of === id ? answer : {}
    if (read && !failed) return read
    const known = read ?? VISITS.read(port, id)
    if (known && holds(known)) return known
    return failed ? { kind: 'failed', reason: failed } : { kind: 'loading' }
  }
  return { data: dataOf(), reload, forget: () => VISITS.forget(port) }
}
