import type { LucideIcon } from 'lucide-react'
import type { ReactElement } from 'react'
import { cn } from './lib/cn'
import { filled } from './filled'
import { FittedSign } from './FittedSign'
import { PAINT, type Paint } from './paint'

export type TilePicture = (props: { className?: string }) => ReactElement

const SIZES = {
  small: { tile: 'size-7.5 rounded-inner text-base', icon: 'size-4.5' },
  medium: { tile: 'size-9 rounded-control text-base', icon: 'size-5' },
  large: { tile: 'size-11 rounded-control text-lg', icon: 'size-6' },
  head: { tile: 'size-16 rounded-card text-3xl', icon: 'size-8' },
} as const

export function IconTile({
  icon: Icon,
  picture: Picture,
  numeral,
  sign,
  paint = 'plain',
  size = 'small',
  className,
}: {
  paint?: Paint
  size?: keyof typeof SIZES
  picture?: TilePicture | undefined
  className?: string | undefined
} & (
  | { icon: LucideIcon; numeral?: undefined; sign?: undefined }
  | { icon?: undefined; numeral: number; sign?: undefined }
  | { icon?: undefined; numeral?: undefined; sign: string }
)) {
  return (
    <span
      data-slot="icon-tile"
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center font-semibold large-text:hidden',
        SIZES[size].tile,
        PAINT[paint].full,
        PAINT[paint].onFull,
        'picture-edge',
        className,
      )}
    >
      {(size === 'large' || size === 'head') && Picture ? (
        <Picture className="size-full" />
      ) : Icon ? (
        <Icon className={cn(SIZES[size].icon, filled(Icon))} />
      ) : sign !== undefined ? (
        <FittedSign sign={sign} />
      ) : (
        numeral
      )}
    </span>
  )
}
