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

interface BadgeDef {
  readonly id: 'streak' | 'repertoire' | 'lessons' | 'scales' | 'devotion' | 'library'
  readonly figure: keyof BadgeFigures
  readonly tiers: readonly [number, number, number, number]
}

export type BadgeId = BadgeDef['id']

export const BADGES: readonly BadgeDef[] = [
  { id: 'streak', figure: 'bestStreak', tiers: [3, 7, 30, 100] },
  { id: 'repertoire', figure: 'songsLearned', tiers: [1, 5, 15, 40] },
  { id: 'lessons', figure: 'lessonsDone', tiers: [1, 10, 30, 75] },
  { id: 'scales', figure: 'keysPractised', tiers: [3, 8, 15, 24] },
  { id: 'devotion', figure: 'daysPractised', tiers: [7, 30, 100, 365] },
  { id: 'library', figure: 'libraryBuilt', tiers: [1, 5, 15, 40] },
]

export interface Badge {
  readonly id: BadgeId
  readonly figure: keyof BadgeFigures
  readonly earned: number
  readonly tier: Tier | null
  readonly have: number
  readonly next: number | null
  readonly tiers: BadgeDef['tiers']
}

export function badgesOf(figures: BadgeFigures): Badge[] {
  return BADGES.map(({ id, figure, tiers }) => {
    const have = figures[figure]
    const earned = tiers.filter((goal) => have >= goal).length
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

export const isBadgeId = (value: unknown): value is BadgeId =>
  BADGES.some((badge) => badge.id === value)
