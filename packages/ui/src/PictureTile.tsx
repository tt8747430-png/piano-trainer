import type { ReactNode } from 'react'
import { cn } from './lib/cn'

const SIZE = {
  small: 'size-7.5 rounded-inner text-base large-text:hidden',
  row: 'size-11 rounded-control text-sm large-text:hidden',
  card: 'size-14 rounded-control text-xl large-text:hidden',
  large: 'size-24 rounded-window text-3xl',
  wide: 'aspect-[16/9] w-full rounded-control text-2xl',
} as const

export type PictureSize = keyof typeof SIZE

export function PictureTile({
  size,
  className,
  children,
}: {
  size: PictureSize
  className?: string | undefined
  children: ReactNode
}) {
  return (
    <span
      aria-hidden
      data-slot="item-picture"
      className={cn(
        'relative grid shrink-0 place-items-center leading-none font-semibold whitespace-nowrap',
        SIZE[size],
        className,
      )}
    >
      {children}
    </span>
  )
}
