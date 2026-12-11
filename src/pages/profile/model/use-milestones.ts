import { MILESTONES, useProgress, type MilestoneId } from '@/entities/progress'

export function useMilestones(): { id: MilestoneId; day: string | null }[] {
  const earned = useProgress((state) => state.earned)
  return MILESTONES.map(({ id }) => ({ id, day: earned[id] ?? null })).toSorted(
    (a, b) => (b.day ?? '').localeCompare(a.day ?? '') || 0,
  )
}
