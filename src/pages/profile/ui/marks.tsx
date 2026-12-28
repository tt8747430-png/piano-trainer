import { Check, Lock, Star } from 'lucide-react'
import type { Tier } from '@/entities/progress'
import { cn } from '@piano/ui/lib'
import { PAINT } from '@piano/ui'

const MEDAL: Readonly<Record<Tier, string>> = {
  bronze: 'bg-medal-bronze',
  silver: 'bg-medal-silver',
  gold: 'bg-medal-gold',
  platinum: 'bg-medal-platinum',
}

const SIZE = {
  row: 'size-11 large-text:hidden shadow-[inset_0_0_0_3px_rgb(255_255_255/0.45)] [&_svg]:size-5',
  tier: 'size-9 shadow-[inset_0_0_0_3px_rgb(255_255_255/0.45)] [&_svg]:size-4',
  hero: 'size-22 shadow-[inset_0_0_0_5px_rgb(255_255_255/0.45)] [&_svg]:size-10',
} as const

const TILE = {
  row: 'size-11 large-text:hidden rounded-control [&_svg]:size-5',
  hero: 'size-22 rounded-window [&_svg]:size-10',
} as const

export function BadgeMark({
  tier,
  locked = false,
  size = 'row',
}: {
  tier: Tier | null
  locked?: boolean
  size?: keyof typeof SIZE
}) {
  return (
    <span
      aria-hidden
      data-tier={tier ?? undefined}
      className={cn(
        'grid shrink-0 place-items-center rounded-control',
        SIZE[size],
        tier
          ? cn('text-paper', MEDAL[tier])
          : 'bg-muted text-muted-foreground shadow-none ring-2 ring-border ring-inset',
        locked && 'opacity-45',
      )}
    >
      <Star className="fill-current stroke-0" />
    </span>
  )
}

export function MilestoneMark({
  earned,
  size = 'row',
}: {
  earned: boolean
  size?: keyof typeof TILE
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center',
        TILE[size],
        earned
          ? cn(PAINT.grass.fill, PAINT.grass.ink)
          : cn(
              'bg-muted text-muted-foreground',
              size === 'hero' && 'ring-2 ring-border ring-inset',
            ),
      )}
    >
      {earned ? <Check strokeWidth={2.6} /> : <Lock />}
    </span>
  )
}
