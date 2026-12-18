import type { KeyRole } from '@/shared/lib/music'

export const PAINTS = ['plain', 'sand', 'sky', 'grass', 'yellow', 'lilac'] as const
export type Paint = (typeof PAINTS)[number]

export const PAINT: Readonly<
  Record<
    Paint,
    { readonly fill: string; readonly ink: string; readonly full: string; readonly tile: string }
  >
> = {
  plain: {
    fill: 'bg-muted',
    ink: 'text-foreground',
    full: 'bg-muted',
    tile: 'bg-muted-foreground',
  },
  sand: {
    fill: 'bg-paint-sand',
    ink: 'text-on-paint-sand',
    full: 'bg-paint-full-sand',
    tile: 'bg-paint-tile-sand',
  },
  sky: {
    fill: 'bg-paint-sky',
    ink: 'text-on-paint-sky',
    full: 'bg-paint-full-sky',
    tile: 'bg-paint-tile-sky',
  },
  grass: {
    fill: 'bg-paint-grass',
    ink: 'text-on-paint-grass',
    full: 'bg-paint-full-grass',
    tile: 'bg-paint-tile-grass',
  },
  yellow: {
    fill: 'bg-paint-yellow',
    ink: 'text-on-paint-yellow',
    full: 'bg-paint-full-yellow',
    tile: 'bg-paint-tile-yellow',
  },
  lilac: {
    fill: 'bg-paint-lilac',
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
