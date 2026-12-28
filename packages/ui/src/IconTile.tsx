import type { LucideIcon } from 'lucide-react'
import type { ReactElement } from 'react'
import { cn } from './lib/cn'
import { filled } from './filled'
import { painted, type Paint } from './paint'
import { PictureTile, type PictureSize } from './PictureTile'

export type TilePicture = (props: { className?: string }) => ReactElement

export function IconTile({
  icon: Icon,
  picture: Picture,
  numeral,
  paint,
  size,
  className,
}: {
  paint: Paint
  size: PictureSize
  picture?: TilePicture | undefined
  className?: string | undefined
} & ({ icon: LucideIcon; numeral?: undefined } | { icon?: undefined; numeral: number })) {
  return (
    <PictureTile size={size} className={cn('overflow-hidden', painted(paint), className)}>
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
