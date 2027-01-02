import type { NetResult } from '../network'

export const HANDLE_MAX = 24
export const HANDLE = new RegExp(`^[a-z0-9_]{3,${HANDLE_MAX}}$`)
export const NAME_MAX = 60
export const BIO_MAX = 160

export interface LearnerProfile {
  readonly name: string
  readonly handle: string | null
  readonly bio: string
  readonly avatar: string | null
  readonly public: boolean
  readonly joined: string
}

export type ProfilePatch = Partial<
  Pick<LearnerProfile, 'name' | 'handle' | 'bio' | 'avatar' | 'public'>
>

export interface ProfilePort {
  read(): Promise<NetResult<LearnerProfile>>
  save(patch: ProfilePatch): Promise<NetResult<LearnerProfile>>
  handleAvailable(handle: string): Promise<NetResult<boolean>>
  uploadAvatar(picture: Blob): Promise<NetResult<LearnerProfile>>
  removeAvatar(): Promise<NetResult<LearnerProfile>>
}
