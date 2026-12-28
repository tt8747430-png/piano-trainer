import { TITLE_REF } from '@piano/music/notation'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { usePageText } from './page-text'
import { InlineText } from './InlineText'
import { CREDITS_GAP, type ScoreCreditLines } from './score-credits'
import type { CreditField } from './use-credit-line'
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

export type CreditEdit = (field: CreditField | 'subtitle' | 'movement', text: string) => void

const TYPE = 'font-(family-name:--title-font) text-balance wrap-break-word'

function Subtitles({
  credits,
  edit,
}: {
  credits: ScoreCreditLines | undefined
  edit?: CreditEdit | undefined
}) {
  const lines = (['subtitle', 'movement'] as const).flatMap((field) => {
    const text = credits?.[field]
    return text ? [{ field, text }] : []
  })
  if (lines.length === 0) return null
  return (
    <div
      style={{ paddingTop: CREDITS_GAP }}
      className="text-center font-(family-name:--credits-font) text-lg leading-6 text-balance wrap-break-word"
    >
      {lines.map(({ field, text }) => (
        <p key={field} data-slot={`score-${field}`}>
          {edit ? (
            <InlineText value={text} label={text} onCommit={(typed) => edit(field, typed)} />
          ) : (
            text
          )}
        </p>
      ))}
    </div>
  )
}

function PieceTitle({
  title,
  place,
  credits,
  edit,
  children,
}: {
  title: string
  place: TitlePlace
  credits?: ScoreCreditLines | undefined
  edit?: CreditEdit | undefined
  children: ReactNode
}) {
  const heading = usePageHeading<HTMLHeadingElement>(title)
  const text = usePageText()
  const shift = useHeadMove(TITLE_REF)
  return (
    <div style={{ ...text, ...shift }}>
      <h1 {...heading} data-slot="score-title" className={cn(TYPE, 'outline-none', PLACES[place])}>
        {children}
      </h1>
      <Subtitles credits={credits} edit={edit} />
    </div>
  )
}

function MovementTitle({
  credits,
  edit,
  children,
}: {
  credits?: ScoreCreditLines | undefined
  edit?: CreditEdit | undefined
  children: ReactNode
}) {
  const text = usePageText()
  return (
    <div style={text}>
      <h2 data-slot="score-title" className={cn(TYPE, PLACES.phone)}>
        {children}
      </h2>
      <Subtitles credits={credits} edit={edit} />
    </div>
  )
}

export function ScoreTitle({
  title,
  place,
  credits,
  edit,
  children = title,
}: {
  title: string
  place: TitlePlace | 'movement'
  credits?: ScoreCreditLines | undefined
  edit?: CreditEdit | undefined
  children?: ReactNode
}) {
  if (place === 'movement')
    return (
      <MovementTitle credits={credits} edit={edit}>
        {children}
      </MovementTitle>
    )
  return (
    <PieceTitle title={title} place={place} credits={credits} edit={edit}>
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
