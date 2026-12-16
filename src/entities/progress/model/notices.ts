import { noticeOf, type Notice } from '@/entities/notification/@x/progress'
import { badgesOf } from './badges'
import { levelOf, MILESTONES, type ProfileFigures } from './milestones'

export function noticesOf(before: ProfileFigures, after: ProfileFigures, at: string): Notice[] {
  const notices: Notice[] = []
  const level = levelOf(after.practiceSeconds)
  if (level > levelOf(before.practiceSeconds)) notices.push(noticeOf('level', String(level), at))
  const was = new Map(badgesOf(before).map((badge) => [badge.id, badge.earned]))
  for (const badge of badgesOf(after))
    for (let tier = (was.get(badge.id) ?? 0) + 1; tier <= badge.earned; tier++)
      notices.push(noticeOf('tier', `${badge.id}:${tier}`, at))
  for (const { id, figure, goal } of MILESTONES)
    if (after[figure] >= goal && before[figure] < goal) notices.push(noticeOf('milestone', id, at))
  if (after.bestStreak > before.bestStreak && after.bestStreak >= 2)
    notices.push(noticeOf('streak', String(after.bestStreak), at))
  if (after.bestAccuracy > before.bestAccuracy)
    notices.push(noticeOf('accuracy', String(after.bestAccuracy), at))
  return notices
}
