import type { LearnerProfile } from '@/shared/api/profile'
import { useAccount } from './hooks'
import { useLearnerProfile } from './profile-context'

export interface LearnerIdentity {
  readonly name: string
  readonly picture: LearnerProfile['avatar']
}

export function useLearnerIdentity(): LearnerIdentity | null {
  const { account } = useAccount()
  const { state, last } = useLearnerProfile()
  if (!account) return null
  const profile = state.kind === 'ready' ? state.profile : last
  return {
    name: profile?.name || account.name || account.email,
    picture: profile?.avatar ?? null,
  }
}
