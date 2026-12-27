import type { CoverPaint } from '@piano/ui/music'
import { Avatar, PAINT } from '@piano/ui'
import { Heart, Music } from 'lucide-react'
import { type Entry, IncipitStaff } from '@/entities/piece'
import { cn } from '@piano/ui/lib'

const MOSAIC = 4

export function PlaylistCover({
  paint,
  songs = [],
  face,
  className,
}: {
  paint: CoverPaint | 'heart'
  songs?: readonly Entry[]
  face?: string
  className?: string
}) {
  const heart = paint === 'heart'
  const mosaic = songs.length >= MOSAIC
  return (
    <span
      aria-hidden
      className={cn(
        'relative block shrink-0 rounded-thumb',
        heart ? 'bg-destructive/15' : PAINT[paint].fill,
        className,
      )}
    >
      {heart ? (
        <Heart className="absolute top-1/2 left-1/2 size-1/2 -translate-1/2 fill-heart text-heart" />
      ) : songs.length > 0 ? (
        <span
          className={cn('absolute inset-[9%] grid gap-[5%]', mosaic && 'grid-cols-2 grid-rows-2')}
        >
          {songs.slice(0, mosaic ? MOSAIC : 1).map((entry, index) => (
            <IncipitStaff
              key={`${entry.id}-${index}`}
              entry={entry}
              className="h-auto w-full self-stretch rounded-mark"
            />
          ))}
        </span>
      ) : (
        <Music
          className={cn('absolute top-1/2 left-1/2 size-1/2 -translate-1/2', PAINT[paint].ink)}
        />
      )}
      {face ? (
        <span className="absolute -right-1 -bottom-1 rounded-pill ring-2 ring-card">
          <Avatar name={face} picture={null} size="feed" />
        </span>
      ) : null}
    </span>
  )
}
