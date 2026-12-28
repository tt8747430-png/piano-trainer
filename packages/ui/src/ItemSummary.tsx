import type { ReactNode } from 'react'

export function ItemSummary({
  mark,
  name,
  line,
}: {
  mark: ReactNode
  name: string
  line: ReactNode
}) {
  return (
    <div className="flex items-center gap-4 py-1">
      {mark}
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-xl/[normal] font-semibold text-balance">{name}</p>
        <p className="text-sm/[normal] wrap-anywhere text-muted-foreground">{line}</p>
      </div>
    </div>
  )
}
