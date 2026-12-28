import { TITLE_REF } from '@piano/music/notation'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { usePageText } from './page-text'
import { useHeadMove } from './use-head-move'
import { usePageHeading } from '../use-page-heading'

const PLACES = {
  page: 'text-center text-[calc(1.875rem*var(--title-scale))]/[1.1] font-normal',
  phone: 'text-center text-[calc(1.5rem*var(--title-scale))]/[1.1] font-normal',
  lines:
    'text-center text-[calc(1.5rem*var(--title-scale))]/[1.1] font-normal sm:text-[calc(2.25rem*var(--title-scale))]/[1.1] landscape-phone:text-[calc(1.25rem*var(--title-scale))]/[1.4]',
} as const
export const LINES_HEAD = 'flex flex-col gap-1 pt-[0.9375rem] sm:pt-8'
export type TitlePlace = keyof typeof PLACES

const TYPE = 'font-(family-name:--title-font) text-balance wrap-break-word'

function PieceTitle({
  title,
  place,
  children,
}: {
  title: string
  place: TitlePlace
  children: ReactNode
}) {
  const heading = usePageHeading<HTMLHeadingElement>(title)
  const text = usePageText()
  const shift = useHeadMove(TITLE_REF)
  return (
    <h1
      {...heading}
      data-slot="score-title"
      style={{ ...text, ...shift }}
      className={cn(TYPE, 'outline-none', PLACES[place])}
    >
      {children}
    </h1>
  )
}

function MovementTitle({ children }: { children: ReactNode }) {
  const text = usePageText()
  return (
    <h2 data-slot="score-title" style={text} className={cn(TYPE, PLACES.phone)}>
      {children}
    </h2>
  )
}

export function ScoreTitle({
  title,
  place,
  children = title,
}: {
  title: string
  place: TitlePlace | 'movement'
  children?: ReactNode
}) {
  if (place === 'movement') return <MovementTitle>{children}</MovementTitle>
  return (
    <PieceTitle title={title} place={place}>
      {children}
    </PieceTitle>
  )
}

export function HiddenTitle({ title }: { title: string }) {
  const heading = usePageHeading<HTMLHeadingElement>(title)
  return (
    <h1 {...heading} className="sr-only">
      {title}
    </h1>
  )
}
