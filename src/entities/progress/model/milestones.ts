import goals from '../content/goals.json'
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

const MILESTONE_IDS = [
  'first-lesson',
  'first-recording',
  'first-published',
  'first-midi',
  'perfect-take',
] as const
export type MilestoneId = (typeof MILESTONE_IDS)[number]

export const isMilestoneId = (value: unknown): value is MilestoneId =>
  MILESTONE_IDS.some((id) => id === value)

const MILESTONE_FIGURES: readonly (keyof ProfileFigures)[] = [
  'lessonsDone',
  'recordings',
  'published',
  'midi',
  'bestAccuracy',
]

interface Milestone {
  readonly id: MilestoneId
  readonly figure: keyof ProfileFigures
  readonly goal: number
}

export const MILESTONES: readonly Milestone[] = goals.milestones.map((row) => {
  const figure = MILESTONE_FIGURES.find((each) => each === row.figure)
  if (!isMilestoneId(row.id) || !figure)
    throw new Error(`Milestone "${row.id}" is not one the app draws`)
  return { id: row.id, figure, goal: row.goal }
})
if (
  MILESTONES.length !== MILESTONE_IDS.length ||
  MILESTONE_IDS.some((id) => !MILESTONES.some((milestone) => milestone.id === id))
)
  throw new Error('The milestones in goals.json must be the ones the app draws')

export const levelOf = (seconds: number): number => Math.floor(Math.sqrt(seconds / 60 / 10))

export function profileFigures(
  state: ProgressState,
  kept: { readonly recordings: number; readonly personalSongs: number; readonly playlists: number },
): ProfileFigures {
  const record = practiceRecord(state)
  return {
    bestStreak: record.bestStreak,
    songsLearned: record.songsLearned,
    lessonsDone: record.lessonsDone,
    keysPractised: Object.keys(state.keys).length,
    daysPractised: record.daysPractised,
    libraryBuilt: kept.personalSongs + kept.playlists,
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

function earnedKeys(figures: ProfileFigures, earned: ProgressState['earned']): string[] {
  const tiers = badgesOf(figures, earned).flatMap((badge) =>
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
  const fresh = earnedKeys(figures, state.earned).filter((key) => state.earned[key] === undefined)
  if (fresh.length === 0) return state
  return {
    ...state,
    earned: { ...state.earned, ...Object.fromEntries(fresh.map((key) => [key, today])) },
  }
}
