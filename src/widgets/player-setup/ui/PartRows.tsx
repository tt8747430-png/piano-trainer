import type { ReactNode } from 'react'
import { LAPTOP, useMediaQuery } from '@/shared/lib'
import { Group, Row } from '@/shared/ui'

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
    <Row
      as="switch"
      title={label}
      info={info}
      checked={on}
      disabled={reason !== undefined}
      reason={reason}
      onCheckedChange={onChange}
    />
  )
}

export function PartRows({ label, children }: { label?: string; children: ReactNode }) {
  const laptop = useMediaQuery(LAPTOP)
  return (
    <Group surface={laptop ? 'panel' : 'card'} label={label}>
      {children}
    </Group>
  )
}
