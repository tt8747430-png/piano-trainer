import type { ReactNode } from 'react'
import { PageFollowContext } from '@piano/ui/music'
import { selectScoreView, useSettings } from '@/entities/settings'

export function PageFollow({ children }: { children: ReactNode }) {
  const follow = useSettings((state) => selectScoreView(state).pageFollow)
  return <PageFollowContext value={follow}>{children}</PageFollowContext>
}
