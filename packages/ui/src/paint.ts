export const PAINTS = ['plain', 'sand', 'sky', 'grass', 'yellow', 'lilac'] as const
export type Paint = (typeof PAINTS)[number]

export const PAINT: Readonly<
  Record<
    Paint,
    {
      readonly fill: string
      readonly ink: string
      readonly full: string
      readonly onFull: string
      readonly fullPress: string
    }
  >
> = {
  plain: {
    fill: 'bg-muted',
    ink: 'text-foreground',
    full: 'bg-muted',
    onFull: 'text-foreground',
    fullPress: 'hover:bg-muted-strong active:bg-muted-strong group-hover/cover:bg-muted-strong',
  },
  sand: {
    fill: 'bg-tint-orange',
    ink: 'text-tint-orange-text',
    full: 'bg-tint-orange-solid',
    onFull: 'text-ink',
    fullPress:
      'hover:bg-tint-orange-solid/80 active:bg-tint-orange-solid/80 group-hover/cover:bg-tint-orange-solid/80',
  },
  sky: {
    fill: 'bg-tint-sky',
    ink: 'text-tint-sky-text',
    full: 'bg-tint-sky-solid',
    onFull: 'text-ink',
    fullPress:
      'hover:bg-tint-sky-solid/80 active:bg-tint-sky-solid/80 group-hover/cover:bg-tint-sky-solid/80',
  },
  grass: {
    fill: 'bg-tint-green',
    ink: 'text-tint-green-text',
    full: 'bg-tint-green-solid',
    onFull: 'text-ink',
    fullPress:
      'hover:bg-tint-green-solid/80 active:bg-tint-green-solid/80 group-hover/cover:bg-tint-green-solid/80',
  },
  yellow: {
    fill: 'bg-tint-yellow',
    ink: 'text-tint-yellow-text',
    full: 'bg-tint-yellow-solid',
    onFull: 'text-ink',
    fullPress:
      'hover:bg-tint-yellow-solid/80 active:bg-tint-yellow-solid/80 group-hover/cover:bg-tint-yellow-solid/80',
  },
  lilac: {
    fill: 'bg-tint-violet',
    ink: 'text-tint-violet-text',
    full: 'bg-tint-violet-solid',
    onFull: 'text-ink',
    fullPress:
      'hover:bg-tint-violet-solid/80 active:bg-tint-violet-solid/80 group-hover/cover:bg-tint-violet-solid/80',
  },
}
