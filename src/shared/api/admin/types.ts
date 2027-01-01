import type { AccountRole } from '../auth'
import type { NetResult } from '../network'

export interface AdminAccount {
  readonly id: string
  readonly email: string
  readonly name: string
  readonly role: AccountRole
  readonly joinedAt: string
  readonly lastSignInAt: string | null
}

export interface Group {
  readonly id: string
  readonly name: string
  readonly members: readonly string[]
}

export type SwitchState = 'everyone' | 'nobody' | 'groups'

export interface FeatureSwitch {
  readonly key: string
  readonly label: string
  readonly state: SwitchState
  readonly groups: readonly string[]
}

export interface Report {
  readonly itemId: string
  readonly itemTitle: string
  readonly authorId: string
  readonly authorName: string
  readonly hidden: boolean
  readonly reporterId: string
  readonly reason: string
  readonly note: string
  readonly reportedAt: string
}

export interface LogEntry {
  readonly at: string
  readonly adminId: string | null
  readonly action: string
  readonly target: string
  readonly name: string | null
  readonly memberId: string | null
}

export interface ErrorEntry {
  readonly at: string
  readonly message: string
  readonly stack: string
  readonly path: string
  readonly build: string
}

export const NEWEST_KEPT = 100

export interface AdminPort {
  accounts(query: string): Promise<NetResult<readonly AdminAccount[]>>
  setRole(userId: string, role: AccountRole): Promise<NetResult<void>>
  groups(): Promise<NetResult<readonly Group[]>>
  createGroup(name: string): Promise<NetResult<Group>>
  deleteGroup(id: string): Promise<NetResult<void>>
  setMember(groupId: string, userId: string, member: boolean): Promise<NetResult<void>>
  switches(): Promise<NetResult<readonly FeatureSwitch[]>>
  createSwitch(key: string, label: string): Promise<NetResult<void>>
  saveSwitch(feature: FeatureSwitch): Promise<NetResult<void>>
  reports(): Promise<NetResult<readonly Report[]>>
  hide(itemId: string, hidden: boolean): Promise<NetResult<void>>
  block(userId: string): Promise<NetResult<void>>
  dismiss(itemId: string, reporterId: string): Promise<NetResult<void>>
  activity(): Promise<NetResult<readonly LogEntry[]>>
  errors(): Promise<NetResult<readonly ErrorEntry[]>>
  errorsSince(at: string): Promise<NetResult<readonly Pick<ErrorEntry, 'message'>[]>>
  feedback(): Promise<NetResult<readonly ErrorEntry[]>>
}

export interface FeaturesPort {
  mine(): Promise<NetResult<readonly string[]>>
}
