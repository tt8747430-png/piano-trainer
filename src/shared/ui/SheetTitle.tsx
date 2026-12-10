import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { usePageText } from './page-text'
import { TITLE_SHIFT } from './score/label-shifts'
import { useHeadShift } from './use-head-shift'
import { usePageHeading } from './use-page-heading'

const PLACES = {
  page: 'text-center text-[calc(1.875rem*var(--title-scale))]/[1.1] font-normal',
  phone: 'text-center text-[calc(1.5rem*var(--title-scale))]/[1.1] font-normal',
  lines:
    'text-center text-[calc(1.5rem*var(--title-scale))]/[1.1] font-normal sm:text-[calc(2.25rem*var(--title-scale))]/[1.1] landscape-phone:text-[calc(1.25rem*var(--title-scale))]/[1.4]',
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
  const text = usePageText()
  const shift = useHeadShift(TITLE_SHIFT)
  return (
    <h1
      {...heading}
      data-slot="sheet-title"
      style={{ ...text, ...shift }}
      className={cn(
        'font-(family-name:--page-text-font) leading-tight text-balance wrap-break-word outline-none',
        PLACES[place],
      )}
    >
      {children ?? title}
    </h1>
  )
}
