import { Music } from 'lucide-react'
import { IconTile } from '@piano/ui'

export function SongHead({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <IconTile size="large" icon={Music} paint="sand" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-lg/[1.2] font-bold">{title}</span>
        <span className="truncate text-footnote text-muted-foreground tabular-nums">{detail}</span>
      </div>
    </div>
  )
}
