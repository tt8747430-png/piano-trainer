import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { usePageHeading } from './use-page-heading'

const PLACES = {
  page: 'text-center text-[1.875rem]/[1.1] font-normal',
  phone: 'text-center text-[1.5rem]/[1.1] font-normal',
  lines:
    'text-center text-[1.5rem]/[1.1] font-normal sm:text-[2.25rem]/[1.1] landscape-phone:text-xl',
  across: 'sr-only',
} as const
export const LINES_HEAD = 'flex flex-col gap-1 pt-[0.9375rem] sm:pt-7'
export type TitlePlace = keyof typeof PLACES

export function SheetTitle({
  title,
  place,
  children,
}: {
  title: string
  place: TitlePlace
  children?: ReactNode
}) {
  const heading = usePageHeading<HTMLHeadingElement>(title)
  return (
    <h1
      {...heading}
      data-slot="sheet-title"
      className={cn('leading-tight text-balance wrap-break-word outline-none', PLACES[place])}
    >
      {children ?? title}
    </h1>
  )
}
