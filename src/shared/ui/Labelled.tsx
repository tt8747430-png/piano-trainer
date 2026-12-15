import type { ReactNode } from 'react'
import { InfoTip } from './InfoTip'

export function Labelled({
  label,
  info,
  children,
}: {
  label: string
  info?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="mx-4 flex min-w-0 items-center gap-1.5">
        <span aria-hidden className="caps">
          {label}
        </span>
        {info ? <InfoTip name={label}>{info}</InfoTip> : null}
      </span>
      {children}
    </div>
  )
}
