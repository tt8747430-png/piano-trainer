import { useState } from 'react'
import type { LearnerProfile } from '@/shared/api/profile'
import { useAccount } from './hooks'
import { lastHere } from './last-identity'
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

export function useShownLearner(): LearnerIdentity | 'guest' | 'unknown' {
  const learner = useLearnerIdentity()
  const { account, ready, unreadable } = useAccount()
  const { state, last: known } = useLearnerProfile()
  const [last] = useState(lastHere)
  if (ready && !unreadable) {
    const nameless = account && !account.name && !known && state.kind === 'loading'
    return nameless ? 'unknown' : (learner ?? 'guest')
  }
  if (unreadable && last === 'unknown') return 'guest'
  return typeof last === 'string' ? last : { name: last.name, picture: last.avatar }
}
