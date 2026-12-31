import type { LucideIcon } from 'lucide-react'
import type { ReactElement } from 'react'
import { cn } from './lib/cn'
import { filled } from './filled'
import { PAINT, painted, type Paint } from './paint'
import { PictureTile, type PictureSize } from './PictureTile'

export type TilePicture = (props: { className?: string }) => ReactElement

export function IconTile({
  icon: Icon,
  picture: Picture,
  numeral,
  paint,
  pale = false,
  size,
  className,
}: {
  paint: Paint
  pale?: boolean | undefined
  size: PictureSize
  picture?: TilePicture | undefined
  className?: string | undefined
} & ({ icon: LucideIcon; numeral?: undefined } | { icon?: undefined; numeral: number })) {
  return (
    <PictureTile
      size={size}
      className={cn(
        'overflow-hidden',
        pale ? cn(PAINT[paint].fill, PAINT[paint].ink) : painted(paint),
        className,
      )}
    >
      {Picture && size !== 'small' ? (
        <Picture className="size-full" />
      ) : Icon ? (
        <Icon className={cn(size === 'wide' ? 'size-8' : 'size-[55%]', filled(Icon))} />
      ) : (
        numeral
      )}
    </PictureTile>
  )
}
