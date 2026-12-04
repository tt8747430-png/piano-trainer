import type { ReactNode } from 'react'
import { GroupRows, SwitchRow } from '@/shared/ui'

export function PartRow({
  label,
  info,
  on,
  reason,
  onChange,
}: {
  label: string
  info?: ReactNode
  on: boolean
  reason?: string | undefined
  onChange: (on: boolean) => void
}) {
  return (
    <SwitchRow
      label={label}
      info={info}
      checked={on}
      disabled={reason !== undefined}
      reason={reason}
      onCheckedChange={onChange}
      className="min-h-11 border-b-0 px-3 text-[0.9375rem]"
    />
  )
}

export function PartRows({ children }: { children: ReactNode }) {
  return <GroupRows surface="sheet">{children}</GroupRows>
}
