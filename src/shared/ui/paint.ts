import type { KeyRole } from '@/shared/lib/music'

export const PAINTS = ['plain', 'sand', 'sky', 'grass', 'yellow', 'lilac'] as const
export type Paint = (typeof PAINTS)[number]

export const PAINT: Readonly<
  Record<
    Paint,
    {
      readonly fill: string
      readonly mark: string
      readonly ink: string
      readonly full: string
      readonly tile: string
    }
  >
> = {
  plain: {
    fill: 'bg-muted',
    mark: 'bg-muted dark:bg-muted-foreground',
    ink: 'text-foreground',
    full: 'bg-muted',
    tile: 'bg-muted-foreground',
  },
  sand: {
    fill: 'bg-paint-sand',
    mark: 'bg-paint-sand dark:bg-paint-full-sand',
    ink: 'text-on-paint-sand',
    full: 'bg-paint-full-sand',
    tile: 'bg-paint-tile-sand',
  },
  sky: {
    fill: 'bg-paint-sky',
    mark: 'bg-paint-sky dark:bg-paint-full-sky',
    ink: 'text-on-paint-sky',
    full: 'bg-paint-full-sky',
    tile: 'bg-paint-tile-sky',
  },
  grass: {
    fill: 'bg-paint-grass',
    mark: 'bg-paint-grass dark:bg-paint-full-grass',
    ink: 'text-on-paint-grass',
    full: 'bg-paint-full-grass',
    tile: 'bg-paint-tile-grass',
  },
  yellow: {
    fill: 'bg-paint-yellow',
    mark: 'bg-paint-yellow dark:bg-paint-full-yellow',
    ink: 'text-on-paint-yellow',
    full: 'bg-paint-full-yellow',
    tile: 'bg-paint-tile-yellow',
  },
  lilac: {
    fill: 'bg-paint-lilac',
    mark: 'bg-paint-lilac dark:bg-paint-full-lilac',
    ink: 'text-on-paint-lilac',
    full: 'bg-paint-full-lilac',
    tile: 'bg-paint-tile-lilac',
  },
}

export const ROLE_PAINT: Readonly<Record<KeyRole, Paint>> = {
  home: 'sand',
  away: 'sky',
  tension: 'grass',
}
