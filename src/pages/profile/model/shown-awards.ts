import type { Badge, MilestoneId } from '@/entities/progress'

export type Award =
  | { readonly kind: 'badge'; readonly badge: Badge }
  | { readonly kind: 'milestone'; readonly id: MilestoneId; readonly day: string | null }

const SHOWN = 3

export function shownAwards(
  badges: readonly Badge[],
  milestones: readonly { readonly id: MilestoneId; readonly day: string | null }[],
  earned: Readonly<Partial<Record<string, string>>>,
): Award[] {
  const all: { award: Award; day: string | null; near: number }[] = [
    ...badges.map((badge) => ({
      award: { kind: 'badge' as const, badge },
      day: earned[`${badge.id}:${badge.earned}`] ?? null,
      near: badge.next === null ? -1 : badge.have / badge.next,
    })),
    ...milestones.map(({ id, day }) => ({
      award: { kind: 'milestone' as const, id, day },
      day,
      near: day === null ? 0 : -1,
    })),
  ]
  const latest = all
    .filter(({ day }) => day !== null)
    .toSorted((a, b) => (b.day ?? '').localeCompare(a.day ?? ''))
    .slice(0, 1)
  const next = all
    .filter((each) => !latest.includes(each) && each.near >= 0)
    .toSorted((a, b) => b.near - a.near)
  const rest = all.filter((each) => !latest.includes(each) && each.near < 0)
  return [...latest, ...next, ...rest].slice(0, SHOWN).map(({ award }) => award)
}
