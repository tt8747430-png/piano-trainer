import { badgesOf, type BadgeFigures } from './badges'
import { practiceRecord } from './record'
import { practiceSeconds } from './time'
import type { ProgressState } from './types'

export interface ProfileFigures extends BadgeFigures {
  readonly practiceSeconds: number
  readonly recordings: number
  readonly published: number
  readonly midi: number
  readonly bestAccuracy: number
}

export const MILESTONES = [
  { id: 'first-lesson', figure: 'lessonsDone', goal: 1 },
  { id: 'first-recording', figure: 'recordings', goal: 1 },
  { id: 'first-published', figure: 'published', goal: 1 },
  { id: 'first-midi', figure: 'midi', goal: 1 },
  { id: 'perfect-take', figure: 'bestAccuracy', goal: 100 },
] as const satisfies readonly {
  id: string
  figure: keyof ProfileFigures
  goal: number
}[]

export type MilestoneId = (typeof MILESTONES)[number]['id']

export const isMilestoneId = (value: unknown): value is MilestoneId =>
  MILESTONES.some((milestone) => milestone.id === value)

export const levelOf = (seconds: number): number => Math.floor(Math.sqrt(seconds / 60 / 10))

export function profileFigures(
  state: ProgressState,
  kept: { readonly recordings: number; readonly ownSongs: number; readonly folders: number },
): ProfileFigures {
  const record = practiceRecord(state)
  return {
    bestStreak: record.bestStreak,
    songsLearned: record.songsLearned,
    lessonsDone: record.lessonsDone,
    keysPractised: Object.keys(state.keys).length,
    daysPractised: record.daysPractised,
    libraryBuilt: kept.ownSongs + kept.folders,
    practiceSeconds: practiceSeconds(state),
    recordings: kept.recordings,
    published: state.firsts.published ? 1 : 0,
    midi: state.firsts.midi ? 1 : 0,
    bestAccuracy: Math.max(
      state.bestTake,
      ...Object.values(state.trainers).map((run) => run?.best ?? 0),
    ),
  }
}

export function earnedKeys(figures: ProfileFigures): string[] {
  const tiers = badgesOf(figures).flatMap((badge) =>
    Array.from({ length: badge.earned }, (_, i) => `${badge.id}:${i + 1}`),
  )
  const milestones = MILESTONES.filter(({ figure, goal }) => figures[figure] >= goal).map(
    ({ id }) => id,
  )
  return [...tiers, ...milestones]
}

export function withEarned(
  state: ProgressState,
  figures: ProfileFigures,
  today: string,
): ProgressState {
  const fresh = earnedKeys(figures).filter((key) => state.earned[key] === undefined)
  if (fresh.length === 0) return state
  return {
    ...state,
    earned: { ...state.earned, ...Object.fromEntries(fresh.map((key) => [key, today])) },
  }
}
