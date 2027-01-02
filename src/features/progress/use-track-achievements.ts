import { localDay, useSavesArrived } from '@/shared/lib'
import { useEffect, useRef } from 'react'
import { useNotificationsStoreApi, withNotices } from '@/entities/notification'
import {
  noticesOf,
  useProgressStoreApi,
  withEarned,
  type ProfileFigures,
} from '@/entities/progress'
import { useProfileFigures } from './use-profile-figures'

export function useTrackAchievements(): void {
  const figures = useProfileFigures()
  const progress = useProgressStoreApi()
  const notifications = useNotificationsStoreApi()
  const arrived = useSavesArrived()
  const seen = useRef<{ readonly figures: ProfileFigures; readonly arrived: number } | null>(null)
  useEffect(() => {
    const at = new Date()
    const before = seen.current
    seen.current = { figures, arrived }
    const state = progress.getState()
    const earned = withEarned(state, figures, localDay(at))
    if (earned !== state) progress.setState({ earned: earned.earned })
    if (!before || before.arrived !== arrived) return
    const added = noticesOf(before.figures, figures, state.earned, at.toISOString())
    if (added.length > 0)
      notifications.setState((held) => ({ notices: withNotices(held.notices, added) }))
  }, [figures, arrived, progress, notifications])
}
