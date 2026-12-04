import type { NetResult } from '../network'
import type { Json } from '../supabase'

export const GROUP_NAME_MAX = 60

export interface LearnerGroup {
  readonly id: string
  readonly name: string
  readonly picture: string
  readonly paint: string
  readonly mine: boolean
  readonly inviteCode: string
  readonly inviteOpen: boolean
  readonly members: number
}

export interface GroupMember {
  readonly userId: string
  readonly name: string
  readonly owner: boolean
  readonly me: boolean
}

export interface GroupInvite {
  readonly id: string
  readonly name: string
  readonly members: number
}

export interface FolderShare {
  readonly folderKey: string
  readonly name: string
  readonly picture: string
  readonly paint: string
  readonly songs: readonly Json[]
}

export interface SharedFolder extends FolderShare {
  readonly id: string
  readonly groupId: string
  readonly canEdit: boolean
  readonly mine: boolean
  readonly ownerName: string
  readonly updatedAt: string
}

export interface GroupsPort {
  groups(): Promise<NetResult<readonly LearnerGroup[]>>
  members(groupId: string): Promise<NetResult<readonly GroupMember[]>>
  create(name: string): Promise<NetResult<LearnerGroup>>
  rename(groupId: string, name: string): Promise<NetResult<void>>
  setInviteOpen(groupId: string, open: boolean): Promise<NetResult<void>>
  remove(groupId: string): Promise<NetResult<void>>
  leave(groupId: string): Promise<NetResult<void>>
  removeMember(groupId: string, userId: string): Promise<NetResult<void>>
  invite(code: string): Promise<NetResult<GroupInvite | null>>
  join(code: string): Promise<NetResult<string>>
  shared(): Promise<NetResult<readonly SharedFolder[]>>
  share(groupId: string, folder: FolderShare, canEdit: boolean): Promise<NetResult<void>>
  unshare(groupId: string, folderKey: string): Promise<NetResult<void>>
  writeSongs(sharedId: string, songs: readonly Json[]): Promise<NetResult<void>>
}
