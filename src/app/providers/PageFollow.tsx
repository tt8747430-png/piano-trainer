import { useMemo, type ReactNode } from 'react'
import { PageFollowContext } from '@piano/ui/music'
import { selectScoreView, useSettings } from '@/entities/settings'

export function PageFollow({ children }: { children: ReactNode }) {
  const follow = useSettings((state) => selectScoreView(state).pageFollow)
  const nextLine = useSettings((state) => selectScoreView(state).nextLine)
  const following = useMemo(() => ({ follow, nextLine }), [follow, nextLine])
  return <PageFollowContext value={following}>{children}</PageFollowContext>
}
