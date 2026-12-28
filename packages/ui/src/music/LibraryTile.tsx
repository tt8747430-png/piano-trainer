import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { chordRole, type Numeral } from '@piano/music'
import { cn } from '../lib/cn'
import { PAINT, type Paint } from '../paint'
import { TileMark } from '../TileMark'
import { ROLE_PAINT } from './role-paint'

export type LibraryPicture =
  | { readonly icon: LucideIcon; readonly paint: Paint }
  | { readonly text: string; readonly paint: Paint }
  | { readonly chords: readonly Numeral[]; readonly minor: boolean }
  | { readonly drawn: ReactNode }

export function LibraryTile({
  picture,
  small = false,
}: {
  picture: LibraryPicture
  small?: boolean
}) {
  const size = cn('large-text:hidden', small ? 'size-10 rounded-inner' : 'size-11')
  if ('icon' in picture)
    return (
      <TileMark
        large
        icon={picture.icon}
        paint={picture.paint}
        className={small ? size : undefined}
      />
    )
  if ('drawn' in picture)
    return small ? (
      <span className="contents [&>[data-slot=row-tile]]:size-10 [&>[data-slot=row-tile]]:rounded-inner">
        {picture.drawn}
      </span>
    ) : (
      picture.drawn
    )
  if ('chords' in picture)
    return (
      <span
        data-slot="row-tile"
        aria-hidden
        className={cn(
          'flex shrink-0 gap-0.5 overflow-hidden rounded-inner bg-card px-1 py-2 ring-1 ring-border',
          size,
        )}
      >
        {picture.chords.map((numeral, i) => (
          <span
            key={i}
            className={cn(
              'min-w-0 flex-1 rounded-inner picture-edge',
              PAINT[ROLE_PAINT[chordRole(numeral, picture.minor).role]].mark,
            )}
          />
        ))}
      </span>
    )
  return (
    <span
      data-slot="row-tile"
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-control px-1 text-center leading-none font-bold whitespace-nowrap text-foreground',
        small ? 'text-footnote' : 'text-sm',
        size,
        PAINT[picture.paint].fill,
      )}
    >
      {picture.text}
    </span>
  )
}
