import { cn } from './lib/cn'

export const PAINTS = ['plain', 'sand', 'sky', 'grass', 'yellow', 'lilac'] as const
export type Paint = (typeof PAINTS)[number] | 'red'

export type LevelRank = 1 | 2 | 3 | 4

export const LEVEL_PAINT = {
  1: 'grass',
  2: 'sky',
  3: 'sand',
  4: 'lilac',
} as const satisfies Readonly<Record<LevelRank, Paint>>

export const PAINT: Readonly<
  Record<
    Paint,
    {
      readonly fill: string
      readonly ink: string
      readonly full: string
      readonly onFull: string
    }
  >
> = {
  plain: {
    fill: 'bg-muted',
    ink: 'text-foreground',
    full: 'bg-muted',
    onFull: 'text-foreground',
  },
  sand: {
    fill: 'bg-tint-orange',
    ink: 'text-tint-orange-text',
    full: 'bg-tint-orange-solid',
    onFull: 'text-ink',
  },
  sky: {
    fill: 'bg-tint-sky',
    ink: 'text-tint-sky-text',
    full: 'bg-tint-sky-solid',
    onFull: 'text-ink',
  },
  grass: {
    fill: 'bg-tint-green',
    ink: 'text-tint-green-text',
    full: 'bg-tint-green-solid',
    onFull: 'text-ink',
  },
  yellow: {
    fill: 'bg-tint-yellow',
    ink: 'text-tint-yellow-text',
    full: 'bg-tint-yellow-solid',
    onFull: 'text-ink',
  },
  lilac: {
    fill: 'bg-tint-violet',
    ink: 'text-tint-violet-text',
    full: 'bg-tint-violet-solid',
    onFull: 'text-ink',
  },
  red: {
    fill: 'bg-destructive-soft',
    ink: 'text-destructive-text',
    full: 'bg-destructive',
    onFull: 'text-destructive-foreground',
  },
}

export const painted = (paint: Paint) => cn(PAINT[paint].full, PAINT[paint].onFull, 'picture-edge')
