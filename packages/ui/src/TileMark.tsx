import { Play, type LucideIcon } from 'lucide-react'
import type { ReactElement } from 'react'
import { cn } from './lib/cn'
import { PAINT, type Paint } from './paint'

export type TilePicture = (props: { className?: string }) => ReactElement

export function TileMark({
  icon: Icon,
  picture: Picture,
  numeral,
  paint,
  large = false,
  className,
}: {
  className?: string
  paint: Paint
  large?: boolean
  picture?: TilePicture | undefined
} & ({ icon: LucideIcon; numeral?: undefined } | { icon?: undefined; numeral: number })) {
  return (
    <span
      data-slot="row-tile"
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center font-semibold large-text:hidden',
        large
          ? cn('size-11 rounded-control text-lg', PAINT[paint].fill, PAINT[paint].ink)
          : cn('size-7.5 rounded-inner text-base text-white', PAINT[paint].tile),
        className,
      )}
    >
      {large && Picture ? (
        <Picture className="size-full" />
      ) : Icon ? (
        <Icon className={large ? 'size-6' : 'size-4.5'} />
      ) : (
        numeral
      )}
    </span>
  )
}

export function PlayTile() {
  return (
    <span
      aria-hidden
      className="grid size-9 flex-none place-items-center rounded-control bg-muted text-foreground"
    >
      <Play className="size-3.5 fill-current" />
    </span>
  )
}
