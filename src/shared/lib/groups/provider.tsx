import type { ReactNode } from 'react'
import type { GroupsPort } from '@/shared/api/groups'
import { Context } from './context'

export function GroupsProvider({ groups, children }: { groups: GroupsPort; children: ReactNode }) {
  return <Context value={groups}>{children}</Context>
}
