import { createContext, use } from 'react'
import type { NetResult } from '@/shared/api/network'
import type { LastIdentity } from './last-identity'
import type { LearnerProfile, ProfilePatch, ProfilePort } from '@/shared/api/profile'

export type ProfileState =
  | { readonly kind: 'guest' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'ready'; readonly profile: LearnerProfile }
  | { readonly kind: 'failed' }

export interface ProfileContext {
  readonly state: ProfileState
  readonly last: LastIdentity | null
  readonly port: ProfilePort
  readonly retry: () => void
  readonly save: (patch: ProfilePatch) => Promise<NetResult<LearnerProfile>>
  readonly uploadAvatar: (picture: Blob) => Promise<NetResult<LearnerProfile>>
  readonly removeAvatar: () => Promise<NetResult<LearnerProfile>>
}

export const ProfileContextOf = createContext<ProfileContext | null>(null)

export function useLearnerProfile(): ProfileContext {
  const context = use(ProfileContextOf)
  if (!context) throw new Error('useLearnerProfile was called outside <ProfileProvider>')
  return context
}
