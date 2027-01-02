import goals from '../content/goals.json'
export interface BadgeFigures {
  readonly bestStreak: number
  readonly songsLearned: number
  readonly lessonsDone: number
  readonly keysPractised: number
  readonly daysPractised: number
  readonly libraryBuilt: number
}

export const TIERS = ['bronze', 'silver', 'gold', 'platinum'] as const
export type Tier = (typeof TIERS)[number]

const BADGE_IDS = ['streak', 'repertoire', 'lessons', 'scales', 'devotion', 'library'] as const
export type BadgeId = (typeof BADGE_IDS)[number]

type Tiers = readonly [number, number, number, number]

interface BadgeDef {
  readonly id: BadgeId
  readonly figure: keyof BadgeFigures
  readonly tiers: Tiers
}

const BADGE_FIGURES: readonly (keyof BadgeFigures)[] = [
  'bestStreak',
  'songsLearned',
  'lessonsDone',
  'keysPractised',
  'daysPractised',
  'libraryBuilt',
]

export const isBadgeId = (value: unknown): value is BadgeId => BADGE_IDS.some((id) => id === value)

function badgeOf(row: { id: string; figure: string; tiers: readonly number[] }): BadgeDef {
  const figure = BADGE_FIGURES.find((each) => each === row.figure)
  const [bronze, silver, gold, platinum, ...more] = row.tiers
  if (!isBadgeId(row.id) || !figure) throw new Error(`Badge "${row.id}" is not one the app draws`)
  if (
    platinum === undefined ||
    bronze === undefined ||
    silver === undefined ||
    gold === undefined ||
    more.length > 0
  )
    throw new Error(`Badge "${row.id}" needs four tiers`)
  if (!(bronze < silver && silver < gold && gold < platinum))
    throw new Error(`Badge "${row.id}": its tiers must rise`)
  return { id: row.id, figure, tiers: [bronze, silver, gold, platinum] }
}

const BADGES: readonly BadgeDef[] = goals.badges.map(badgeOf)
if (
  BADGES.length !== BADGE_IDS.length ||
  BADGE_IDS.some((id) => !BADGES.some((each) => each.id === id))
)
  throw new Error('The badges in goals.json must be the ones the app draws')

export interface Badge {
  readonly id: BadgeId
  readonly figure: keyof BadgeFigures
  readonly earned: number
  readonly tier: Tier | null
  readonly have: number
  readonly next: number | null
  readonly tiers: Tiers
}

export function badgesOf(
  figures: BadgeFigures,
  reached: Readonly<Partial<Record<string, string>>>,
): Badge[] {
  return BADGES.map(({ id, figure, tiers }) => {
    const have = figures[figure]
    const earned =
      tiers.findLastIndex((goal, at) => have >= goal || reached[`${id}:${at + 1}`] !== undefined) +
      1
    return {
      id,
      figure,
      earned,
      tier: earned === 0 ? null : (TIERS[earned - 1] ?? null),
      have,
      next: tiers[earned] ?? null,
      tiers,
    }
  })
}
