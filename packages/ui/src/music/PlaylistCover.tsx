import { Heart, Music } from 'lucide-react'
import { Avatar } from '../Avatar'
import { cn } from '../lib/cn'
import { PAINT } from '../paint'
import type { CoverPaint } from './cover-look'
import { IncipitStaff } from './IncipitStaff'

const MOSAIC = 4

export function PlaylistCover({
  paint,
  openings = [],
  face,
  className,
}: {
  paint: CoverPaint | 'heart'
  openings?: readonly (readonly number[])[]
  face?: string
  className?: string
}) {
  const heart = paint === 'heart'
  const mosaic = openings.length >= MOSAIC
  return (
    <span
      aria-hidden
      className={cn(
        'relative block shrink-0 rounded-inner',
        heart ? 'bg-destructive/15' : PAINT[paint].fill,
        className,
      )}
    >
      {heart ? (
        <Heart className="absolute top-1/2 left-1/2 size-1/2 -translate-1/2 fill-heart text-heart" />
      ) : openings.length > 0 ? (
        <span
          className={cn('absolute inset-[9%] grid gap-[5%]', mosaic && 'grid-cols-2 grid-rows-2')}
        >
          {openings.slice(0, mosaic ? MOSAIC : 1).map((steps, index) => (
            <IncipitStaff
              key={index}
              steps={steps}
              className="h-auto w-full self-stretch rounded-inner"
            />
          ))}
        </span>
      ) : (
        <Music
          className={cn('absolute top-1/2 left-1/2 size-1/2 -translate-1/2', PAINT[paint].ink)}
        />
      )}
      {face ? (
        <span className="absolute -right-1 -bottom-1 rounded-full ring-2 ring-card">
          <Avatar name={face} picture={null} size="feed" />
        </span>
      ) : null}
    </span>
  )
}
