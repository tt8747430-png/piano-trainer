import { cn } from '@/shared/lib'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Paint } from './paint'
import { TileMark } from './TileMark'

type RowTile =
  | { icon: LucideIcon; numeral?: undefined; paint: Paint }
  | { icon?: undefined; numeral: number; paint: Paint }
  | { icon?: undefined; numeral?: undefined; paint?: undefined }

export type RowFaceProps = {
  title: ReactNode
  info?: ReactNode
  detail?: string | undefined
  count?: string | undefined
  trailing?: ReactNode
  value?: string | undefined
  children?: ReactNode
  mark?: ReactNode
} & RowTile

export function RowFace({
  title,
  info,
  detail,
  count,
  icon: Icon,
  numeral,
  paint,
  trailing,
  value,
  children,
  mark,
  end,
}: RowFaceProps & { end?: ReactNode }) {
  const name = (
    <span
      data-slot="row-title"
      className={cn(
        'line-clamp-2 text-base leading-snug text-pretty group-data-current/row:font-semibold',
        detail ? 'font-semibold' : 'font-normal',
      )}
    >
      {title}
    </span>
  )
  return (
    <>
      {mark}
      {paint ? (
        Icon ? (
          <TileMark icon={Icon} paint={paint} />
        ) : numeral === undefined ? null : (
          <TileMark numeral={numeral} paint={paint} />
        )
      ) : null}
      <span className={value ? 'max-w-[65%] min-w-min flex-[1_4_auto]' : 'min-w-0 flex-1'}>
        {info ? (
          <span className="flex items-center gap-1">
            {name}
            {info}
          </span>
        ) : (
          name
        )}
        {count ? (
          <>
            {' '}
            <span className="flex min-w-0 text-sm text-muted-foreground">
              {detail ? (
                <>
                  <span className="truncate">{detail}</span>
                  <span className="shrink-0 whitespace-pre">{' · '}</span>
                </>
              ) : null}
              <span className="shrink-0">{count}</span>
            </span>
          </>
        ) : detail ? (
          <>
            {' '}
            <span
              data-slot="row-detail"
              className="line-clamp-2 text-sm text-pretty text-muted-foreground"
            >
              {detail}
            </span>
          </>
        ) : null}
        {children ? <> {children}</> : null}
      </span>
      {trailing ? <> {trailing}</> : null}
      {value ? (
        <>
          {' '}
          <span
            data-slot="row-value"
            className="ms-auto line-clamp-2 min-w-min text-end text-muted-foreground"
          >
            {value}
          </span>
        </>
      ) : null}
      {end}
    </>
  )
}
