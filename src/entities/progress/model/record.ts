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

const learnedOf = (state: ProgressState, kinds: readonly string[]): number =>
  Object.keys(state.learned).filter((step) => kinds.some((kind) => step.startsWith(`${kind}:`)))
    .length

const count = (record: Readonly<Partial<Record<string, unknown>>>) => Object.keys(record).length

export function practiceRecord(state: ProgressState): PracticeRecord {
  return {
    daysPractised: state.days.length,
    bestStreak: streakOf(state.days, state.days.at(-1) ?? '').best,
    stepsLearned: count(state.learned),
    lessonsDone: learnedOf(state, ['lesson', 'course']),
    songsPlayed: count(state.practised),
    songsLearned: learnedOf(state, ['piece']),
    practiceSeconds: practiceSeconds(state),
    skillsKnown: Object.keys(state.answers)
      .filter(isSkillId)
      .filter((skill) => ratingOf(state.answers, skill) === 'known').length,
  }
}
