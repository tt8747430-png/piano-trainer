import { BookOpenText, CalendarDays, Flame, Library, Music } from 'lucide-react'
import { MILESTONE_SIGN, type Sign } from '../model/icons'
import type { BadgeId, MilestoneId, Tier } from '@/entities/progress'
import { cn } from '@piano/ui/lib'
import { PAINT, ScaleIcon } from '@piano/ui'

const BADGE_SIGN: Readonly<Record<BadgeId, Sign>> = {
  streak: { icon: Flame, paint: 'sand' },
  repertoire: { icon: Music, paint: 'sky' },
  lessons: { icon: BookOpenText, paint: 'yellow' },
  scales: { icon: ScaleIcon, paint: 'lilac' },
  devotion: { icon: CalendarDays, paint: 'grass' },
  library: { icon: Library, paint: 'sky' },
}

const MEDAL: Readonly<Record<Tier, string>> = {
  bronze: 'bg-medal-bronze',
  silver: 'bg-medal-silver',
  gold: 'bg-medal-gold',
  platinum: 'bg-medal-platinum',
}

const SIZE = {
  row: 'size-11 large-text:hidden rounded-control shadow-[inset_0_0_0_3px_rgb(255_255_255/0.45)]',
  tier: 'size-9 rounded-control shadow-[inset_0_0_0_3px_rgb(255_255_255/0.45)]',
  hero: 'size-22 rounded-window shadow-[inset_0_0_0_5px_rgb(255_255_255/0.45)]',
} as const

const ICON = { row: 'size-5', tier: 'size-4', hero: 'size-10' } as const

const TILE = {
  row: 'size-11 large-text:hidden rounded-control',
  hero: 'size-22 rounded-window',
} as const

export function BadgeMark({
  id,
  tier,
  locked = false,
  size = 'row',
}: {
  id: BadgeId
  tier: Tier | null
  locked?: boolean
  size?: keyof typeof SIZE
}) {
  const { icon: Icon, paint } = BADGE_SIGN[id]
  return (
    <span
      aria-hidden
      data-tier={tier ?? undefined}
      className={cn(
        'grid shrink-0 place-items-center',
        SIZE[size],
        tier
          ? cn('text-paper', MEDAL[tier])
          : cn('shadow-none', PAINT[paint].fill, PAINT[paint].ink),
        locked && 'opacity-45',
      )}
    >
      <Icon className={ICON[size]} />
    </span>
  )
}

export function MilestoneMark({
  id,
  earned,
  size = 'row',
}: {
  id: MilestoneId
  earned: boolean
  size?: keyof typeof TILE
}) {
  const { icon: Icon, paint } = MILESTONE_SIGN[id]
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center',
        TILE[size],
        earned ? cn(PAINT[paint].full, 'text-ink') : cn(PAINT[paint].fill, PAINT[paint].ink),
      )}
    >
      <Icon className={ICON[size]} />
    </span>
  )
}
