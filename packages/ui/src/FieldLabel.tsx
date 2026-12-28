import type { ReactNode } from 'react'
import { InfoTip } from './InfoTip'

const LOOKS = {
  field: 'text-subhead font-medium text-foreground',
  row: 'text-base text-foreground',
} as const

export function FieldLabel({
  htmlFor,
  info,
  look = 'field',
  children,
}: {
  htmlFor?: string
  info?: ReactNode
  look?: keyof typeof LOOKS
  children: string
}) {
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      {htmlFor === undefined ? (
        <span aria-hidden className={LOOKS[look]}>
          {children}
        </span>
      ) : (
        <label htmlFor={htmlFor} className={LOOKS[look]}>
          {children}
        </label>
      )}
      {info ? <InfoTip name={children}>{info}</InfoTip> : null}
    </span>
  )
}
