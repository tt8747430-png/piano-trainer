import { isSkillId } from '@/shared/lib/music'
import { streakOf } from './days'
import { ratingOf } from './mastery'
import { practiceSeconds } from './time'
import type { ProgressState } from './types'

export interface PracticeRecord {
  readonly daysPractised: number
  readonly bestStreak: number
  readonly stepsLearned: number
  readonly lessonsDone: number
  readonly songsPlayed: number
  readonly songsLearned: number
  readonly practiceSeconds: number
  readonly skillsKnown: number
}

const count = (record: Readonly<Partial<Record<string, unknown>>>) => Object.keys(record).length

export function practiceRecord(state: ProgressState): PracticeRecord {
  return {
    daysPractised: state.days.length,
    bestStreak: streakOf(state.days, state.days.at(-1) ?? '').best,
    stepsLearned: count(state.learned),
    lessonsDone: count(state.lessons),
    songsPlayed: count(state.practised),
    songsLearned: Object.keys(state.learned).filter((step) => step.startsWith('piece:')).length,
    practiceSeconds: practiceSeconds(state),
    skillsKnown: Object.keys(state.answers)
      .filter(isSkillId)
      .filter((skill) => ratingOf(state.answers, skill) === 'known').length,
  }
}
