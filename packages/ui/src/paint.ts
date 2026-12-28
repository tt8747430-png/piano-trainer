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
    fill: 'bg-tint-orange',
    mark: 'bg-tint-orange dark:bg-tint-orange-solid',
    ink: 'text-tint-orange-text',
    full: 'bg-tint-orange-solid',
    tile: 'bg-tint-orange-strong',
  },
  sky: {
    fill: 'bg-tint-sky',
    mark: 'bg-tint-sky dark:bg-tint-sky-solid',
    ink: 'text-tint-sky-text',
    full: 'bg-tint-sky-solid',
    tile: 'bg-tint-sky-strong',
  },
  grass: {
    fill: 'bg-tint-green',
    mark: 'bg-tint-green dark:bg-tint-green-solid',
    ink: 'text-tint-green-text',
    full: 'bg-tint-green-solid',
    tile: 'bg-tint-green-strong',
  },
  yellow: {
    fill: 'bg-tint-yellow',
    mark: 'bg-tint-yellow dark:bg-tint-yellow-solid',
    ink: 'text-tint-yellow-text',
    full: 'bg-tint-yellow-solid',
    tile: 'bg-tint-yellow-strong',
  },
  lilac: {
    fill: 'bg-tint-violet',
    mark: 'bg-tint-violet dark:bg-tint-violet-solid',
    ink: 'text-tint-violet-text',
    full: 'bg-tint-violet-solid',
    tile: 'bg-tint-violet-strong',
  },
}
