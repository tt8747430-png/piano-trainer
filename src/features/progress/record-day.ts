import { localDay } from '@/shared/lib'
import { withDay, type ProgressStore } from '@/entities/progress'

export function recordDay(store: ProgressStore, now: Date): void {
  const day = localDay(now)
  if (store.getState().days.includes(day)) return
  store.setState((state) => withDay(state, day))
}
