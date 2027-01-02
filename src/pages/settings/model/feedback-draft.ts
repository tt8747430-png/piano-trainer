import { create } from 'zustand'
import { useAccount } from '@/shared/lib/account'

const useDrafts = create<Readonly<Record<string, string>>>()(() => ({}))

export function useFeedbackDraft() {
  const { account } = useAccount()
  const learner = account?.id ?? ''
  const text = useDrafts((drafts) => drafts[learner] ?? '')
  const write = (next: string) => useDrafts.setState({ [learner]: next })
  return [text, write] as const
}
