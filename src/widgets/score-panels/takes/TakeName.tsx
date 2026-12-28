import type { ReactNode } from 'react'
import type { Take } from '@/entities/take'
import { useTakeDetail, useTakeTitle } from './use-take-title'

export function TakeName({ take, title }: { take: Take; title?: ReactNode }) {
  const name = useTakeTitle(take)
  const detail = useTakeDetail(take)
  return (
    <p className="flex min-w-0 flex-col">
      <span className="truncate font-semibold">{title ?? name}</span>
      <span className="line-clamp-2 text-sm text-pretty text-muted-foreground tabular-nums">
        {detail}
      </span>
    </p>
  )
}
