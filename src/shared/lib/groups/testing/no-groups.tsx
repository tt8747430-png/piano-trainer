import type { ReactNode } from 'react'
import type { GroupsPort } from '@/shared/api/groups'
import { GroupsProvider } from '../provider'

const refused = () => Promise.resolve({ ok: false, reason: 'offline' } as const)

const noGroups: GroupsPort = {
  groups: refused,
  members: refused,
  create: refused,
  rename: refused,
  setInviteOpen: refused,
  remove: refused,
  leave: refused,
  removeMember: refused,
  invite: refused,
  join: refused,
  shared: refused,
  share: refused,
  unshare: refused,
  writeSongs: refused,
}

export const NoGroups = ({
  answers,
  children,
}: {
  answers?: Partial<GroupsPort>
  children: ReactNode
}) => <GroupsProvider groups={{ ...noGroups, ...answers }}>{children}</GroupsProvider>
