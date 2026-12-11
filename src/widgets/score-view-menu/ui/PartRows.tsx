import type { ReactNode } from 'react'
import { LAPTOP, useMediaQuery } from '@/shared/lib'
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
  const laptop = useMediaQuery(LAPTOP)
  return (
    <SwitchRow
      label={label}
      info={info}
      checked={on}
      disabled={reason !== undefined}
      reason={reason}
      onCheckedChange={onChange}
      className={
        laptop ? 'min-h-11 border-b-0 px-3 text-[0.9375rem]' : 'min-h-12 border-b-0 px-4 text-base'
      }
    />
  )
}

export function PartRows({ children }: { children: ReactNode }) {
  return <GroupRows surface="sheet">{children}</GroupRows>
}
